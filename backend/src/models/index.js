/**
 * Models Index
 * Exports all models and sets up associations
 */

const { sequelize } = require('../config/database');
const User = require('./User');
const Builder = require('./Builder');

// Model associations
const setupAssociations = () => {
  // User <-> Builder (One-to-One)
  User.hasOne(Builder, {
    foreignKey: 'user_id',
    as: 'builder',
    onDelete: 'CASCADE',
  });

  Builder.belongsTo(User, {
    foreignKey: 'user_id',
    as: 'user',
  });

  // Additional associations will be added as models are created
  // User hasMany Favorite
  // User hasMany Review
  // Builder hasOne Subscription
  // Builder hasMany Project
  // Builder hasMany Domain
  // Builder hasMany Lead
  // etc.
};

// Setup associations
setupAssociations();

module.exports = {
  sequelize,
  User,
  Builder,
  setupAssociations,
};
