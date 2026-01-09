const Product = require('../models/Product');
const { cloudinary, hasConfig, hasCloudinaryConfig, reinitialize } = require('../config/cloudinary');
const fs = require('fs');


exports.getProducts = async (req, res, next) => {
  try {
    const { published } = req.query;
    
    let query = { user: req.user.id };
    
    if (published !== undefined) {
      query.isPublished = published === 'true';
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Private
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if product belongs to user
    if (product.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.status(200).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private
exports.createProduct = async (req, res, next) => {
  try {
    const { name, type, quantityStock, mrp, sellingPrice, brandName, exchangeEligible } = req.body;

    // Validate required fields
    if (!name || !type || !quantityStock || !mrp || !sellingPrice || !brandName) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Upload images to cloudinary
    let images = [];
    if (req.files && req.files.length > 0) {
      // Re-check and re-initialize Cloudinary if needed
      if (!hasCloudinaryConfig()) {
        // Clean up temp files
        req.files.forEach(file => {
          if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        });
        return res.status(500).json({
          message: 'Image upload is disabled: missing Cloudinary configuration. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file'
        });
      }

      // Ensure Cloudinary is configured before attempting upload
      if (!hasConfig()) {
        // Try to re-initialize
        const reinitialized = reinitialize();
        if (!reinitialized) {
          req.files.forEach(file => {
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
          });
          return res.status(500).json({
            message: 'Cloudinary is not properly configured. Please verify your credentials in the .env file and restart the server.',
            error: 'Cloudinary configuration failed'
          });
        }
      }

      try {
        for (const file of req.files) {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: 'productr',
            resource_type: 'auto'
          });

          images.push({
            url: result.secure_url,
            publicId: result.public_id
          });

          // Delete file from local storage
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }
      } catch (cloudinaryError) {
        // Clean up temp files on Cloudinary error
        req.files.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
        
        // Provide helpful error message
        const errorMsg = cloudinaryError.message || cloudinaryError.toString() || 'Unknown error';
        
        // Check for specific Cloudinary API errors
        if (errorMsg.includes('api_key') || 
            errorMsg.includes('API key') || 
            errorMsg.includes('Must supply') || 
            errorMsg.includes('api key') ||
            errorMsg.includes('Invalid API Key') ||
            errorMsg.includes('401') ||
            errorMsg.includes('Unauthorized')) {
          console.error('Cloudinary API authentication error:', {
            error: errorMsg,
            hasConfig: hasConfig(),
            hasCloudinaryConfig: hasCloudinaryConfig()
          });
          return res.status(500).json({
            message: 'Cloudinary API authentication failed. Please verify your Cloudinary credentials in the .env file. Ensure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are correct and have no extra spaces, quotes, or special characters.',
            error: 'Invalid Cloudinary credentials',
            details: 'Check your Cloudinary dashboard to verify your API credentials are correct'
          });
        }
        
        console.error('Cloudinary upload error:', cloudinaryError);
        return res.status(500).json({
          message: `Image upload failed: ${errorMsg}`,
          error: 'Cloudinary upload error'
        });
      }
    }

    const product = await Product.create({
      name,
      type,
      quantityStock,
      mrp,
      sellingPrice,
      brandName,
      exchangeEligible: exchangeEligible || 'Yes',
      images,
      user: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if product belongs to user
    if (product.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Handle new image uploads
    if (req.files && req.files.length > 0) {
      if (!hasCloudinaryConfig()) {
        req.files.forEach(file => {
          if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        });
        return res.status(500).json({
          message: 'Image upload is disabled: missing Cloudinary configuration. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your .env file'
        });
      }

      // Ensure Cloudinary is configured before attempting upload
      if (!hasConfig()) {
        const reinitialized = reinitialize();
        if (!reinitialized) {
          req.files.forEach(file => {
            if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
          });
          return res.status(500).json({
            message: 'Cloudinary is not properly configured. Please verify your credentials in the .env file and restart the server.',
            error: 'Cloudinary configuration failed'
          });
        }
      }

      try {
        // Delete old images from cloudinary
        if (product.images && product.images.length > 0) {
          for (const image of product.images) {
            if (image.publicId) {
              try {
                await cloudinary.uploader.destroy(image.publicId);
              } catch (deleteError) {
                console.error('Error deleting old image from Cloudinary:', deleteError);
                // Continue even if deletion fails
              }
            }
          }
        }

        // Upload new images
        let images = [];
        for (const file of req.files) {
          const result = await cloudinary.uploader.upload(file.path, {
            folder: 'productr',
            resource_type: 'auto'
          });

          images.push({
            url: result.secure_url,
            publicId: result.public_id
          });

          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }

        req.body.images = images;
      } catch (cloudinaryError) {
        // Clean up temp files on Cloudinary error
        req.files.forEach(file => {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        });
        
        // Provide helpful error message
        const errorMsg = cloudinaryError.message || cloudinaryError.toString() || 'Unknown error';
        
        if (errorMsg.includes('api_key') || 
            errorMsg.includes('API key') || 
            errorMsg.includes('Must supply') || 
            errorMsg.includes('api key') ||
            errorMsg.includes('Invalid API Key') ||
            errorMsg.includes('401') ||
            errorMsg.includes('Unauthorized')) {
          console.error('Cloudinary API authentication error:', {
            error: errorMsg,
            hasConfig: hasConfig(),
            hasCloudinaryConfig: hasCloudinaryConfig()
          });
          return res.status(500).json({
            message: 'Cloudinary API authentication failed. Please verify your Cloudinary credentials in the .env file. Ensure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET are correct and have no extra spaces, quotes, or special characters.',
            error: 'Invalid Cloudinary credentials',
            details: 'Check your Cloudinary dashboard to verify your API credentials are correct'
          });
        }
        
        console.error('Cloudinary upload error:', cloudinaryError);
        return res.status(500).json({
          message: `Image upload failed: ${errorMsg}`,
          error: 'Cloudinary upload error'
        });
      }
    }

    product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if product belongs to user
    if (product.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete images from cloudinary
    if (product.images && product.images.length > 0 && hasConfig()) {
      for (const image of product.images) {
        if (image.publicId) {
          try {
            await cloudinary.uploader.destroy(image.publicId);
          } catch (deleteError) {
            console.error('Error deleting image from Cloudinary:', deleteError);
            // Continue even if deletion fails
          }
        }
      }
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle publish status
// @route   PATCH /api/products/:id/publish
// @access  Private
exports.togglePublish = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if product belongs to user
    if (product.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    product.isPublished = !product.isPublished;
    await product.save();

    res.status(200).json({
      success: true,
      message: `Product ${product.isPublished ? 'published' : 'unpublished'} successfully`,
      product
    });
  } catch (error) {
    next(error);
  }
};