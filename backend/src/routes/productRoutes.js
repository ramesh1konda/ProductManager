const express = require('express');
const router = express.Router();
const productInfoController = require('../controllers/productInfoController');

// GET all products with pagination and search
router.get('/', productInfoController.getAll);

// GET a single product by CPI_IDLink_XRP
router.get('/:id', productInfoController.getById);

// GET a single product by CPI_ID (auto-increment ID)
router.get('/auto/:cpiId', productInfoController.getByAutoId);

// POST create a new product
router.post('/', productInfoController.create);

// PUT update an existing product
router.put('/:id', productInfoController.update);

// DELETE a product
router.delete('/:id', productInfoController.delete);

module.exports = router;
