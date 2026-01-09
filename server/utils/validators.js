exports.validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };
  
  exports.validatePhone = (phone) => {
    const re = /^[0-9]{10}$/;
    return re.test(phone);
  };
  
  exports.validateProduct = (product) => {
    const errors = [];
  
    if (!product.name || product.name.trim() === '') {
      errors.push('Product name is required');
    }
  
    if (!product.type) {
      errors.push('Product type is required');
    }
  
    if (!product.quantityStock || product.quantityStock < 0) {
      errors.push('Valid quantity stock is required');
    }
  
    if (!product.mrp || product.mrp < 0) {
      errors.push('Valid MRP is required');
    }
  
    if (!product.sellingPrice || product.sellingPrice < 0) {
      errors.push('Valid selling price is required');
    }
  
    if (product.sellingPrice > product.mrp) {
      errors.push('Selling price cannot be greater than MRP');
    }
  
    if (!product.brandName || product.brandName.trim() === '') {
      errors.push('Brand name is required');
    }
  
    return {
      isValid: errors.length === 0,
      errors
    };
  };