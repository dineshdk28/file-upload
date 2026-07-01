const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authMiddleware');
const {
  createFolder,
  listFolders,
  getFolder,
  renameFolder,
  deleteFolder,
} = require('../controllers/folderController');

router.use(authenticate); // all folder routes require login

router.post('/', createFolder);
router.get('/', listFolders);
router.get('/:id', getFolder);
router.put('/:id/rename', renameFolder);
router.delete('/:id', deleteFolder);

module.exports = router;
