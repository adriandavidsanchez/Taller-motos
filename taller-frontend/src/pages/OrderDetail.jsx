import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

// Que estados puedo ir desde cada uno
const TRANSICIONES = {
  RECIBIDA:    ['DIAGNOSTICO', 'CANCELADA'],
  DIAGNOSTICO: ['RECIBIDA',  'EN_PROCESO',  'CANCELADA'],
  EN_PROCESO:  ['DIAGNOSTICO', 'LISTA',     'CANCELADA'],
  LISTA:       ['EN_PROCESO', 'ENTREGADA',  'CANCELADA'],
  ENTREGADA:   [],
  CANCELADA:   [],
};

function OrderDetail() {
  const { id }    = useParams();
  const navigate  = useNavigate();

  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  // Formulario nuevo item
  const [itemType,  setItemType]  = useState('MANO_OBRA');
  const [itemDesc,  setItemDesc]  = useState('');
  const [itemCount, setItemCount] = useState(1);
  const [itemValue, setItemValue] = useState('');
  const [itemError, setItemError] = useState('');

  useEffect(() => {
    fetchOrder();
  }, [id]);

  async function fetchOrder() {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/work-orders/${id}`);
      setOrder(res.data.data);
    } catch (err) {
      setError('No se pudo cargar la orden');
    } finally {
      setLoading(false);
    }
  }

  async function changeStatus(nuevoEstado) {
    try {
      await api.patch(`/work-orders/${id}/status`, { status: nuevoEstado });
      fetchOrder(); // recargamos para ver el cambio
    } catch (err) {
      alert(err.response?.data?.error || 'Error al cambiar estado');
    }
  }

  async function addItem() {
    setItemError('');
    if (!itemDesc || !itemValue) return setItemError('Todos los campos son obligatorios');
    if (itemCount < 1)           return setItemError('La cantidad debe ser mayor a 0');
    if (itemValue < 0)           return setItemError('El valor no puede ser negativo');

    try {
      await api.post(`/work-orders/${id}/items`, {
        type:      itemType,
        description: itemDesc,
        count:     Number(itemCount),
        unitValue: Number(itemValue),
      });
      // Limpiamos el formulario y recargamos
      setItemDesc(''); setItemCount(1); setItemValue('');
      fetchOrder();
    } catch (err) {
      setItemError(err.response?.data?.error || 'Error al agregar item');
    }
  }

  async function deleteItem(itemId) {
    if (!confirm('Eliminar este item?')) return;
    try {
      await api.delete(`/work-orders/items/${itemId}`);
      fetchOrder();
    } catch (err) {
      alert('Error al eliminar el item');
    }
  }

  function formatMoney(value) {
    return '$ ' + Number(value).toLocaleString('es-CO');
  }

  if (loading) return <div className="page-container"><p className="loading-text">Cargando...</p></div>;
  if (error)   return <div className="page-container"><p className="error-text">{error}</p></div>;
  if (!order)  return null;

  const transicionesDisponibles = TRANSICIONES[order.status] || [];

  return (
    <div className="page-container">

      {/* Encabezado */}
      <div className="detail-header">
        <button className="btn-back" onClick={() => navigate('/')}>&#8592; Volver</button>
        <div>
          <h1 className="page-title">Orden #{order.id}</h1>
          <StatusBadge status={order.status} />
        </div>
      </div>

      {/* Info cliente y moto */}
      <div className="cards-row">
        <div className="info-card">
          <h3 className="card-title">Cliente</h3>
          <p><strong>Nombre:</strong> {order.bike?.client?.name}</p>
          <p><strong>Telefono:</strong> {order.bike?.client?.phone}</p>
          <p><strong>Email:</strong> {order.bike?.client?.email || 'No registrado'}</p>
        </div>
        <div className="info-card">
          <h3 className="card-title">Moto</h3>
          <p><strong>Placa:</strong> {order.bike?.placa}</p>
          <p><strong>Marca:</strong> {order.bike?.brand}</p>
          <p><strong>Modelo:</strong> {order.bike?.model}</p>
        </div>
        <div className="info-card">
          <h3 className="card-title">Orden</h3>
          <p><strong>Fecha entrada:</strong> {order.entryDate}</p>
          <p><strong>Falla:</strong> {order.faultDescription}</p>
          <p><strong>Total:</strong> {formatMoney(order.total)}</p>
        </div>
      </div>

      {/* Cambio de estado */}
      {transicionesDisponibles.length > 0 && (
        <div className="form-card">
          <h3 className="section-title">Cambiar estado</h3>
          <div className="btn-group">
            {transicionesDisponibles.map(estado => (
              <button
                key={estado}
                className={estado === 'CANCELADA' ? 'btn-danger' : 'btn-primary'}
                onClick={() => changeStatus(estado)}
              >
                Pasar a {estado}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Items de la orden */}
      <div className="form-card">
        <h3 className="section-title">Items de la orden</h3>

        <table className="data-table">
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Descripcion</th>
              <th>Cantidad</th>
              <th>Valor unitario</th>
              <th style={{ textAlign: 'right' }}>Subtotal</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {order.items?.length === 0 && (
              <tr><td colSpan={6} className="empty-row">Sin items registrados</td></tr>
            )}
            {order.items?.map(item => (
              <tr key={item.id}>
                <td><span className="type-tag">{item.type}</span></td>
                <td>{item.description}</td>
                <td>{item.count}</td>
                <td>{formatMoney(item.unitValue)}</td>
                <td style={{ textAlign: 'right' }}>{formatMoney(item.count * item.unitValue)}</td>
                <td>
                  {!['ENTREGADA','CANCELADA'].includes(order.status) && (
                    <button className="btn-delete" onClick={() => deleteItem(item.id)}>Eliminar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Total */}
        <div className="total-row">
          <strong>Total: {formatMoney(order.total)}</strong>
        </div>

        {/* Agregar item */}
        {!['ENTREGADA','CANCELADA'].includes(order.status) && (
          <div className="add-item-form">
            <h4 className="section-title">Agregar item</h4>
            <div className="form-grid">
              <select className="form-input" value={itemType} onChange={e => setItemType(e.target.value)}>
                <option value="MANO_OBRA">Mano de obra</option>
                <option value="REPUESTO">Repuesto</option>
              </select>
              <input className="form-input" placeholder="Descripcion *"     value={itemDesc}  onChange={e => setItemDesc(e.target.value)} />
              <input className="form-input" placeholder="Cantidad *"        value={itemCount} onChange={e => setItemCount(e.target.value)} type="number" min="1" />
              <input className="form-input" placeholder="Valor unitario *"  value={itemValue} onChange={e => setItemValue(e.target.value)} type="number" min="0" />
            </div>
            {itemError && <p className="error-text">{itemError}</p>}
            <button className="btn-primary" onClick={addItem}>Agregar item</button>
          </div>
        )}
      </div>

    </div>
  );
}

export default OrderDetail;