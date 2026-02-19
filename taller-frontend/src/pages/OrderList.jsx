import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';

const ESTADOS = ['RECIBIDA', 'DIAGNOSTICO', 'EN_PROCESO', 'LISTA', 'ENTREGADA', 'CANCELADA'];

function OrderList() {
  const navigate = useNavigate();

  // Estado de los filtros
  const [plate,  setPlate]  = useState('');
  const [status, setStatus] = useState('');
  const [page,   setPage]   = useState(1);

  // Estado de los datos
  const [orders,     setOrders]     = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState('');

  // Cada vez que cambia un filtro o la pagina, volvemos a buscar
  useEffect(() => {
    fetchOrders();
  }, [plate, status, page]);

  async function fetchOrders() {
    setLoading(true);
    setError('');
    try {
      const params = { page, pageSize: 5 };
      if (plate)  params.plate  = plate;
      if (status) params.status = status;

      const res = await api.get('/work-orders', { params });
      setOrders(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError('No se pudieron cargar las ordenes');
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function formatMoney(value) {
    return '$ ' + Number(value).toLocaleString('es-CO');
  }

  return (
    <div className="page-container">
      {/* Encabezado */}
      <div className="page-header">
        <div className="page-title-icon">&#128203;</div>
        <div>
          <h1 className="page-title">Ordenes de Trabajo</h1>
          <p className="page-subtitle">Gestiona las ordenes de alistamiento y reparacion</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="filters-row">
        <div className="search-wrapper">
          <span className="search-icon">&#128269;</span>
          <input
            className="search-input"
            type="text"
            placeholder="Buscar por placa..."
            value={plate}
            onChange={e => { setPlate(e.target.value); setPage(1); }}
          />
        </div>

        <div className="select-wrapper">
          <select
            className="status-select"
            value={status}
            onChange={e => { setStatus(e.target.value); setPage(1); }}
          >
            <option value="">Todos los estados</option>
            {ESTADOS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Mensajes de carga / error */}
      {loading && <p className="loading-text">Cargando...</p>}
      {error   && <p className="error-text">{error}</p>}

      {/* Tabla */}
      {!loading && !error && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Placa</th>
                <th>Cliente</th>
                <th>Moto</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-row">No hay ordenes para mostrar</td>
                </tr>
              )}
              {orders.map(order => (
                <tr
                  key={order.id}
                  className="table-row"
                  onClick={() => navigate(`/orders/${order.id}`)}
                >
                  <td className="placa-link">{order.bike?.placa}</td>
                  <td>{order.bike?.client?.name}</td>
                  <td>{order.bike?.brand} {order.bike?.model}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td>{formatDate(order.entryDate)}</td>
                  <td style={{ textAlign: 'right' }}>{formatMoney(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer de la tabla */}
          <div className="table-footer">
            <span className="total-count">
              Mostrando {orders.length > 0 ? `1-${orders.length}` : '0'} de {pagination.total} ordenes
            </span>
            <Pagination
              page={page}
              pages={pagination.pages}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default OrderList;