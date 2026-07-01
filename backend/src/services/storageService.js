// Storage abstraction layer.
// Currently implements local disk storage. To switch to AWS S3 or Cloudinary later,
// implement the same function signatures here (deleteFile, getFileStream, getFilePath)
// using the relevant SDK, and the rest of the app (controllers) won't need to change.
const fs = require('fs');
const path = require('path');
const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');

function getFilePath(storedFilename) {
  return path.join(UPLOAD_DIR, storedFilename);
}

function deleteFile(storedFilename) {
  const filePath = getFilePath(storedFilename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    return true;
  }
  return false;
}

function fileExists(storedFilename) {
  return fs.existsSync(getFilePath(storedFilename));
}

module.exports = { getFilePath, deleteFile, fileExists };

/*
  FUTURE: AWS S3 example (uncomment and configure when ready)
  ------------------------------------------------------------
  const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
  const s3 = new S3Client({ region: process.env.AWS_REGION });

  async function uploadToS3(fileBuffer, key, mimetype) {
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: mimetype,
    }));
    return key;
  }

  async function deleteFromS3(key) {
    await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME, Key: key }));
  }
*/
