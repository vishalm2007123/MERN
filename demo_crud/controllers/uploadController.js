const fs = require('fs');
const cloudinary = require('../config/cloudinaryConfig');

async function uploadFile(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'pulseworks_uploads',
      resource_type: 'auto',
    });

    return res.status(200).json({
      url: result.secure_url,
      public_id: result.public_id,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  } finally {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  }
}

module.exports = { uploadFile };
