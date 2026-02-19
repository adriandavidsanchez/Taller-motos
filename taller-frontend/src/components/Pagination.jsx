function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  return (
    <div className="pagination">
      <button
        className="page-btn"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
      >
        &lsaquo;
      </button>

      {Array.from({ length: pages }, (_, i) => i + 1).map(num => (
        <button
          key={num}
          className={`page-btn ${num === page ? 'page-active' : ''}`}
          onClick={() => onPageChange(num)}
        >
          {num}
        </button>
      ))}

      <button
        className="page-btn"
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
      >
        &rsaquo;
      </button>
    </div>
  );
}

export default Pagination;