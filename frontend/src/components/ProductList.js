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
