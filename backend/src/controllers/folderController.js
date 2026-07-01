const pool = require('../config/db');
const { isNonEmptyString } = require('../utils/validators');

// Helper: build breadcrumb trail by walking up parent_folder_id chain
async function buildBreadcrumb(folderId) {
  const trail = [];
  let currentId = folderId;
  while (currentId) {
    const result = await pool.query('SELECT id, name, parent_folder_id FROM folders WHERE id = $1', [currentId]);
    if (result.rows.length === 0) break;
    trail.unshift({ id: result.rows[0].id, name: result.rows[0].name });
    currentId = result.rows[0].parent_folder_id;
  }
  return trail;
}

// POST /api/folders
async function createFolder(req, res, next) {
  try {
    const { name, parent_folder_id } = req.body;
    if (!isNonEmptyString(name)) {
      return res.status(400).json({ success: false, message: 'Folder name is required.' });
    }

    const result = await pool.query(
      `INSERT INTO folders (name, parent_folder_id, owner_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [name.trim(), parent_folder_id || null, req.user.id]
    );

    res.status(201).json({ success: true, message: 'Folder created.', folder: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

// GET /api/folders?parent_folder_id=&search=
// Lists folders + breadcrumb for the current parent. Admins see all folders,
// regular users see only their own.
async function listFolders(req, res, next) {
  try {
    const { parent_folder_id, search } = req.query;
    const params = [];
    let query = 'SELECT * FROM folders WHERE 1=1';

    if (req.user.role !== 'admin') {
      params.push(req.user.id);
      query += ` AND owner_id = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND name ILIKE $${params.length}`;
    } else if (parent_folder_id) {
      params.push(parent_folder_id);
      query += ` AND parent_folder_id = $${params.length}`;
    } else {
      query += ' AND parent_folder_id IS NULL';
    }

    query += ' ORDER BY name ASC';
    const result = await pool.query(query, params);

    const breadcrumb = parent_folder_id ? await buildBreadcrumb(parent_folder_id) : [];

    res.json({ success: true, folders: result.rows, breadcrumb });
  } catch (err) {
    next(err);
  }
}

// GET /api/folders/:id
async function getFolder(req, res, next) {
  try {
    const result = await pool.query('SELECT * FROM folders WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }
    const folder = result.rows[0];

    if (req.user.role !== 'admin' && folder.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not have access to this folder.' });
    }

    const breadcrumb = await buildBreadcrumb(folder.id);
    res.json({ success: true, folder, breadcrumb });
  } catch (err) {
    next(err);
  }
}

// PUT /api/folders/:id/rename
async function renameFolder(req, res, next) {
  try {
    const { name } = req.body;
    if (!isNonEmptyString(name)) {
      return res.status(400).json({ success: false, message: 'New folder name is required.' });
    }

    const folderResult = await pool.query('SELECT * FROM folders WHERE id = $1', [req.params.id]);
    if (folderResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }
    const folder = folderResult.rows[0];

    // Ownership check: only admin or the folder's owner can rename
    if (req.user.role !== 'admin' && folder.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only rename your own folders.' });
    }

    const result = await pool.query(
      'UPDATE folders SET name = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [name.trim(), req.params.id]
    );

    res.json({ success: true, message: 'Folder renamed.', folder: result.rows[0] });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/folders/:id
async function deleteFolder(req, res, next) {
  try {
    const folderResult = await pool.query('SELECT * FROM folders WHERE id = $1', [req.params.id]);
    if (folderResult.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Folder not found.' });
    }
    const folder = folderResult.rows[0];

    if (req.user.role !== 'admin' && folder.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own folders.' });
    }

    // ON DELETE CASCADE in schema removes nested folders/files automatically
    await pool.query('DELETE FROM folders WHERE id = $1', [req.params.id]);

    res.json({ success: true, message: 'Folder deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = { createFolder, listFolders, getFolder, renameFolder, deleteFolder };
