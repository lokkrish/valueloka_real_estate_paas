/**
 * Builder Service
 * Business logic for builder profile management
 */

const { Builder, User, Subscription } = require('../models');
const { Op } = require('sequelize');
const {
  NotFoundError,
  ForbiddenError,
  ConflictError,
  ValidationError,
} = require('../utils/errors');
const { parsePagination, parseSort } = require('../utils/helpers');
const logger = require('../utils/logger');

class BuilderService {
  /**
   * Create builder profile
   * @param {string} userId - User ID
   * @param {Object} builderData - Builder profile data
   * @returns {Promise<Builder>}
   * @throws {ConflictError, ValidationError}
   */
  static async createProfile(userId, builderData) {
    try {
      // Check if user exists and is a builder
      const user = await User.findByPk(userId);

      if (!user) {
        throw new NotFoundError('User not found');
      }

      if (user.role !== 'builder') {
        throw new ForbiddenError('Only users with builder role can create builder profiles');
      }

      // Check if builder profile already exists
      const existingBuilder = await Builder.findOne({ where: { user_id: userId } });

      if (existingBuilder) {
        throw new ConflictError('Builder profile already exists for this user');
      }

      // Check GSTIN uniqueness
      if (builderData.gstin) {
        const gstinExists = await Builder.findOne({
          where: { gstin: builderData.gstin },
        });

        if (gstinExists) {
          throw new ConflictError('GSTIN already registered');
        }
      }

      // Check PAN uniqueness
      if (builderData.pan) {
        const panExists = await Builder.findOne({
          where: { pan: builderData.pan },
        });

        if (panExists) {
          throw new ConflictError('PAN already registered');
        }
      }

      // Create builder profile
      const builder = await Builder.create({
        user_id: userId,
        ...builderData,
        verification_status: 'pending',
      });

      logger.info(`Builder profile created: ${builder.id}`);

      return builder;
    } catch (error) {
      logger.error('Create builder profile error:', error);
      throw error;
    }
  }

  /**
   * Get builder profile by ID
   * @param {string} builderId - Builder ID
   * @param {Object} options - Query options
   * @returns {Promise<Builder>}
   * @throws {NotFoundError}
   */
  static async getById(builderId, options = {}) {
    try {
      const include = [];

      if (options.includeUser) {
        include.push({
          model: User,
          as: 'user',
          attributes: ['id', 'email', 'first_name', 'last_name', 'phone'],
        });
      }

      if (options.includeSubscription) {
        include.push({
          model: Subscription,
          as: 'subscription',
          where: { status: ['trial', 'active'] },
          required: false,
        });
      }

      const builder = await Builder.findByPk(builderId, {
        include: include.length > 0 ? include : undefined,
      });

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      return builder;
    } catch (error) {
      logger.error('Get builder error:', error);
      throw error;
    }
  }

  /**
   * Get builder by user ID
   * @param {string} userId - User ID
   * @returns {Promise<Builder>}
   * @throws {NotFoundError}
   */
  static async getByUserId(userId) {
    try {
      const builder = await Builder.findOne({
        where: { user_id: userId },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'email', 'first_name', 'last_name', 'phone'],
          },
          {
            model: Subscription,
            as: 'subscription',
            where: { status: ['trial', 'active'] },
            required: false,
          },
        ],
      });

      if (!builder) {
        throw new NotFoundError('Builder profile not found');
      }

      return builder;
    } catch (error) {
      logger.error('Get builder by user ID error:', error);
      throw error;
    }
  }

  /**
   * Get builder by domain
   * @param {string} domain - Domain name
   * @returns {Promise<Builder>}
   * @throws {NotFoundError}
   */
  static async getByDomain(domain) {
    try {
      // TODO: Implement when Domain model is created
      // This will query the domains table and find associated builder

      throw new Error('Not implemented yet');
    } catch (error) {
      logger.error('Get builder by domain error:', error);
      throw error;
    }
  }

  /**
   * Update builder profile
   * @param {string} builderId - Builder ID
   * @param {Object} updates - Profile updates
   * @returns {Promise<Builder>}
   * @throws {NotFoundError, ConflictError}
   */
  static async updateProfile(builderId, updates) {
    try {
      const builder = await Builder.findByPk(builderId);

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      // Check GSTIN uniqueness if being updated
      if (updates.gstin && updates.gstin !== builder.gstin) {
        const gstinExists = await Builder.findOne({
          where: {
            gstin: updates.gstin,
            id: { [Op.ne]: builderId },
          },
        });

        if (gstinExists) {
          throw new ConflictError('GSTIN already registered');
        }
      }

      // Check PAN uniqueness if being updated
      if (updates.pan && updates.pan !== builder.pan) {
        const panExists = await Builder.findOne({
          where: {
            pan: updates.pan,
            id: { [Op.ne]: builderId },
          },
        });

        if (panExists) {
          throw new ConflictError('PAN already registered');
        }
      }

      // Update builder
      await builder.update(updates);

      logger.info(`Builder profile updated: ${builderId}`);

      return builder;
    } catch (error) {
      logger.error('Update builder profile error:', error);
      throw error;
    }
  }

  /**
   * Update logo
   * @param {string} builderId - Builder ID
   * @param {string} logoUrl - Logo URL
   * @returns {Promise<Builder>}
   */
  static async updateLogo(builderId, logoUrl) {
    try {
      const builder = await Builder.findByPk(builderId);

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      await builder.update({ logo_url: logoUrl });

      logger.info(`Builder logo updated: ${builderId}`);

      return builder;
    } catch (error) {
      logger.error('Update builder logo error:', error);
      throw error;
    }
  }

  /**
   * Update documents
   * @param {string} builderId - Builder ID
   * @param {Object} documents - Document URLs {gstCertificate, panCard, reraCertificate}
   * @returns {Promise<Builder>}
   */
  static async updateDocuments(builderId, documents) {
    try {
      const builder = await Builder.findByPk(builderId);

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      // Merge with existing documents
      const updatedDocuments = {
        ...builder.documents,
        ...documents,
      };

      await builder.update({ documents: updatedDocuments });

      logger.info(`Builder documents updated: ${builderId}`);

      return builder;
    } catch (error) {
      logger.error('Update builder documents error:', error);
      throw error;
    }
  }

  /**
   * Get all builders (admin)
   * @param {Object} filters - Filters {verificationStatus, city, search}
   * @param {Object} pagination - {page, limit}
   * @returns {Promise<{rows: Builder[], count: number, page: number, totalPages: number}>}
   */
  static async getAll(filters = {}, pagination = {}) {
    try {
      const { page, limit, offset } = parsePagination(pagination);
      const { field, order } = parseSort(pagination, ['created_at', 'business_name'], 'created_at');

      const where = {};

      // Filter by verification status
      if (filters.verificationStatus) {
        where.verification_status = filters.verificationStatus;
      }

      // Filter by city
      if (filters.city) {
        where.city = filters.city;
      }

      // Search by business name
      if (filters.search) {
        where.business_name = {
          [Op.iLike]: `%${filters.search}%`,
        };
      }

      const { rows, count } = await Builder.findAndCountAll({
        where,
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'email', 'first_name', 'last_name'],
          },
        ],
        limit,
        offset,
        order: [[field, order]],
        distinct: true,
      });

      const totalPages = Math.ceil(count / limit);

      logger.info(`Fetched ${rows.length} builders (page ${page}/${totalPages})`);

      return {
        rows,
        count,
        page,
        limit,
        totalPages,
      };
    } catch (error) {
      logger.error('Get all builders error:', error);
      throw error;
    }
  }

  /**
   * Update verification status (admin)
   * @param {string} builderId - Builder ID
   * @param {string} status - Verification status
   * @param {string} notes - Admin notes
   * @param {string} adminId - Admin user ID
   * @returns {Promise<Builder>}
   * @throws {NotFoundError, ValidationError}
   */
  static async updateVerificationStatus(builderId, status, notes, adminId) {
    try {
      const validStatuses = ['approved', 'rejected', 'suspended'];

      if (!validStatuses.includes(status)) {
        throw new ValidationError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
      }

      const builder = await Builder.findByPk(builderId);

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      const updates = {
        verification_status: status,
        verification_notes: notes,
        verified_by: adminId,
      };

      if (status === 'approved') {
        updates.verified_at = new Date();
      }

      await builder.update(updates);

      logger.info(`Builder verification status updated: ${builderId} -> ${status}`);

      // TODO: Send notification to builder about status change

      return builder;
    } catch (error) {
      logger.error('Update verification status error:', error);
      throw error;
    }
  }

  /**
   * Get builder statistics
   * @param {string} builderId - Builder ID
   * @param {Object} dateRange - {startDate, endDate}
   * @returns {Promise<Object>}
   */
  static async getStatistics(builderId, dateRange = {}) {
    try {
      const builder = await Builder.findByPk(builderId);

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      // Get basic statistics from builder model
      const basicStats = await builder.getStatistics();

      // TODO: Add more detailed statistics when Project and Lead models are created
      // - Leads this month
      // - Views this month
      // - Conversion rate
      // - Change percentages

      return {
        totalProjects: basicStats.totalProjects,
        publishedProjects: basicStats.publishedProjects,
        draftProjects: basicStats.draftProjects,
        totalLeads: basicStats.totalLeads,
        // These will be added later
        leadsThisMonth: 0,
        leadsChangePercent: 0,
        totalViews: 0,
        viewsThisMonth: 0,
        viewsChangePercent: 0,
        conversionRate: 0,
        conversionChangePercent: 0,
      };
    } catch (error) {
      logger.error('Get builder statistics error:', error);
      throw error;
    }
  }

  /**
   * Check if builder can perform action
   * @param {string} builderId - Builder ID
   * @param {string} action - Action name
   * @returns {Promise<boolean>}
   */
  static async canPerformAction(builderId, action) {
    try {
      const builder = await Builder.findByPk(builderId, {
        include: [
          {
            model: Subscription,
            as: 'subscription',
            where: { status: ['trial', 'active'] },
            required: false,
          },
        ],
      });

      if (!builder) {
        throw new NotFoundError('Builder not found');
      }

      // Check if builder is verified
      if (!builder.isVerified()) {
        return false;
      }

      // Check subscription features
      if (builder.subscription) {
        return builder.subscription.hasFeature(action);
      }

      return false;
    } catch (error) {
      logger.error('Can perform action error:', error);
      throw error;
    }
  }
}

module.exports = BuilderService;
