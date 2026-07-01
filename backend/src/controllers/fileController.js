const path = require('path');
const fs = require('fs');
const pool = require('../config/db');
const { getFilePath, deleteFile } = require('../services/storageService');
const { isNonEmptyString } = require('../utils/validators');

// POST /api/files/upload  (multipart/form-data, field name "files", optional folder_id)
async function uploadFiles(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid files were uploaded.' });
    }

    const folderId = req.body.folder_id || null;

    // If a folder is specified, verify access to it before saving metadata
    if (folderId) {
      const folderResult = await pool.query('SELECT * FROM folders WHERE id = $1', [folderId]);
      if (folderResult.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Target folder not found.' });
      }
      const folder = folderResult.rows[0];
      if (req.user.role !== 'admin' && folder.owner_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'You cannot upload into this folder.' });
      }
    }

    const insertedFiles = [];
    for (const file of req.files) {
      const result = await pool.query(
        `INSERT INTO files (original_filename, stored_filename, file_type, file_size, folder_id, storage_path, owner_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [
          file.originalname,
          file.filename,
          file.mimetype,
          file.size,
          folderId,
          file.path,
          req.user.id,
        ]
      );
      insertedFiles.push(result.rows[0]);
    }

    res.status(201).json({ success: true, message: 'File(s) uploaded successfully.', files: insertedFiles });
  } catch (err) {
    next(err);
  }
}

// GET /api/files?folder_id=&search=&sortBy=&order=
async function listFiles(req, res, next) {
  try {
    const { folder_id, search, sortBy = 'uploaded_at', order = 'desc' } = req.query;

    const allowedSort = { filename: 'original_filename', size: 'file_size', uploaded_at: 'uploaded_at' };
    const sortColumn = allowedSort[sortBy] || 'uploaded_at';
    const sortOrder = order.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

    const params = [];
    let query = 'SELECT * FROM files WHERE 1=1';

    if (req.user.role !== 'admin') {
      params.push(req.user.id);
      query += ` AND owner_id = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      query += ` AND original_filename ILIKE $${params.length}`;
    } else if (folder_id) {
      params.push(folder_id);
      query += ` AND folder_id = $${params.length}`;
    } else if (!folder_id && !search) {
      query += ' AND folder_id IS NULL';
    }

    query += ` ORDER BY ${sortColumn} ${sortOrder}`;

    const result = await pool.query(query, params);
    res.json({ success: true, files: result.rows });
  } catch (err) {
    next(err);
  }
}

// GET /api/files/:id
async function getFile(req, res, next) {
  try {
    const result = await pool.query('SELECT * FROM files WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }
    const file = result.rows[0];

    if (req.user.role !== 'admin' && file.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not have access to this file.' });
    }

    res.json({ success: true, file });
  } catch (err) {
    next(err);
  }
}

// GET /api/files/:id/download
async function downloadFile(req, res, next) {
  try {
    const result = await pool.query('SELECT * FROM files WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }
    const file = result.rows[0];

    if (req.user.role !== 'admin' && file.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You do not have access to this file.' });
    }

    const filePath = getFilePath(file.stored_filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'File is missing from storage.' });
    }

    res.download(filePath, file.original_filename);
  } catch (err) {
    next(err);
  }
}

// PUT /api/files/:id/rename
async function renameFile(req, res, next) {
  try {
    const { name } = req.body;
    if (!isNonEmptyString(name)) {
      return res.status(400).json({ success: false, message: 'New filename is required.' });
    }

    const result = await pool.query('SELECT * FROM files WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }
    const file = result.rows[0];

    // Backend ownership check — cannot be bypassed via Postman/devtools
    if (req.user.role !== 'admin' && file.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only rename your own files.' });
    }

    const updated = await pool.query(
      'UPDATE files SET original_filename = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [name.trim(), req.params.id]
    );

    res.json({ success: true, message: 'File renamed.', file: updated.rows[0] });
  } catch (err) {
    next(err);
  }
}

// PUT /api/files/:id/move
async function moveFile(req, res, next) {
  try {
    const { folder_id } = req.body;

    const result = await pool.query('SELECT * FROM files WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }
    const file = result.rows[0];

    if (req.user.role !== 'admin' && file.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only move your own files.' });
    }

    if (folder_id) {
      const folderResult = await pool.query('SELECT * FROM folders WHERE id = $1', [folder_id]);
      if (folderResult.rows.length === 0) {
        return res.status(404).json({ success: false, message: 'Target folder not found.' });
      }
      const targetFolder = folderResult.rows[0];
      if (req.user.role !== 'admin' && targetFolder.owner_id !== req.user.id) {
        return res.status(403).json({ success: false, message: 'You cannot move files into this folder.' });
      }
    }

    const updated = await pool.query(
      'UPDATE files SET folder_id = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [folder_id || null, req.params.id]
    );

    res.json({ success: true, message: 'File moved.', file: updated.rows[0] });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/files/:id
async function deleteFileController(req, res, next) {
  try {
    const result = await pool.query('SELECT * FROM files WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'File not found.' });
    }
    const file = result.rows[0];

    if (req.user.role !== 'admin' && file.owner_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only delete your own files.' });
    }

    deleteFile(file.stored_filename); // remove from disk
    await pool.query('DELETE FROM files WHERE id = $1', [req.params.id]); // remove metadata

    res.json({ success: true, message: 'File deleted.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadFiles,
  listFiles,
  getFile,
  downloadFile,
  renameFile,
  moveFile,
  deleteFile: deleteFileController,
};
