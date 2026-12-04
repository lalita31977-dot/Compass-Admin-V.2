import React, { useEffect, Fragment } from 'react';
import { Icon } from './Icon';
import { cx, fmtDateTime, statusOf } from '../lib/utils';
import { useStore } from '../store/store';

/* ================= layout bits ================= */
function PageHeader({ title, desc, crumbs = [], actions, onCrumb }) {
  return (
    <div>
      {crumbs.length > 0 && (
        <div className="crumbs">
          {crumbs.map((c, i) => (
            <Fragment key={i}>
              {i > 0 && <Icon name="chevR" size={12} />}
              {c.onClick ? <button onClick={c.onClick}>{c.label}</button> : <span>{c.label}</span>}
            </Fragment>
          ))}
        </div>
      )}
      <div className="ph">
        <div><h1>{title}</h1>{desc && <p>{desc}</p>}</div>
        {actions && <div className="act">{actions}</div>}
      </div>
    </div>
  );
}

function SaveBar({ dirty, onSave, onDiscard, saveLabel = 'บันทึก', extra, canSave = true }) {
  const { db } = useStore();
  const last = db.history && db.history[0];
  return (
    <div className="savebar">
      <div className={cx('st', dirty && 'dirty')}>
        {dirty ? <><Icon name="info" size={16} />มีการแก้ไขที่ยังไม่บันทึก</> : <><Icon name="check" size={16} />{last ? `บันทึกล่าสุด ${fmtDateTime(last.at)} โดย ${last.who}` : 'ยังไม่มีการแก้ไข'}</>}
      </div>
      {extra}
      <button className="btn" onClick={onDiscard} disabled={!dirty}>ยกเลิกการแก้ไข</button>
      <button className="btn primary" onClick={onSave} disabled={!dirty || !canSave}>{saveLabel}</button>
    </div>
  );
}

function Card({ title, desc, actions, children, pad = false, style }) {
  return (
    <section className="card" style={style}>
      {(title || actions) && (
        <div className="card-head">
          <div><h3>{title}</h3>{desc && <div className="small muted" style={{ marginTop: 2 }}>{desc}</div>}</div>
          <div className="sp" />{actions}
        </div>
      )}
      {pad ? <div className="card-pad">{children}</div> : children}
    </section>
  );
}

function FRow({ label, hint, required, children, right }) {
  return (
    <div className="frow">
      <div className="fl"><b>{label}{required && <span className="req">*</span>}</b>{hint && <small>{hint}</small>}{right}</div>
      <div className="fc">{children}</div>
    </div>
  );
}
function Field({ label, required, help, children, style }) {
  return (
    <div className="field" style={style}>
      {label && <label>{label}{required && <span className="req"> *</span>}</label>}
      {children}
      {help && <div className="help">{help}</div>}
    </div>
  );
}

function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map((t) => (
        <button key={t.key} role="tab" aria-selected={value === t.key} className={cx(value === t.key && 'on')} onClick={() => onChange(t.key)}>
          {t.label}{t.count ? <span className="nav-count">{t.count}</span> : null}
        </button>
      ))}
    </div>
  );
}

function Modal({ title, children, footer, onClose, size, drawer }) {
  useEffect(() => { const h = (e) => e.key === 'Escape' && onClose && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [onClose]);
  return (
    <div className={cx('ov', drawer && 'drawer-ov')} onMouseDown={(e) => e.target === e.currentTarget && onClose && onClose()}>
      <div className={drawer ? 'drawer' : cx('modal', size)} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-h"><h3>{title}</h3>{onClose && <button className="btn icon sm ghost" onClick={onClose} aria-label="ปิด"><Icon name="x" /></button>}</div>
        <div className="modal-b">{children}</div>
        {footer && <div className="modal-f">{footer}</div>}
      </div>
    </div>
  );
}

function Callout({ kind = 'info', icon, children }) {
  return <div className={cx('callout', kind)}><Icon name={icon || (kind === 'lock' ? 'lock' : kind === 'warn' ? 'info' : 'info')} size={16} /><div>{children}</div></div>;
}

function StatusBadge({ status, item }) {
  const s = item ? statusOf(item) : status;
  const map = {
    published: ['ok', 'เผยแพร่'], active: ['ok', 'เปิดใช้งาน'], draft: ['off', 'ร่าง'], inactive: ['off', 'ปิดใช้งาน'],
    scheduled: ['warn', 'ตั้งเวลาเผยแพร่'], hidden: ['off', 'ซ่อน'], new: ['brand', 'ใหม่'], contacting: ['info', 'กำลังติดต่อ'], closed: ['off', 'ปิดเรื่องแล้ว'],
  };
  const [k, l] = map[s] || ['off', s];
  return <span className={cx('badge', k)}><span className="dot" />{l}</span>;
}

export { Callout, Card, FRow, Field, Modal, PageHeader, SaveBar, StatusBadge, Tabs };
