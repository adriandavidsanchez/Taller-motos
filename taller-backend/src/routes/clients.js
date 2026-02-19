const express  = require('express');
const router   = express.Router();
const { Client } = require('../models');
const { Op }     = require('sequelize');

// Crear cliente
router.post('/', async (req, res, next) => {
  try {
    const { name, phone, email } = req.body;
    if (!name || !phone) return res.status(400).json({ ok: false, error: 'name y phone son obligatorios' });
    const client = await Client.create({ name, phone, email });
    res.status(201).json({ ok: true, data: client });
  } catch (err) { next(err); }
});

// Listar clientes con búsqueda opcional
router.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    const where = search
      ? { [Op.or]: [{ name: { [Op.like]: `%${search}%` } }, { phone: { [Op.like]: `%${search}%` } }] }
      : {};
    const clients = await Client.findAll({ where });
    res.json({ ok: true, data: clients });
  } catch (err) { next(err); }
});

// Obtener un cliente por id
router.get('/:id', async (req, res, next) => {
  try {
    const client = await Client.findByPk(req.params.id, { include: [{ association: 'bikes' }] });
    if (!client) return res.status(404).json({ ok: false, error: 'Cliente no encontrado' });
    res.json({ ok: true, data: client });
  } catch (err) { next(err); }
});

module.exports = router;