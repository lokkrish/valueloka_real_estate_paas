/**
 * Upload Service
 * Handles file uploads, validation, and storage
 */

const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const { uploadFile, deleteFile } = require('../config/aws');
const { generateUniqueFilename, getFileExtension } = require('../utils/helpers');
const { BadRequestError } = require('../utils/errors');
const logger = require('../utils/logger');

// Maximum file sizes
const MAX_FILE_SIZES = {
  image: 5 * 1024 * 1024, // 5MB
  video: 500 * 1024 * 1024, // 500MB
  document: 20 * 1024 * 1024, // 20MB
};

// Allowed file types
const ALLOWED_MIME_TYPES = {
  image: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  video: ['video/mp4', 'video/mpeg', 'video/quicktime'],
  document: ['application/pdf'],
};

class UploadService {
  /**
   * Configure multer for memory storage
   * @returns {multer.Instance}
   */
  static getMulterConfig() {
    return multer({
      storage: multer.memoryStorage(),
      limits: {
        fileSize: MAX_FILE_SIZES.video, // Max limit
      },
    });
  }

  /**
   * Validate file
   * @param {Object} file - Multer file object
   * @param {string} type - File type (image, video, document)
   * @throws {BadRequestError}
   */
  static validateFile(file, type = 'image') {
    if (!file) {
      throw new BadRequestError('No file provided');
    }

    // Check file size
    const maxSize = MAX_FILE_SIZES[type];
    if (file.size > maxSize) {
      throw new BadRequestError(
        `File size exceeds maximum allowed size of ${maxSize / (1024 * 1024)}MB`
      );
    }

    // Check MIME type
    const allowedTypes = ALLOWED_MIME_TYPES[type];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestError(
        `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
      );
    }

    logger.info(`File validated: ${file.originalname} (${file.mimetype}, ${file.size} bytes)`);
  }

  /**
   * Upload image with optimization
   * @param {Object} file - Multer file object
   * @param {string} folder - S3 folder path
   * @param {Object} options - Optimization options
   * @returns {Promise<{url: string, thumbnailUrl: string}>}
   */
  static async uploadImage(file, folder = 'images', options = {}) {
    try {
      this.validateFile(file, 'image');

      const {
        width = 1920,
        height = null,
        quality = 85,
        createThumbnail = true,
        thumbnailWidth = 400,
      } = options;

      // Generate unique filename
      const filename = generateUniqueFilename(file.originalname);
      const filenameWithoutExt = filename.substring(0, filename.lastIndexOf('.'));

      // Optimize main image
      const optimizedBuffer = await sharp(file.buffer)
        .resize(width, height, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .jpeg({ quality, progressive: true })
        .toBuffer();

      // Upload main image
      const imageUrl = await uploadFile(
        optimizedBuffer,
        `${filenameWithoutExt}.jpg`,
        'image/jpeg',
        folder
      );

      let thumbnailUrl = null;

      // Create and upload thumbnail
      if (createThumbnail) {
        const thumbnailBuffer = await sharp(file.buffer)
          .resize(thumbnailWidth, null, {
            fit: 'inside',
            withoutEnlargement: true,
          })
          .jpeg({ quality: 80, progressive: true })
          .toBuffer();

        thumbnailUrl = await uploadFile(
          thumbnailBuffer,
          `${filenameWithoutExt}_thumb.jpg`,
          'image/jpeg',
          `${folder}/thumbnails`
        );
      }

      logger.info(`Image uploaded successfully: ${imageUrl}`);

      return {
        url: imageUrl,
        thumbnailUrl,
      };
    } catch (error) {
      logger.error('Image upload error:', error);
      throw error;
    }
  }

  /**
   * Upload multiple images
   * @param {Array} files - Array of multer file objects
   * @param {string} folder - S3 folder path
   * @param {Object} options - Optimization options
   * @returns {Promise<Array>}
   */
  static async uploadImages(files, folder = 'images', options = {}) {
    try {
      if (!Array.isArray(files) || files.length === 0) {
        throw new BadRequestError('No files provided');
      }

      const uploadPromises = files.map((file) =>
        this.uploadImage(file, folder, options)
      );

      return await Promise.all(uploadPromises);
    } catch (error) {
      logger.error('Multiple images upload error:', error);
      throw error;
    }
  }

  /**
   * Upload video
   * @param {Object} file - Multer file object
   * @param {string} folder - S3 folder path
   * @returns {Promise<{url: string, thumbnailUrl: string}>}
   */
  static async uploadVideo(file, folder = 'videos') {
    try {
      this.validateFile(file, 'video');

      // Generate unique filename
      const filename = generateUniqueFilename(file.originalname);

      // Upload video
      const videoUrl = await uploadFile(file.buffer, filename, file.mimetype, folder);

      // TODO: Generate video thumbnail using ffmpeg
      // For now, return null for thumbnailUrl
      const thumbnailUrl = null;

      logger.info(`Video uploaded successfully: ${videoUrl}`);

      return {
        url: videoUrl,
        thumbnailUrl,
      };
    } catch (error) {
      logger.error('Video upload error:', error);
      throw error;
    }
  }

  /**
   * Upload document (PDF)
   * @param {Object} file - Multer file object
   * @param {string} folder - S3 folder path
   * @returns {Promise<string>} File URL
   */
  static async uploadDocument(file, folder = 'documents') {
    try {
      this.validateFile(file, 'document');

      // Generate unique filename
      const filename = generateUniqueFilename(file.originalname);

      // Upload document
      const documentUrl = await uploadFile(file.buffer, filename, file.mimetype, folder);

      logger.info(`Document uploaded successfully: ${documentUrl}`);

      return documentUrl;
    } catch (error) {
      logger.error('Document upload error:', error);
      throw error;
    }
  }

  /**
   * Upload builder logo
   * @param {Object} file - Multer file object
   * @param {string} builderId - Builder ID
   * @returns {Promise<string>} Logo URL
   */
  static async uploadBuilderLogo(file, builderId) {
    try {
      const { url } = await this.uploadImage(file, `builders/${builderId}/logo`, {
        width: 500,
        height: 500,
        quality: 90,
        createThumbnail: false,
      });

      return url;
    } catch (error) {
      logger.error('Builder logo upload error:', error);
      throw error;
    }
  }

  /**
   * Upload builder document
   * @param {Object} file - Multer file object
   * @param {string} builderId - Builder ID
   * @param {string} documentType - Document type (gst, pan, rera)
   * @returns {Promise<string>} Document URL
   */
  static async uploadBuilderDocument(file, builderId, documentType) {
    try {
      const url = await this.uploadDocument(file, `builders/${builderId}/documents`);

      return url;
    } catch (error) {
      logger.error('Builder document upload error:', error);
      throw error;
    }
  }

  /**
   * Upload project media
   * @param {Object} file - Multer file object
   * @param {string} projectId - Project ID
   * @param {string} category - Media category
   * @returns {Promise<Object>} Media URLs
   */
  static async uploadProjectMedia(file, projectId, category = 'general') {
    try {
      // Determine file type
      const isImage = ALLOWED_MIME_TYPES.image.includes(file.mimetype);
      const isVideo = ALLOWED_MIME_TYPES.video.includes(file.mimetype);

      if (isImage) {
        return await this.uploadImage(file, `projects/${projectId}/images/${category}`, {
          width: 1920,
          quality: 85,
          createThumbnail: true,
          thumbnailWidth: 400,
        });
      } else if (isVideo) {
        return await this.uploadVideo(file, `projects/${projectId}/videos`);
      } else {
        throw new BadRequestError('Invalid file type for project media');
      }
    } catch (error) {
      logger.error('Project media upload error:', error);
      throw error;
    }
  }

  /**
   * Delete file
   * @param {string} fileUrl - File URL
   * @returns {Promise<void>}
   */
  static async deleteFile(fileUrl) {
    try {
      await deleteFile(fileUrl);
      logger.info(`File deleted: ${fileUrl}`);
    } catch (error) {
      logger.error('File deletion error:', error);
      throw error;
    }
  }

  /**
   * Delete multiple files
   * @param {Array<string>} fileUrls - Array of file URLs
   * @returns {Promise<void>}
   */
  static async deleteFiles(fileUrls) {
    try {
      const deletePromises = fileUrls.map((url) => this.deleteFile(url));
      await Promise.all(deletePromises);
    } catch (error) {
      logger.error('Multiple files deletion error:', error);
      throw error;
    }
  }
}

module.exports = UploadService;
