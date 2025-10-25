const db = require('../config/db');
const path = require('path');
const fs = require('fs');

// ==========================
// CREATE ARTICLE
// ==========================
exports.createArticle = (req, res) => {
  const { title, slug, content, category_id, status } = req.body;
  const author_id = req.user.id;
  const role = req.user.role;

  if (role !== 'admin' && role !== 'editor') {
    return res.status(403).json({ message: 'Hanya admin atau editor yang bisa menambah artikel' });
  }

  let image_url = null;
  if (req.file) {
    image_url = `uploads/${req.file.filename}`;
  }

  const sql = `INSERT INTO articles (title, slug, content, image_url, category_id, author_id, status)
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
  db.query(sql, [title, slug, content, image_url, category_id, author_id, status], (err, result) => {
    if (err) return res.status(500).json({ message: 'Gagal menambah artikel', error: err });
    res.json({ message: 'Artikel berhasil ditambahkan', article_id: result.insertId });
  });
};

// ==========================
// READ ALL ARTICLES
// ==========================
exports.getArticles = (req, res) => {
  const sql = `SELECT a.*, u.name AS author_name, c.name AS category_name
               FROM articles a
               LEFT JOIN users u ON a.author_id = u.id
               LEFT JOIN categories c ON a.category_id = c.id
               ORDER BY a.created_at DESC`;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Gagal mengambil data artikel', error: err });
    res.json(results);
  });
};

// ==========================
// READ SINGLE ARTICLE
// ==========================
exports.getArticleById = (req, res) => {
  const { id } = req.params;
  const sql = `SELECT a.*, u.name AS author_name, c.name AS category_name
               FROM articles a
               LEFT JOIN users u ON a.author_id = u.id
               LEFT JOIN categories c ON a.category_id = c.id
               WHERE a.id = ?`;

  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Gagal mengambil artikel', error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    res.json(results[0]);
  });
};

// ==========================
// UPDATE ARTICLE
// ==========================
exports.updateArticle = (req, res) => {
  const { id } = req.params;
  const { title, slug, content, category_id, status } = req.body;
  const role = req.user.role;
  const userId = req.user.id;

  let image_url = null;
  if (req.file) {
    image_url = `uploads/${req.file.filename}`;
  }

  const checkSql = 'SELECT * FROM articles WHERE id = ?';
  db.query(checkSql, [id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Error mengambil artikel', error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Artikel tidak ditemukan' });

    const article = results[0];

    // Jika editor, hanya boleh ubah artikel miliknya sendiri
    if (role === 'editor' && article.author_id !== userId) {
      return res.status(403).json({ message: 'Editor hanya bisa mengedit artikelnya sendiri' });
    }

    const updateSql = `
      UPDATE articles 
      SET title=?, slug=?, content=?, category_id=?, status=?, image_url=IFNULL(?, image_url)
      WHERE id=?`;

    db.query(updateSql, [title, slug, content, category_id, status, image_url, id], (err2) => {
      if (err2) return res.status(500).json({ message: 'Gagal mengupdate artikel', error: err2 });
      res.json({ message: 'Artikel berhasil diperbarui' });
    });
  });
};

// ==========================
// DELETE ARTICLE (Admin Only)
// ==========================
exports.deleteArticle = (req, res) => {
  const { id } = req.params;
  const role = req.user.role;

  if (role !== 'admin') {
    return res.status(403).json({ message: 'Hanya admin yang dapat menghapus artikel' });
  }

  const sql = 'DELETE FROM articles WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) return res.status(500).json({ message: 'Gagal menghapus artikel', error: err });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Artikel tidak ditemukan' });
    res.json({ message: 'Artikel berhasil dihapus' });
  });
};
