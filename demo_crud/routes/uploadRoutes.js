const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const uploadController = require('../controllers/uploadController');

router.get('/', uploadController.getUploads);
router.post('/', upload.single('file'), uploadController.uploadFile);
router.delete('/:id', uploadController.deleteUpload);

module.exports = router;
