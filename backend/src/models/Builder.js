/**
 * Builder Model
 * Represents real estate builders/developers
 */

const { DataTypes, Model } = require('sequelize');
const { sequelize } = require('../config/database');

class Builder extends Model {
  /**
   * Get builder statistics
   * @returns {Promise<Object>}
   */
  async getStatistics() {
    const Project = require('./Project');
    const Lead = require('./Lead');

    const [totalProjects, publishedProjects, totalLeads] = await Promise.all([
      Project.count({ where: { builder_id: this.id } }),
      Project.count({
        where: {
          builder_id: this.id,
          project_status: 'published',
        },
      }),
      Lead.count({ where: { builder_id: this.id } }),
    ]);

    return {
      totalProjects,
      publishedProjects,
      draftProjects: totalProjects - publishedProjects,
      totalLeads,
    };
  }

  /**
   * Check if builder is verified
   * @returns {boolean}
   */
  isVerified() {
    return this.verification_status === 'approved';
  }

  /**
   * Check if builder is suspended
   * @returns {boolean}
   */
  isSuspended() {
    return this.verification_status === 'suspended';
  }
}

Builder.init(
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    business_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    business_type: {
      type: DataTypes.ENUM('individual', 'partnership', 'company', 'llp'),
    },
    gstin: {
      type: DataTypes.STRING(15),
      unique: true,
      validate: {
        is: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
      },
    },
    pan: {
      type: DataTypes.STRING(10),
      unique: true,
      validate: {
        is: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
      },
    },
    rera_number: {
      type: DataTypes.STRING(50),
    },
    address: {
      type: DataTypes.TEXT,
    },
    city: {
      type: DataTypes.STRING(100),
    },
    state: {
      type: DataTypes.STRING(100),
    },
    pincode: {
      type: DataTypes.STRING(10),
    },
    country: {
      type: DataTypes.STRING(100),
      defaultValue: 'India',
    },
    logo_url: {
      type: DataTypes.TEXT,
    },
    cover_image_url: {
      type: DataTypes.TEXT,
    },
    description: {
      type: DataTypes.TEXT,
    },
    tagline: {
      type: DataTypes.STRING(255),
    },
    social_links: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
    bank_details_encrypted: {
      type: DataTypes.TEXT,
    },
    verification_status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected', 'suspended'),
      defaultValue: 'pending',
    },
    verification_notes: {
      type: DataTypes.TEXT,
    },
    verified_at: {
      type: DataTypes.DATE,
    },
    verified_by: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id',
      },
    },
    documents: {
      type: DataTypes.JSONB,
      defaultValue: {},
    },
    primary_contact_name: {
      type: DataTypes.STRING(255),
    },
    primary_contact_phone: {
      type: DataTypes.STRING(20),
    },
    primary_contact_email: {
      type: DataTypes.STRING(255),
    },
    total_projects: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    published_projects: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    total_leads: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    modelName: 'Builder',
    tableName: 'builders',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['user_id'],
      },
      {
        fields: ['verification_status'],
      },
      {
        fields: ['city'],
      },
      {
        fields: ['gstin'],
      },
      {
        using: 'gin',
        fields: [sequelize.literal("to_tsvector('english', business_name)")],
      },
    ],
  }
);

module.exports = Builder;
