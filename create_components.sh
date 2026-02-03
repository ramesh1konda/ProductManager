#!/bin/bash

# ProductList.js
cat > frontend/src/components/ProductList.js << 'ENDOFLIST'
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';

const ProductList = ({ filter }) => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getAll(filter);
      setProducts(response.data);
    } catch (error) {
      alert('Failed to fetch products: ' + error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filter]);

  const handleDelete = (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      productAPI.delete(id)
        .then(() => {
          alert('Product deleted successfully');
          fetchProducts();
        })
        .catch(error => {
          alert('Failed to delete product: ' + error.message);
        });
    }
  };

  const getStatementFrequency = (value) => {
    const frequencies = {
      1: 'Monthly',
      2: 'Quarterly',
      3: 'Half yearly',
      7: 'Half yearly',
    };
    return frequencies[value] || 'Unknown';
  };

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  if (products.length === 0) {
    return <div className="empty-state">No products found</div>;
  }

  return (
    <div className="list-container">
      {products.map(product => (
        <div key={product.ProductID} className="product-card">
          <div className="card-header">
            <div className="header-left">
              <h3>{product.ProductName}</h3>
              <span className="product-id">ID: {product.ProductID}</span>
            </div>
            <div className="action-buttons">
              <button
                className="btn btn-edit"
                onClick={() => navigate(`/product/${product.ProductID}`)}
              >
                Edit
              </button>
              <button
                className="btn btn-delete"
                onClick={() => handleDelete(product.ProductID, product.ProductName)}
              >
                Delete
              </button>
            </div>
          </div>
          
          <div className="card-body">
            <div className="info-item">
              <span className="info-label">Product Type</span>
              <span className="info-value">{product.ProductType || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Product Class</span>
              <span className="info-value">{product.ProductClass || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Brand</span>
              <span className="info-value">{product.Brand || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">SMSF Product</span>
              <span className="info-value">{product.SMSFProduct || 'No'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Redraw Available</span>
              <span className="info-value">{product.RedrawAvailable || 'No'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Transfer Available</span>
              <span className="info-value">{product.TransferAvailable || 'No'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Financial Year</span>
              <span className="info-value">{product.FinancialYear || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Statement Frequency</span>
              <span className="info-value">{getStatementFrequency(product.StatementFrequency)}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductList;
ENDOFLIST

echo "ProductList.js created successfully"

# Now create ProductForm.js - it's too long so I'll split it
cat > frontend/src/components/ProductForm.js << 'ENDOFFORM'
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productAPI } from '../services/api';

const ProductForm = () => {
  const navigate = useNavigate();
  const { productId } = useParams();
  const isEditMode = !!productId;

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    CPI_IDLink_XRP: '',
    CPI_Description: '',
    CPI_InternalName: '',
    CPI_ProductType: 'Loan',
    CPI_ProductClass: 'Commercial',
    CPI_BrandGUID: '',
    CPI_FeeApplicable: false,
    CPI_FeeAmount: '0',
    CPI_IsRedraw: 'No',
    CPI_IsTransferAvailable: 'No',
    CPI_DefaultInterestMargin: '0',
    CPI_IsSMSF: 'No',
    CPI_FinancialYearPeriod: '',
  });

  useEffect(() => {
    if (isEditMode) {
      fetchProduct();
    }
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await productAPI.getById(productId);
      const product = response.data;
      
      setFormData({
        CPI_IDLink_XRP: product.CPI_IDLink_XRP || '',
        CPI_Description: product.CPI_Description || '',
        CPI_InternalName: product.CPI_InternalName || '',
        CPI_ProductType: product.CPI_ProductType || 'Loan',
        CPI_ProductClass: product.CPI_ProductClass || 'Commercial',
        CPI_BrandGUID: product.CPI_BrandGUID || '',
        CPI_FeeApplicable: product.CPI_FeeApplicable || false,
        CPI_FeeAmount: String(product.CPI_FeeAmount || 0),
        CPI_IsRedraw: product.CPI_IsRedraw || 'No',
        CPI_IsTransferAvailable: product.CPI_IsTransferAvailable || 'No',
        CPI_DefaultInterestMargin: String(product.CPI_DefaultInterestMargin || 0),
        CPI_IsSMSF: product.CPI_IsSMSF || 'No',
        CPI_FinancialYearPeriod: product.CPI_FinancialYearPeriod || '',
      });
    } catch (error) {
      alert('Failed to fetch product details: ' + error.message);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.CPI_IDLink_XRP || !formData.CPI_Description) {
      alert('Product ID and Description are required');
      return;
    }

    try {
      setLoading(true);
      
      const payload = {
        ...formData,
        CPI_FeeAmount: parseFloat(formData.CPI_FeeAmount) || 0,
        CPI_DefaultInterestMargin: parseFloat(formData.CPI_DefaultInterestMargin) || 0,
      };

      if (isEditMode) {
        await productAPI.update(productId, payload);
        alert('Product updated successfully');
      } else {
        await productAPI.create(payload);
        alert('Product created successfully');
      }
      
      navigate('/');
    } catch (error) {
      alert('Failed to save product: ' + (error.response?.data?.error || error.message));
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (loading && isEditMode) {
    return <div className="loading">Loading product...</div>;
  }

  return (
    <form className="form-container" onSubmit={handleSubmit}>
      <div className="form-section">
        <h2 className="section-title">Basic Information</h2>
        
        <div className="form-field">
          <label className="form-label">Product ID *</label>
          <input
            type="text"
            className="form-input"
            value={formData.CPI_IDLink_XRP}
            onChange={(e) => updateField('CPI_IDLink_XRP', e.target.value)}
            disabled={isEditMode}
            placeholder="Enter Product ID"
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label">Product Name *</label>
          <input
            type="text"
            className="form-input"
            value={formData.CPI_Description}
            onChange={(e) => updateField('CPI_Description', e.target.value)}
            placeholder="Enter Product Name"
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label">Internal Name</label>
          <input
            type="text"
            className="form-input"
            value={formData.CPI_InternalName}
            onChange={(e) => updateField('CPI_InternalName', e.target.value)}
            placeholder="Enter Internal Name"
          />
        </div>

        <div className="form-field">
          <label className="form-label">Product Type</label>
          <div className="picker-container">
            {['Loan', 'Prepaid', 'Investment'].map(option => (
              <button
                key={option}
                type="button"
                className={`picker-option ${formData.CPI_ProductType === option ? 'picker-option-selected' : ''}`}
                onClick={() => updateField('CPI_ProductType', option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Product Class</label>
          <div className="picker-container">
            {['Commercial', 'Residential', 'Personal'].map(option => (
              <button
                key={option}
                type="button"
                className={`picker-option ${formData.CPI_ProductClass === option ? 'picker-option-selected' : ''}`}
                onClick={() => updateField('CPI_ProductClass', option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Brand GUID</label>
          <input
            type="text"
            className="form-input"
            value={formData.CPI_BrandGUID}
            onChange={(e) => updateField('CPI_BrandGUID', e.target.value)}
            placeholder="Enter Brand GUID"
          />
        </div>
      </div>

      <div className="form-section">
        <h2 className="section-title">Financial Settings</h2>
        
        <div className="form-field">
          <label className="form-label">Fee Amount</label>
          <input
            type="number"
            step="0.01"
            className="form-input"
            value={formData.CPI_FeeAmount}
            onChange={(e) => updateField('CPI_FeeAmount', e.target.value)}
            placeholder="0.00"
          />
        </div>

        <div className="form-field">
          <label className="form-label">Default Interest Margin</label>
          <input
            type="number"
            step="0.01"
            className="form-input"
            value={formData.CPI_DefaultInterestMargin}
            onChange={(e) => updateField('CPI_DefaultInterestMargin', e.target.value)}
            placeholder="0.00"
          />
        </div>
      </div>

      <div className="form-section">
        <h2 className="section-title">Product Features</h2>
        
        <div className="form-field">
          <label className="form-label">Redraw Available</label>
          <div className="picker-container">
            {['Yes', 'No'].map(option => (
              <button
                key={option}
                type="button"
                className={`picker-option ${formData.CPI_IsRedraw === option ? 'picker-option-selected' : ''}`}
                onClick={() => updateField('CPI_IsRedraw', option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Transfer Available</label>
          <div className="picker-container">
            {['Yes', 'No'].map(option => (
              <button
                key={option}
                type="button"
                className={`picker-option ${formData.CPI_IsTransferAvailable === option ? 'picker-option-selected' : ''}`}
                onClick={() => updateField('CPI_IsTransferAvailable', option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">SMSF Product</label>
          <div className="picker-container">
            {['Yes', 'No'].map(option => (
              <button
                key={option}
                type="button"
                className={`picker-option ${formData.CPI_IsSMSF === option ? 'picker-option-selected' : ''}`}
                onClick={() => updateField('CPI_IsSMSF', option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Financial Year Period</label>
          <input
            type="text"
            className="form-input"
            value={formData.CPI_FinancialYearPeriod}
            onChange={(e) => updateField('CPI_FinancialYearPeriod', e.target.value)}
            placeholder="e.g., FY2024"
          />
        </div>
      </div>

      <div className="button-container">
        <button
          type="button"
          className="btn-cancel"
          onClick={() => navigate('/')}
        >
          Cancel
        </button>
        
        <button
          type="submit"
          className="btn-save"
          disabled={loading}
        >
          {loading ? 'Saving...' : (isEditMode ? 'Update Product' : 'Create Product')}
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
ENDOFFORM

echo "ProductForm.js created successfully"
