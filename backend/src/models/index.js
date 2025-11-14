/**
 * Models Index
 * Exports all models and sets up associations
 */

const { sequelize } = require('../config/database');
const User = require('./User');
const Builder = require('./Builder');
const Subscription = require('./Subscription');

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

  // Builder <-> Subscription (One-to-One)
  Builder.hasOne(Subscription, {
    foreignKey: 'builder_id',
    as: 'subscription',
    onDelete: 'CASCADE',
  });

  Subscription.belongsTo(Builder, {
    foreignKey: 'builder_id',
    as: 'builder',
  });

  // Additional associations will be added as models are created
  // User hasMany Favorite
  // User hasMany Review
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
  Subscription,
  setupAssociations,
};
