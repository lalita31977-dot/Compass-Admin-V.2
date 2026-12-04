import React, { useState } from 'react';
import { Icon } from './Icon';
import { Modal } from './layout';
import { fmtDateTime } from '../lib/utils';
import { useStore } from '../store/store';

/* ================= history ================= */
function HistoryButton({ filter }) {
  const { db } = useStore(); const [open, setOpen] = useState(false);
  const list = (db.history || []).filter((h) => !filter || h.where.startsWith(filter));
  return (
    <>
      <button className="btn" onClick={() => setOpen(true)}><Icon name="history" size={16} />ประวัติการแก้ไข</button>
      {open && (
        <Modal drawer title="ประวัติการแก้ไข" onClose={() => setOpen(false)}>
          {list.length === 0 && <div className="empty"><b>ยังไม่มีประวัติ</b>เมื่อบันทึกการแก้ไข ระบบจะเก็บไว้ที่นี่</div>}
          {list.map((h) => (
            <div key={h.id} className="hist-item">
              <div className="avatar">{h.who[0]}</div>
              <div><b>{h.who}</b> {h.action}<div className="small muted">{h.where} · {fmtDateTime(h.at)}</div></div>
            </div>
          ))}
        </Modal>
      )}
    </>
  );
}

export { HistoryButton };
