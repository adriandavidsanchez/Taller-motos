const express   = require('express');
const router    = express.Router();
const sequelize = require('../config/database');
const { WorkOrder, OrderItem, Bike } = require('../models');
const { Op } = require('sequelize');

// Crear orden
router.post('/', async (req, res, next) => {
  try {
    const { motoId, faultDescription, entryDate } = req.body;
    if (!motoId || !faultDescription)
      return res.status(400).json({ ok: false, error: 'motoId y faultDescription son obligatorios' });

    const bike = await Bike.findByPk(motoId);
    if (!bike) return res.status(404).json({ ok: false, error: 'Moto no encontrada' });

    const order = await WorkOrder.create({ motoId, faultDescription, entryDate });
    res.status(201).json({ ok: true, data: order });
  } catch (err) { next(err); }
});

// Listar órdenes con filtros y paginación
router.get('/', async (req, res, next) => {
  try {
    const { status, plate, page = 1, pageSize = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

    const whereOrder = {};
    if (status) whereOrder.status = status;

    const whereBike = {};
    if (plate) whereBike.placa = { [Op.like]: `%${plate}%` };

    const { count, rows } = await WorkOrder.findAndCountAll({
      where: whereOrder,
      include: [{ association: 'bike', where: whereBike, include: [{ association: 'client' }] }],
      limit: Number(pageSize),
      offset,
      order: [['createdAt', 'DESC']],
    });

    res.json({
      ok: true,
      data: rows,
      pagination: { total: count, page: Number(page), pageSize: Number(pageSize), pages: Math.ceil(count / Number(pageSize)) },
    });
  } catch (err) { next(err); }
});

// Detalle de una orden
router.get('/:id', async (req, res, next) => {
  try {
    const order = await WorkOrder.findByPk(req.params.id, {
      include: [{ association: 'bike', include: [{ association: 'client' }] }, { association: 'items' }],
    });
    if (!order) return res.status(404).json({ ok: false, error: 'Orden no encontrada' });
    res.json({ ok: true, data: order });
  } catch (err) { next(err); }
});

// Cambiar estado de la orden
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { status: nuevoEstado } = req.body;
    const order = await WorkOrder.findByPk(req.params.id);
    if (!order) return res.status(404).json({ ok: false, error: 'Orden no encontrada' });

    const permitidos = WorkOrder.TRANSICIONES[order.status];
    if (!permitidos.includes(nuevoEstado)) {
      return res.status(400).json({
        ok: false,
        error: `No se puede pasar de '${order.status}' a '${nuevoEstado}'. Estados válidos: [${permitidos.join(', ')}]`,
      });
    }

    await order.update({ status: nuevoEstado });
    res.json({ ok: true, data: order });
  } catch (err) { next(err); }
});

// Agregar ítem a la orden
router.post('/:id/items', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const order = await WorkOrder.findByPk(req.params.id, { transaction: t });
    if (!order) { await t.rollback(); return res.status(404).json({ ok: false, error: 'Orden no encontrada' }); }

    if (['ENTREGADA', 'CANCELADA'].includes(order.status)) {
      await t.rollback();
      return res.status(400).json({ ok: false, error: 'No se pueden agregar ítems a una orden cerrada' });
    }

    const { type, description, count, unitValue } = req.body;
    if (!type || !description || !count || unitValue === undefined)
      { await t.rollback(); return res.status(400).json({ ok: false, error: 'Todos los campos del ítem son obligatorios' }); }

    const item = await OrderItem.create({ work_order_id: order.id, type, description, count, unitValue }, { transaction: t });

    // Recalcular total
    const items = await OrderItem.findAll({ where: { work_order_id: order.id }, transaction: t });
    const total = items.reduce((sum, i) => sum + i.count * parseFloat(i.unitValue), 0);
    await order.update({ total }, { transaction: t });

    await t.commit();
    res.status(201).json({ ok: true, data: item });
  } catch (err) { await t.rollback(); next(err); }
});

// Eliminar ítem
router.delete('/items/:itemId', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const item = await OrderItem.findByPk(req.params.itemId, { transaction: t });
    if (!item) { await t.rollback(); return res.status(404).json({ ok: false, error: 'Ítem no encontrado' }); }

    const orderId = item.work_order_id;
    await item.destroy({ transaction: t });

    // Recalcular total
    const items = await OrderItem.findAll({ where: { work_order_id: orderId }, transaction: t });
    const total = items.reduce((sum, i) => sum + i.count * parseFloat(i.unitValue), 0);
    await WorkOrder.update({ total }, { where: { id: orderId }, transaction: t });

    await t.commit();
    res.json({ ok: true, message: 'Ítem eliminado' });
  } catch (err) { await t.rollback(); next(err); }
});

module.exports = router;