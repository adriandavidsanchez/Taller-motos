const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id:            { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  work_order_id: { type: DataTypes.INTEGER, allowNull: false },
  type:          { type: DataTypes.ENUM('MANO_OBRA','REPUESTO'), allowNull: false },
  description:   { type: DataTypes.STRING(255), allowNull: false },
  count:         { type: DataTypes.INTEGER,      allowNull: false },
  unitValue:     { type: DataTypes.DECIMAL(12,2),allowNull: false },
}, { tableName: 'order_items' });

module.exports = OrderItem;