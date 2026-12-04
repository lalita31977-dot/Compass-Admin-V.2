import React, { useState } from 'react';
import { Icon } from './Icon';
import { Toggle } from './inputs';
import { cx, move, uid } from '../lib/utils';
import { useStore } from '../store/store';

/* ================= repeater ================= */
function Repeater({ items, onChange, render, newItem, addLabel = 'เพิ่มรายการ', title, max, min = 0, locked, numbered, showToggleKey, collapsible = true, emptyText }) {
  const { confirm } = useStore();
  const [drag, setDrag] = useState(null); const [over, setOver] = useState(null);
  const [collapsed, setCollapsed] = useState({});
  const up = (i, patch) => onChange(items.map((x, j) => (j === i ? (typeof patch === 'function' ? patch(x) : { ...x, ...patch }) : x)));
  const del = async (i) => {
    if (await confirm({ title: 'ลบรายการนี้?', message: `“${(title && title(items[i], i)) || 'รายการ'}” จะถูกลบออก เมื่อกดบันทึก`, okLabel: 'ลบ', danger: true }))
      onChange(items.filter((_, j) => j !== i));
  };
  return (
    <div className="rep">
      {items.length === 0 && <div className="empty" style={{ padding: 20, border: '1px dashed var(--line)', borderRadius: 10 }}>{emptyText || 'ยังไม่มีรายการ'}</div>}
      {items.map((it, i) => {
        const key = it.id || i; const isC = collapsible && collapsed[key];
        const hidden = showToggleKey && it[showToggleKey] === false;
        return (
          <div key={key} className={cx('rep-item', drag === i && 'dragging', over === i && drag !== i && 'drag-over', isC && 'collapsed')}
            onDragOver={(e) => { if (drag !== null) { e.preventDefault(); setOver(i); } }}
            onDrop={(e) => { e.preventDefault(); if (drag !== null && drag !== i) onChange(move(items, drag, i)); setDrag(null); setOver(null); }}>
            <div className="rep-head">
              {!locked ? (
                <span className="grip" draggable onDragStart={(e) => { setDrag(i); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(i)); } catch (x) {} }} onDragEnd={() => { setDrag(null); setOver(null); }} title="ลากเพื่อเรียงลำดับ" aria-hidden="true"><Icon name="grip" size={16} /></span>
              ) : <span className="grip" style={{ cursor: 'default' }} title="ลำดับล็อกไว้"><Icon name="lock" size={14} /></span>}
              {numbered && <span className="rep-num">{i + 1}</span>}
              <div className="ttl" onClick={() => collapsible && setCollapsed((c) => ({ ...c, [key]: !c[key] }))} style={hidden ? { opacity: .55 } : null}>
                {(title && title(it, i)) || `รายการที่ ${i + 1}`}{hidden && <small>(ซ่อนอยู่)</small>}
              </div>
              {showToggleKey && <Toggle checked={it[showToggleKey] !== false} onChange={(v) => up(i, { [showToggleKey]: v })} label={<span className="small muted">แสดง</span>} />}
              {!locked && <>
                <button className="btn icon sm ghost" aria-label="เลื่อนขึ้น" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}><Icon name="up" size={15} /></button>
                <button className="btn icon sm ghost" aria-label="เลื่อนลง" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))}><Icon name="down" size={15} /></button>
                <button className="btn icon sm ghost" aria-label="ลบ" disabled={items.length <= min} onClick={() => del(i)} style={{ color: 'var(--danger)' }}><Icon name="trash" size={15} /></button>
              </>}
              {collapsible && <button className="btn icon sm ghost" aria-label={isC ? 'ขยาย' : 'ย่อ'} onClick={() => setCollapsed((c) => ({ ...c, [key]: !c[key] }))}><Icon name={isC ? 'chevD' : 'chevU'} size={15} /></button>}
            </div>
            {!isC && <div className="rep-body">{render(it, (p) => up(i, p), i)}</div>}
          </div>
        );
      })}
      {!locked && (!max || items.length < max) && (
        <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => onChange([...items, { id: uid(), ...newItem() }])}><Icon name="plus" size={16} />{addLabel}</button>
      )}
      {!locked && max && <div className="help">{items.length}/{max} รายการ</div>}
    </div>
  );
}

function StrList({ items, onChange, placeholder = 'กรอกข้อความ', addLabel = 'เพิ่มข้อความ', max }) {
  return (
    <div className="strlist">
      {items.map((it, i) => (
        <div className="li" key={it.id}>
          <Icon name="check" size={16} style={{ color: 'var(--success)', flex: 'none' }} />
          <input className="input" value={it.text} placeholder={placeholder} onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))} />
          <button className="btn icon sm ghost" aria-label="เลื่อนขึ้น" disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}><Icon name="up" size={15} /></button>
          <button className="btn icon sm ghost" aria-label="เลื่อนลง" disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))}><Icon name="down" size={15} /></button>
          <button className="btn icon sm ghost" aria-label="ลบ" onClick={() => onChange(items.filter((_, j) => j !== i))} style={{ color: 'var(--danger)' }}><Icon name="trash" size={15} /></button>
        </div>
      ))}
      {(!max || items.length < max) && <button className="link-btn" style={{ alignSelf: 'flex-start' }} onClick={() => onChange([...items, { id: uid(), text: '' }])}><Icon name="plus" size={15} />{addLabel}</button>}
    </div>
  );
}

export { Repeater, StrList };
