const express  = require('express');
const router   = express.Router();
const { Bike, Client } = require('../models');
const { Op }           = require('sequelize');

// Crear moto
router.post('/', async (req, res, next) => {
  try {
    const { placa, brand, model, cylinder, clientId } = req.body;
    if (!placa || !brand || !model || !clientId)
      return res.status(400).json({ ok: false, error: 'placa, brand, model y clientId son obligatorios' });

    const client = await Client.findByPk(clientId);
    if (!client) return res.status(404).json({ ok: false, error: 'Cliente no encontrado' });

    const bike = await Bike.create({ placa, brand, model, cylinder, clientId });
    res.status(201).json({ ok: true, data: bike });
  } catch (err) { next(err); }
});

// Listar motos con búsqueda por placa
router.get('/', async (req, res, next) => {
  try {
    const { plate } = req.query;
    const where = plate ? { placa: { [Op.like]: `%${plate}%` } } : {};
    const bikes = await Bike.findAll({ where, include: [{ association: 'client' }] });
    res.json({ ok: true, data: bikes });
  } catch (err) { next(err); }
});

// Obtener moto por id
router.get('/:id', async (req, res, next) => {
  try {
    const bike = await Bike.findByPk(req.params.id, { include: [{ association: 'client' }] });
    if (!bike) return res.status(404).json({ ok: false, error: 'Moto no encontrada' });
    res.json({ ok: true, data: bike });
  } catch (err) { next(err); }
});

module.exports = router;