const fs = require('fs');
const mongoose = require('mongoose');
const cloudinary = require('../config/cloudinaryConfig');
const Upload = require('../model/upload');

async function uploadFile(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'pulseworks_uploads',
      resource_type: 'auto',
    });

    const record = await Upload.create({
      originalName: req.file.originalname || 'uploaded-file',
      mimeType: req.file.mimetype || '',
      size: req.file.size || 0,
      url: result.secure_url,
      public_id: result.public_id,
    });

    return res.status(200).json({
      _id: record._id,
      originalName: record.originalName,
      mimeType: record.mimeType,
      size: record.size,
      url: result.secure_url,
      public_id: result.public_id,
      createdAt: record.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  } finally {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  }
}

async function getUploads(_req, res) {
  try {
    const uploads = await Upload.find().sort({ createdAt: -1 });
    return res.status(200).json(uploads);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

async function deleteUpload(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid upload ID.' });
  }

  try {
    const record = await Upload.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Upload not found.' });
    }

    if (record.public_id) {
      const resourceType = record.mimeType?.startsWith('video/')
        ? 'video'
        : record.mimeType?.startsWith('image/')
          ? 'image'
          : 'raw';
      await cloudinary.uploader.destroy(record.public_id, { resource_type: resourceType }).catch(() => {});
    }

    await Upload.findByIdAndDelete(req.params.id);
    return res.status(200).json({ message: 'File deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
}

module.exports = { uploadFile, getUploads, deleteUpload };
