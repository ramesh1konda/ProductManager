import React, { useState } from 'react';

const ProductFilter = ({ onFilterChange, inputClassName = '' }) => {
  const [filter, setFilter] = useState('');

  const handleFilterChange = (e) => {
    const value = e.target.value;
    setFilter(value);
    onFilterChange(value);
  };

  return (
    <div className="filter-container">
      <input
        type="text"
        className={`filter-input ${inputClassName}`.trim()}
        placeholder="Search products by name, type, or ID..."
        value={filter}
        onChange={handleFilterChange}
      />
    </div>
  );
};

export default ProductFilter;
