/**
 * AWS S3 Configuration
 * For file storage (images, documents, videos)
 */

const AWS = require('aws-sdk');
const logger = require('../utils/logger');

const config = {
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1',
};

// Configure AWS SDK
AWS.config.update(config);

// Create S3 instance
const s3 = new AWS.S3({
  signatureVersion: 'v4',
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'proptech-paas-media';

/**
 * Upload file to S3
 * @param {Buffer} fileBuffer - File buffer
 * @param {string} fileName - File name
 * @param {string} mimeType - MIME type
 * @param {string} folder - Folder path in S3
 * @returns {Promise<string>} File URL
 */
const uploadFile = async (fileBuffer, fileName, mimeType, folder = 'uploads') => {
  try {
    const key = `${folder}/${fileName}`;

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: mimeType,
      ACL: 'public-read',
    };

    const result = await s3.upload(params).promise();
    logger.info(`File uploaded to S3: ${result.Location}`);

    return result.Location;
  } catch (error) {
    logger.error('S3 upload error:', error);
    throw error;
  }
};

/**
 * Delete file from S3
 * @param {string} fileUrl - File URL
 * @returns {Promise<void>}
 */
const deleteFile = async (fileUrl) => {
  try {
    // Extract key from URL
    const url = new URL(fileUrl);
    const key = url.pathname.substring(1); // Remove leading '/'

    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    await s3.deleteObject(params).promise();
    logger.info(`File deleted from S3: ${key}`);
  } catch (error) {
    logger.error('S3 delete error:', error);
    throw error;
  }
};

/**
 * Generate presigned URL for temporary access
 * @param {string} key - S3 object key
 * @param {number} expiresIn - Expiration time in seconds
 * @returns {Promise<string>} Presigned URL
 */
const getPresignedUrl = async (key, expiresIn = 3600) => {
  try {
    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
      Expires: expiresIn,
    };

    return s3.getSignedUrlPromise('getObject', params);
  } catch (error) {
    logger.error('S3 presigned URL error:', error);
    throw error;
  }
};

/**
 * Check if file exists in S3
 * @param {string} key - S3 object key
 * @returns {Promise<boolean>}
 */
const fileExists = async (key) => {
  try {
    const params = {
      Bucket: BUCKET_NAME,
      Key: key,
    };

    await s3.headObject(params).promise();
    return true;
  } catch (error) {
    if (error.code === 'NotFound') {
      return false;
    }
    throw error;
  }
};

/**
 * Copy file within S3
 * @param {string} sourceKey - Source key
 * @param {string} destKey - Destination key
 * @returns {Promise<void>}
 */
const copyFile = async (sourceKey, destKey) => {
  try {
    const params = {
      Bucket: BUCKET_NAME,
      CopySource: `${BUCKET_NAME}/${sourceKey}`,
      Key: destKey,
    };

    await s3.copyObject(params).promise();
    logger.info(`File copied in S3: ${sourceKey} -> ${destKey}`);
  } catch (error) {
    logger.error('S3 copy error:', error);
    throw error;
  }
};

module.exports = {
  s3,
  uploadFile,
  deleteFile,
  getPresignedUrl,
  fileExists,
  copyFile,
  BUCKET_NAME,
};
