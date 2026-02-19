const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Transiciones válidas de estado
const TRANSICIONES = {
  RECIBIDA:    ['DIAGNOSTICO', 'CANCELADA'],
  DIAGNOSTICO: ['RECIBIDA',  'EN_PROCESO',  'CANCELADA'],
  EN_PROCESO:  ['DIAGNOSTICO', 'LISTA',     'CANCELADA'],
  LISTA:       ['EN_PROCESO', 'ENTREGADA',  'CANCELADA'],
  ENTREGADA:   [],
  CANCELADA:   [],
};
const WorkOrder = sequelize.define('WorkOrder', {
  id:               { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  motoId:           { type: DataTypes.INTEGER, allowNull: false },
  entryDate:        { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
  faultDescription: { type: DataTypes.TEXT,    allowNull: false },
  status: {
    type: DataTypes.ENUM('RECIBIDA','DIAGNOSTICO','EN_PROCESO','LISTA','ENTREGADA','CANCELADA'),
    defaultValue: 'RECIBIDA',
  },
  total: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
}, { tableName: 'work_orders' });

// Lo adjuntamos al modelo para usarlo en las rutas
WorkOrder.TRANSICIONES = TRANSICIONES;

module.exports = WorkOrder;