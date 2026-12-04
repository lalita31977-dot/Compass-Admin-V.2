import React from 'react';
import { Seg } from './inputs';
import { Field } from './layout';

/* ================= publish ================= */
function PublishBox({ status, publishAt, onChange, labels }) {
  const L = labels || { draft: 'ร่าง', published: 'เผยแพร่ทันที', scheduled: 'ตั้งเวลา' };
  return (
    <div className="stack" style={{ gap: 10 }}>
      <Seg value={status} onChange={(v) => onChange({ status: v })} options={[['draft', L.draft], ['published', L.published], ['scheduled', L.scheduled]]} />
      {status === 'scheduled' && <Field label="วันและเวลาเผยแพร่" required><input className="input" type="datetime-local" value={publishAt || ''} onChange={(e) => onChange({ publishAt: e.target.value })} /></Field>}
      {status === 'published' && <Field label="วันที่แสดงบนหน้าเว็บ" help="ใช้แสดงเป็นวันที่ของเนื้อหา"><input className="input" type="datetime-local" value={publishAt || ''} onChange={(e) => onChange({ publishAt: e.target.value })} /></Field>}
      {status === 'draft' && <div className="help">ร่างจะยังไม่แสดงบนหน้าเว็บ</div>}
    </div>
  );
}

export { PublishBox };
