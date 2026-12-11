// services/fileStore.js
// PDFs live in MongoDB Atlas (GridFS) instead of the local disk.
// Render's free tier wipes the filesystem on every restart/redeploy.
const mongoose = require('mongoose');

const BUCKET_NAME = 'pdfs';

function bucket() {
  if (!mongoose.connection.db) throw new Error('Database not connected');
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: BUCKET_NAME });
}

// Store a Buffer; resolves with the GridFS file id
function saveFile(buffer, filename, contentType = 'application/pdf') {
  return new Promise((resolve, reject) => {
    const upload = bucket().openUploadStream(filename, { contentType });
    upload.once('error', reject);
    upload.once('finish', () => resolve(upload.id));
    upload.end(buffer);
  });
}

// Load a whole file into memory (PDFs are capped at 20MB)
async function readFile(fileId) {
  const chunks = [];
  const stream = bucket().openDownloadStream(new mongoose.Types.ObjectId(fileId));
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks);
}

// Pipe a stored file to an Express response
function streamFile(fileId, res, onError) {
  const stream = bucket().openDownloadStream(new mongoose.Types.ObjectId(fileId));
  stream.once('error', (err) => {
    if (!res.headersSent) {
      if (onError) return onError(err);
      return res.status(404).json({ error: 'File not found' });
    }
    res.destroy(err);
  });
  stream.pipe(res);
}

async function deleteFile(fileId) {
  await bucket().delete(new mongoose.Types.ObjectId(fileId));
}

module.exports = { saveFile, readFile, streamFile, deleteFile };
