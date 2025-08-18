import React from "react";

export default function DateFilter({ startDate, endDate, onStartChange, onEndChange, onFilter, onToday }) {
  return (
    <div className="mb-3 d-flex align-items-center gap-3 flex-wrap">
      <div className="form-group">
        <label htmlFor="startDate">Start Date:</label>
        <input id="startDate" type="date" className="form-control" value={startDate} onChange={onStartChange} />
      </div>
      <div className="form-group">
        <label htmlFor="endDate">End Date:</label>
        <input id="endDate" type="date" className="form-control" value={endDate} onChange={onEndChange} />
      </div>
      <button onClick={onFilter} className="btn btn-primary mt-4">Filter</button>
      <button onClick={onToday} className="btn btn-secondary mt-4">Today</button>
    </div>
  );
}
