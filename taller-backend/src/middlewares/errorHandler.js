const { ValidationError, UniqueConstraintError } = require('sequelize');

function errorHandler(err, req, res, next) {
  // Error de validación de Sequelize
  if (err instanceof ValidationError) {
    const messages = err.errors.map(e => e.message);
    return res.status(400).json({ ok: false, errors: messages });
  }
  // Valor duplicado (ej: placa repetida)
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ ok: false, error: 'Ya existe un registro con ese valor' });
  }
  // Error que nosotros lanzamos manualmente con statusCode
  if (err.statusCode) {
    return res.status(err.statusCode).json({ ok: false, error: err.message });
  }
  // Error genérico
  console.error(err);
  return res.status(500).json({ ok: false, error: 'Error interno del servidor' });
}

module.exports = errorHandler;