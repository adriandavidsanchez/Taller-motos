const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Client = sequelize.define('Client', {
  id:    { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name:  { type: DataTypes.STRING(120), allowNull: false },
  phone: { type: DataTypes.STRING(20),  allowNull: false },
  email: { type: DataTypes.STRING(120), allowNull: true },
}, { tableName: 'clients' });

module.exports = Client;