const cloudinary = require('cloudinary').v2;

let configured = false;
let initError = null;

const hasCloudinaryConfig = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  return (
    typeof CLOUDINARY_CLOUD_NAME === 'string' &&
    typeof CLOUDINARY_API_KEY === 'string' &&
    typeof CLOUDINARY_API_SECRET === 'string' &&
    CLOUDINARY_CLOUD_NAME.trim() !== '' &&
    CLOUDINARY_API_KEY.trim() !== '' &&
    CLOUDINARY_API_SECRET.trim() !== ''
  );
};

const initCloudinary = () => {
  configured = false;
  initError = null;

  if (!hasCloudinaryConfig()) {
    initError = 'Missing Cloudinary environment variables';
    return;
  }

  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();

    // Validate that values are not just whitespace
    if (!cloudName || !apiKey || !apiSecret) {
      initError = 'Cloudinary credentials contain empty values';
      return;
    }

    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
    });

    configured = true;
  } catch (error) {
    initError = error.message || 'Failed to initialize Cloudinary';
    console.error('Cloudinary initialization error:', initError);
  }
};

// Re-initialize function for runtime re-configuration
const reinitialize = () => {
  initCloudinary();
  return configured;
};

// Initialize once on module load
initCloudinary();

module.exports = {
  cloudinary,
  hasConfig: () => configured,
  hasCloudinaryConfig,
  reinitialize,
  getInitError: () => initError,
};
