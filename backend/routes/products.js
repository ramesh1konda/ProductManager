const express = require('express');
const router = express.Router();
const { sql, getPool } = require('../config/database');

// GET all products with optional filter
router.get('/', async (req, res) => {
  try {
    const pool = await getPool();
    const { filter } = req.query;
    
    let query = `
      SELECT 
        CPI_IDLink_XRP as ProductID,
        CPI_Description as ProductName,
        CPI_ProductType as ProductType,
        CPI_ProductClass as ProductClass,
        CPI_BrandGUID as Brand,
        CPI_IsSMSF as SMSFProduct,
        CPI_IsRedraw as RedrawAvailable,
        CPI_IsTransferAvailable as TransferAvailable,
        CPI_IncludeInBatchStatement as IncludeInBatchStatement,
        CPI_FinancialYearPeriod as FinancialYear,
        CPI_StatementDecision as StatementFrequency,
        CPI_FeeApplicable,
        CPI_FeeAmount,
        CPI_DefaultInterestMargin,
        CPI_InternalName
      FROM dbo.AMAL_Control_ProductInfo
    `;
    
    if (filter) {
      query += ` WHERE CPI_Description LIKE @filter 
                 OR CPI_InternalName LIKE @filter 
                 OR CPI_ProductType LIKE @filter`;
    }
    
    query += ' ORDER BY CPI_Description';
    
    const request = pool.request();
    if (filter) {
      request.input('filter', sql.VarChar, `%${filter}%`);
    }
    
    const result = await request.query(query);
    res.json(result.recordset);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET single product by ID
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.VarChar(40), req.params.id)
      .query('SELECT * FROM dbo.AMAL_Control_ProductInfo WHERE CPI_IDLink_XRP = @id');
    
    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json(result.recordset[0]);
  } catch (err) {
    console.error('Error fetching product:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST create new product
router.post('/', async (req, res) => {
  try {
    const pool = await getPool();
    const {
      CPI_Description,
      CPI_InternalName,
      CPI_ProductType,
      CPI_ProductClass,
      CPI_BrandGUID,
      CPI_FeeApplicable,
      CPI_FeeAmount,
      CPI_IsRedraw,
      CPI_IsTransferAvailable,
      CPI_DefaultInterestMargin,
      CPI_IsSMSF,
      CPI_FinancialYearPeriod
    } = req.body;

    const result = await pool.request()
      .input('CPI_Description', sql.NVarChar(500), CPI_Description)
      .input('CPI_InternalName', sql.VarChar(40), CPI_InternalName)
      .input('CPI_ProductType', sql.VarChar(50), CPI_ProductType)
      .input('CPI_ProductClass', sql.VarChar(50), CPI_ProductClass)
      .input('CPI_BrandGUID', sql.VarChar(40), CPI_BrandGUID)
      .input('CPI_FeeApplicable', sql.Bit, CPI_FeeApplicable || 0)
      .input('CPI_FeeAmount', sql.Decimal(18, 2), CPI_FeeAmount || 0)
      .input('CPI_IsRedraw', sql.VarChar(50), CPI_IsRedraw || 'No')
      .input('CPI_IsTransferAvailable', sql.VarChar(50), CPI_IsTransferAvailable || 'No')
      .input('CPI_DefaultInterestMargin', sql.Decimal(18, 2), CPI_DefaultInterestMargin || 0)
      .input('CPI_IsSMSF', sql.VarChar(5), CPI_IsSMSF || 'No')
      .input('CPI_FinancialYearPeriod', sql.VarChar(40), CPI_FinancialYearPeriod)
      .query(`
        DECLARE @NewId VARCHAR(40) = CONVERT(VARCHAR(40), NEWID());
        INSERT INTO dbo.AMAL_Control_ProductInfo (
          CPI_IDLink_XRP, CPI_Description, CPI_InternalName, CPI_ProductType,
          CPI_ProductClass, CPI_BrandGUID, CPI_FeeApplicable, CPI_FeeAmount,
          CPI_IsRedraw, CPI_IsTransferAvailable, CPI_DefaultInterestMargin,
          CPI_IsSMSF, CPI_FinancialYearPeriod
        ) VALUES (
          @NewId, @CPI_Description, @CPI_InternalName, @CPI_ProductType,
          @CPI_ProductClass, @CPI_BrandGUID, @CPI_FeeApplicable, @CPI_FeeAmount,
          @CPI_IsRedraw, @CPI_IsTransferAvailable, @CPI_DefaultInterestMargin,
          @CPI_IsSMSF, @CPI_FinancialYearPeriod
        )
        SELECT @NewId AS id;
      `);

    const createdId = result.recordset?.[0]?.id;
    res.status(201).json({ message: 'Product created successfully', id: createdId });
  } catch (err) {
    console.error('Error creating product:', err);
    res.status(500).json({ error: err.message });
  }
});

// PUT update product
router.put('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const {
      CPI_Description,
      CPI_InternalName,
      CPI_ProductType,
      CPI_ProductClass,
      CPI_BrandGUID,
      CPI_FeeApplicable,
      CPI_FeeAmount,
      CPI_IsRedraw,
      CPI_IsTransferAvailable,
      CPI_DefaultInterestMargin,
      CPI_IsSMSF,
      CPI_FinancialYearPeriod
    } = req.body;

    const result = await pool.request()
      .input('id', sql.VarChar(40), req.params.id)
      .input('CPI_Description', sql.NVarChar(500), CPI_Description)
      .input('CPI_InternalName', sql.VarChar(40), CPI_InternalName)
      .input('CPI_ProductType', sql.VarChar(50), CPI_ProductType)
      .input('CPI_ProductClass', sql.VarChar(50), CPI_ProductClass)
      .input('CPI_BrandGUID', sql.VarChar(40), CPI_BrandGUID)
      .input('CPI_FeeApplicable', sql.Bit, CPI_FeeApplicable)
      .input('CPI_FeeAmount', sql.Decimal(18, 2), CPI_FeeAmount)
      .input('CPI_IsRedraw', sql.VarChar(50), CPI_IsRedraw)
      .input('CPI_IsTransferAvailable', sql.VarChar(50), CPI_IsTransferAvailable)
      .input('CPI_DefaultInterestMargin', sql.Decimal(18, 2), CPI_DefaultInterestMargin)
      .input('CPI_IsSMSF', sql.VarChar(5), CPI_IsSMSF)
      .input('CPI_FinancialYearPeriod', sql.VarChar(40), CPI_FinancialYearPeriod)
      .query(`
        UPDATE dbo.AMAL_Control_ProductInfo SET
          CPI_Description = @CPI_Description,
          CPI_InternalName = @CPI_InternalName,
          CPI_ProductType = @CPI_ProductType,
          CPI_ProductClass = @CPI_ProductClass,
          CPI_BrandGUID = @CPI_BrandGUID,
          CPI_FeeApplicable = @CPI_FeeApplicable,
          CPI_FeeAmount = @CPI_FeeAmount,
          CPI_IsRedraw = @CPI_IsRedraw,
          CPI_IsTransferAvailable = @CPI_IsTransferAvailable,
          CPI_DefaultInterestMargin = @CPI_DefaultInterestMargin,
          CPI_IsSMSF = @CPI_IsSMSF,
          CPI_FinancialYearPeriod = @CPI_FinancialYearPeriod
        WHERE CPI_IDLink_XRP = @id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product updated successfully' });
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).json({ error: err.message });
  }
});

// DELETE product
router.delete('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request()
      .input('id', sql.VarChar(40), req.params.id)
      .query('DELETE FROM dbo.AMAL_Control_ProductInfo WHERE CPI_IDLink_XRP = @id');

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (err) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
