const ProductInfo = require('../models/ProductInfo');
const { v4: uuidv4 } = require('uuid');

const productInfoController = {
  /**
   * GET /api/products
   * Get all products with pagination
   */
  async getAll(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;
      const search = req.query.search || '';

      const result = await ProductInfo.getAll(page, limit, search);
      res.json({
        success: true,
        ...result
      });
    } catch (error) {
      console.error('Error fetching products:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch products',
        error: error.message
      });
    }
  },

  /**
   * GET /api/products/:id
   * Get a single product by ID
   */
  async getById(req, res) {
    try {
      const { id } = req.params;
      const product = await ProductInfo.getById(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('Error fetching product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch product',
        error: error.message
      });
    }
  },

  /**
   * GET /api/products/auto/:cpiId
   * Get a single product by CPI_ID (auto-increment ID)
   */
  async getByAutoId(req, res) {
    try {
      const cpiId = parseInt(req.params.cpiId);
      const product = await ProductInfo.getByAutoId(cpiId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('Error fetching product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch product',
        error: error.message
      });
    }
  },

  /**
   * POST /api/products
   * Create a new product
   */
  async create(req, res) {
    try {
      const data = req.body;

      // Generate UUID if not provided
      if (!data.CPI_IDLink_XRP) {
        data.CPI_IDLink_XRP = uuidv4().toUpperCase();
      }

      const product = await ProductInfo.create(data);
      res.status(201).json({
        success: true,
        message: 'Product created successfully',
        data: product
      });
    } catch (error) {
      console.error('Error creating product:', error);

      // Handle duplicate key error
      if (error.message && error.message.includes('PRIMARY KEY')) {
        return res.status(409).json({
          success: false,
          message: 'A product with this ID already exists',
          error: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create product',
        error: error.message
      });
    }
  },

  /**
   * PUT /api/products/:id
   * Update an existing product
   */
  async update(req, res) {
    try {
      const { id } = req.params;
      const data = req.body;

      const product = await ProductInfo.update(id, data);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        message: 'Product updated successfully',
        data: product
      });
    } catch (error) {
      console.error('Error updating product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update product',
        error: error.message
      });
    }
  },

  /**
   * DELETE /api/products/:id
   * Delete a product
   */
  async delete(req, res) {
    try {
      const { id } = req.params;
      const product = await ProductInfo.delete(id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }

      res.json({
        success: true,
        message: 'Product deleted successfully',
        data: product
      });
    } catch (error) {
      console.error('Error deleting product:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete product',
        error: error.message
      });
    }
  }
};

module.exports = productInfoController;
