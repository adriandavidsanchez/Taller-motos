import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

function CreateOrder() {
  const navigate = useNavigate();

  // Paso 1: buscar moto por placa
  const [plate,    setPlate]    = useState('');
  const [bike,     setBike]     = useState(null);
  const [bikeError, setBikeError] = useState('');

  // Formulario de nueva moto/cliente (si no existe)
  const [showNewForm, setShowNewForm] = useState(false);
  const [clientName,  setClientName]  = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [brand,       setBrand]       = useState('');
  const [model,       setModel]       = useState('');
  const [cylinder,    setCylinder]    = useState('');

  // Descripcion de la falla
  const [faultDescription, setFaultDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  // Buscar moto por placa
  async function searchBike() {
    setBikeError('');
    setBike(null);
    setShowNewForm(false);
    try {
      const res = await api.get('/bikes', { params: { plate } });
      if (res.data.data.length > 0) {
        setBike(res.data.data[0]);
      } else {
        setBikeError('Moto no encontrada. Puedes registrarla abajo.');
        setShowNewForm(true);
      }
    } catch (err) {
      setBikeError('Error al buscar la moto');
    }
  }

  // Crear cliente + moto nuevos
  async function createClientAndBike() {
    setLoading(true);
    setError('');
    try {
      // 1. Crear cliente
      const clientRes = await api.post('/clients', {
        name: clientName,
        phone: clientPhone,
        email: clientEmail || undefined,
      });
      const newClientId = clientRes.data.data.id;

      // 2. Crear moto
      const bikeRes = await api.post('/bikes', {
        placa: plate,
        brand,
        model,
        cylinder: cylinder || undefined,
        clientId: newClientId,
      });
      setBike(bikeRes.data.data);
      setShowNewForm(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al registrar cliente y moto');
    } finally {
      setLoading(false);
    }
  }

  // Crear la orden de trabajo
  async function createOrder() {
    if (!bike)             return setError('Debes seleccionar una moto');
    if (!faultDescription) return setError('La descripcion de la falla es obligatoria');

    setLoading(true);
    setError('');
    try {
      const res = await api.post('/work-orders', {
        motoId: bike.id,
        faultDescription,
      });
      navigate(`/orders/${res.data.data.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al crear la orden');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title-icon">&#43;</div>
        <div>
          <h1 className="page-title">Nueva Orden de Trabajo</h1>
          <p className="page-subtitle">Registra una nueva orden de reparacion</p>
        </div>
      </div>

      <div className="form-card">

        {/* Paso 1: Buscar moto */}
        <div className="form-section">
          <h2 className="section-title">Paso 1 — Buscar moto por placa</h2>
          <div className="input-row">
            <input
              className="form-input"
              type="text"
              placeholder="Ej: ABC123"
              value={plate}
              onChange={e => setPlate(e.target.value.toUpperCase())}
            />
            <button className="btn-primary" onClick={searchBike}>Buscar</button>
          </div>

          {bikeError && <p className="error-text">{bikeError}</p>}

          {/* Moto encontrada */}
          {bike && (
            <div className="info-box">
              <p><strong>Placa:</strong> {bike.placa}</p>
              <p><strong>Marca:</strong> {bike.brand}</p>
              <p><strong>Modelo:</strong> {bike.model}</p>
              <p><strong>Cliente:</strong> {bike.client?.name || 'Sin cliente'}</p>
            </div>
          )}
        </div>

        {/* Formulario de registro rapido */}
        {showNewForm && (
          <div className="form-section">
            <h2 className="section-title">Registrar cliente y moto nueva</h2>

            <div className="form-grid">
              <input className="form-input" placeholder="Nombre del cliente *" value={clientName}  onChange={e => setClientName(e.target.value)} />
              <input className="form-input" placeholder="Telefono *"           value={clientPhone} onChange={e => setClientPhone(e.target.value)} />
              <input className="form-input" placeholder="Email (opcional)"     value={clientEmail} onChange={e => setClientEmail(e.target.value)} />
              <input className="form-input" placeholder="Marca *"              value={brand}       onChange={e => setBrand(e.target.value)} />
              <input className="form-input" placeholder="Modelo *"             value={model}       onChange={e => setModel(e.target.value)} />
              <input className="form-input" placeholder="Cilindraje (opcional)" value={cylinder}  onChange={e => setCylinder(e.target.value)} type="number" />
            </div>

            <button className="btn-primary" onClick={createClientAndBike} disabled={loading}>
              {loading ? 'Registrando...' : 'Registrar cliente y moto'}
            </button>
          </div>
        )}

        {/* Paso 2: Descripcion de la falla */}
        {bike && (
          <div className="form-section">
            <h2 className="section-title">Paso 2 — Descripcion de la falla</h2>
            <textarea
              className="form-textarea"
              placeholder="Describe el problema reportado por el cliente..."
              value={faultDescription}
              onChange={e => setFaultDescription(e.target.value)}
              rows={4}
            />

            {error && <p className="error-text">{error}</p>}

            <div className="form-actions">
              <button className="btn-secondary" onClick={() => navigate('/')}>Cancelar</button>
              <button className="btn-primary"   onClick={createOrder} disabled={loading}>
                {loading ? 'Creando...' : 'Crear Orden'}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default CreateOrder;