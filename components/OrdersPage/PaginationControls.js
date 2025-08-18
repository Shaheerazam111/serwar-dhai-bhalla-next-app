import React from "react";

export default function PaginationControls({ page, totalPages, onPrev, onNext }) {
  return (
    <nav className="d-flex justify-content-center align-items-center gap-3">
      <button className="btn btn-outline-primary" disabled={page <= 1} onClick={onPrev}>Prev</button>
      <span>Page {page} of {totalPages}</span>
      <button className="btn btn-outline-primary" disabled={page >= totalPages} onClick={onNext}>Next</button>
    </nav>
  );
}
