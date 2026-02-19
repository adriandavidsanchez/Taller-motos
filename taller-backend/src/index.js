require('dotenv').config();
const express     = require('express');
const cors        = require('cors');
const sequelize   = require('./config/database');
const errorHandler = require('./middlewares/errorHandler');

require('./models/index'); // registra todos los modelos y relaciones

const app  = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Rutas
app.use('/api/clients',     require('./routes/clients'));
app.use('/api/bikes',       require('./routes/bikes'));
app.use('/api/work-orders', require('./routes/workOrders'));

// Ruta de prueba
app.get('/', (req, res) => res.json({ ok: true, message: 'API Taller de Motos' }));

// Manejador de errores (siempre al final)
app.use(errorHandler);

// Conectar a MySQL
sequelize.authenticate()
  .then(() => {
    console.log(' Conectado a MySQL');
    app.listen(PORT, () => console.log(` Servidor en http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error(' Error de conexión:', err.message);
    process.exit(1);
  });