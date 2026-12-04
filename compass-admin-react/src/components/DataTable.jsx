import React, { useState, useEffect } from 'react';
import { Icon } from './Icon';

/* ================= table ================= */
function DataTable({ columns, rows, onRowClick, empty, pageSize: ps = 20 }) {
  const [page, setPage] = useState(1); const [size, setSize] = useState(ps);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  useEffect(() => { if (page > pages) setPage(1); }, [rows.length, size]);
  const view = rows.slice((page - 1) * size, page * size);
  return (
    <>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead><tr>{columns.map((c) => <th key={c.key} className={c.num ? 'num' : ''} style={{ width: c.w }}>{c.label}</th>)}</tr></thead>
          <tbody>
            {view.map((r, i) => (
              <tr key={r.id || i} className={onRowClick ? 'click' : ''} onClick={() => onRowClick && onRowClick(r)}>
                {columns.map((c) => <td key={c.key} className={c.num ? 'num' : ''}>{c.render ? c.render(r) : r[c.key]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="empty">{empty || <><b>ไม่พบรายการ</b>ลองเปลี่ยนคำค้นหาหรือตัวกรอง</>}</div>}
      </div>
      {rows.length > 0 && (
        <div className="pager">
          <span>แสดง</span>
          <select className="select" style={{ width: 76, minHeight: 32, padding: '4px 8px' }} value={size} onChange={(e) => setSize(Number(e.target.value))}>{[10, 20, 50].map((n) => <option key={n}>{n}</option>)}</select>
          <span>รายการต่อหน้า · ทั้งหมด {rows.length} รายการ</span>
          <span className="sp" />
          <button className="btn icon sm" aria-label="หน้าก่อน" disabled={page === 1} onClick={() => setPage(page - 1)}><Icon name="chevL" size={15} /></button>
          <span className="mono">{page} / {pages}</span>
          <button className="btn icon sm" aria-label="หน้าถัดไป" disabled={page === pages} onClick={() => setPage(page + 1)}><Icon name="chevR" size={15} /></button>
        </div>
      )}
    </>
  );
}
function RowActions({ onEdit, onDelete, extra }) {
  return (
    <div className="row" style={{ gap: 4, flexWrap: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
      {extra}
      {onEdit && <button className="btn icon sm ghost" aria-label="แก้ไข" title="แก้ไข" onClick={onEdit}><Icon name="edit" size={16} /></button>}
      {onDelete && <button className="btn icon sm ghost" aria-label="ลบ" title="ลบ" onClick={onDelete} style={{ color: 'var(--danger)' }}><Icon name="trash" size={16} /></button>}
    </div>
  );
}

export { DataTable, RowActions };
