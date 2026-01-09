const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  togglePublish
} = require('../controllers/productController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/upload');

router.use(protect); // All routes are protected

router.route('/')
  .get(getProducts)
  .post(upload.array('images', 10), createProduct);

router.route('/:id')
  .get(getProduct)
  .put(upload.array('images', 10), updateProduct)
  .delete(deleteProduct);

router.patch('/:id/publish', togglePublish);

module.exports = router;