const Client    = require('./Client');
const Bike      = require('./Bike');
const WorkOrder = require('./WorkOrder');
const OrderItem = require('./OrderItem');

// Relaciones
Client.hasMany(Bike,      { foreignKey: 'clientId',      as: 'bikes' });
Bike.belongsTo(Client,    { foreignKey: 'clientId',      as: 'client' });

Bike.hasMany(WorkOrder,   { foreignKey: 'motoId',        as: 'workOrders' });
WorkOrder.belongsTo(Bike, { foreignKey: 'motoId',        as: 'bike' });

WorkOrder.hasMany(OrderItem,   { foreignKey: 'work_order_id', as: 'items' });
OrderItem.belongsTo(WorkOrder, { foreignKey: 'work_order_id', as: 'workOrder' });

module.exports = { Client, Bike, WorkOrder, OrderItem };