const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Bike = sequelize.define('Bike', {
  id:       { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  placa:    { type: DataTypes.STRING(10), allowNull: false, unique: true },
  brand:    { type: DataTypes.STRING(60), allowNull: false },
  model:    { type: DataTypes.STRING(60), allowNull: false },
  cylinder: { type: DataTypes.INTEGER,    allowNull: true  },
  clientId: { type: DataTypes.INTEGER,    allowNull: false },
}, { tableName: 'bikes' });

module.exports = Bike;