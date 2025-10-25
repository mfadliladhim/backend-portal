const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { verifyToken } = require('../middleware/auth');
const { allowRoles } = require('../middleware/role');
const articleController = require('../controllers/articleController');

// Konfigurasi multer untuk upload gambar
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Routes
router.get('/', articleController.getArticles);
router.get('/:id', articleController.getArticleById);

router.post('/', verifyToken, upload.single('image'), allowRoles('admin', 'editor'), articleController.createArticle);
router.put('/:id', verifyToken, upload.single('image'), allowRoles('admin', 'editor'), articleController.updateArticle);
router.delete('/:id', verifyToken, allowRoles('admin'), articleController.deleteArticle);

module.exports = router;
