const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/authMiddleware');
const { uploadMiddleware } = require('../middleware/uploadMiddleware');
const {
  uploadFiles,
  listFiles,
  getFile,
  downloadFile,
  renameFile,
  moveFile,
  deleteFile,
} = require('../controllers/fileController');

router.use(authenticate); // all file routes require login

router.post('/upload', uploadMiddleware, uploadFiles);
router.get('/', listFiles);
router.get('/:id', getFile);
router.get('/:id/download', downloadFile);
router.put('/:id/rename', renameFile);
router.put('/:id/move', moveFile);
router.delete('/:id', deleteFile);

module.exports = router;
