//color segun el estado
const COLORES = {
  RECIBIDA:    'badge-blue',
  DIAGNOSTICO: 'badge-yellow',
  EN_PROCESO:  'badge-orange',
  LISTA:       'badge-green',
  ENTREGADA:   'badge-gray',
  CANCELADA:   'badge-red',
};

const ETIQUETAS = {
  RECIBIDA:    'Recibida',
  DIAGNOSTICO: 'Diagnostico',
  EN_PROCESO:  'En Proceso',
  LISTA:       'Lista',
  ENTREGADA:   'Entregada',
  CANCELADA:   'Cancelada',
};

function StatusBadge({ status }) {
  return (
    <span className={`badge ${COLORES[status] || 'badge-gray'}`}>
      {ETIQUETAS[status] || status}
    </span>
  );
}

export default StatusBadge;