import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productAPI } from '../services/api';

const ProductForm = () => {
  const navigate = useNavigate();
  const { productId } = useParams();
  const isEditMode = !!productId;

  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('main');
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
    
    if (!formData.CPI_Description) {
      alert('Product Description is required');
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
    <form className="form-container container-fluid" onSubmit={handleSubmit}>
      <div className="form-section">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-3">
          <div>
            <h2 className="section-title mb-1">Product Setup</h2>
            <p className="text-muted mb-0">Manage the product definition, tasks, and additional details.</p>
          </div>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/')}>Cancel</button>
            <button type="submit" className="btn btn-success" disabled={loading}>
              {loading ? 'Saving...' : (isEditMode ? 'Update Product' : 'Create Product')}
            </button>
          </div>
        </div>

        <ul className="nav nav-tabs">
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${activeTab === 'main' ? 'active' : ''}`}
              onClick={() => setActiveTab('main')}
            >
              Main Product
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => setActiveTab('tasks')}
            >
              Tasks
            </button>
          </li>
          <li className="nav-item">
            <button
              type="button"
              className={`nav-link ${activeTab === 'additional' ? 'active' : ''}`}
              onClick={() => setActiveTab('additional')}
            >
              Additional Product Info
            </button>
          </li>
        </ul>

        <div className="tab-content border border-top-0 rounded-bottom p-4 bg-white">
          {activeTab === 'main' && (
            <div className="tab-pane active">
              <h3 className="section-title">Main Product</h3>

              <div className="row">
                <div className="col-lg-6">
                  {isEditMode && (
                    <div className="form-field">
                      <label className="form-label">Product ID</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.CPI_IDLink_XRP}
                        disabled
                      />
                    </div>
                  )}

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
                    <label className="form-label">Brand GUID</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.CPI_BrandGUID}
                      onChange={(e) => updateField('CPI_BrandGUID', e.target.value)}
                      placeholder="Enter Brand GUID"
                    />
                  </div>

                  <div className="row">
                    <div className="col-md-6">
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
                    </div>
                    <div className="col-md-6">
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
                  </div>
                </div>

                <div className="col-lg-6">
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

                  <div className="row">
                    <div className="col-md-4">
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
                    </div>
                    <div className="col-md-4">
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
                    </div>
                    <div className="col-md-4">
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
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div className="tab-pane active">
              <h3 className="section-title">Tasks</h3>
              <p className="text-muted">Add task mappings, workflows, and checklist items for this product.</p>
              <div className="alert alert-info mb-0">
                Task configuration UI will be added here.
              </div>
            </div>
          )}

          {activeTab === 'additional' && (
            <div className="tab-pane active">
              <h3 className="section-title">Additional Product Info</h3>
              <div className="row">
                <div className="col-md-6">
                  <div className="form-field">
                    <label className="form-label">Legal Notes</label>
                    <textarea
                      className="form-input"
                      rows="4"
                      placeholder="Add legal or compliance notes"
                    />
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="form-field">
                    <label className="form-label">Internal Notes</label>
                    <textarea
                      className="form-input"
                      rows="4"
                      placeholder="Add internal guidance for product managers"
                    />
                  </div>
                </div>
              </div>
              <div className="alert alert-warning mb-0">
                Additional attributes can be wired to backend fields when ready.
              </div>
            </div>
          )}
        </div>
      </div>
    </form>
  );
};

export default ProductForm;
