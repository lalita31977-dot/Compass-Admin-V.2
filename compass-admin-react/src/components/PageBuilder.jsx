import React from 'react';
import { Icon } from './Icon';
import { cx } from '../lib/utils';

/* ================= page builder shell ================= */
function PageBuilder({ sections, active, onSelect, getShow, setShow, children }) {
  return (
    <div className="pb">
      <aside className="pmap" aria-label="แผนผังหน้า">
        <div className="pmap-frame">
          <div className="small muted" style={{ marginBottom: 8, fontWeight: 600 }}>แผนผังหน้า (เรียงตามหน้าเว็บ)</div>
          <div className="pm-top" title="Header" />
          {sections.map((s) => {
            const show = getShow ? getShow(s.key) : true;
            return (
              <div key={s.key} className={cx('pm-item', active === s.key && 'on', show === false && 'hidden-sec')} onClick={() => onSelect(s.key)} role="button" tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(s.key))} aria-current={active === s.key}>
                <span className="pm-l">{s.label}{s.kind && <span className="pm-k">{{ shared: 'ใช้ร่วมกัน', auto: 'ดึงข้อมูลอัตโนมัติ', locked: 'จำนวนล็อกตามกราฟิก', meta: 'ไม่แสดงบนหน้า' }[s.kind]}</span>}{s.isNew && <span className="pm-new">ใหม่</span>}</span>
                {s.kind === 'shared' && <Icon name="link" size={14} />}
                {s.kind === 'locked' && <Icon name="lock" size={14} />}
                {s.toggle !== false && getShow && (
                  <button className="pm-eye" onClick={(e) => { e.stopPropagation(); setShow(s.key, !show); }} aria-label={show ? 'ซ่อนส่วนนี้' : 'แสดงส่วนนี้'} title={show ? 'ซ่อนส่วนนี้' : 'แสดงส่วนนี้'}>
                    <Icon name={show ? 'eye' : 'eyeOff'} size={16} />
                  </button>
                )}
              </div>
            );
          })}
          <div className="pm-foot" title="Footer" />
          <div className="legend">
            <span><Icon name="eye" size={13} />แสดง/ซ่อน</span><span><Icon name="link" size={13} />ใช้ร่วมกันหลายหน้า</span><span><Icon name="lock" size={13} />ล็อกจำนวน</span><span><span className="pm-new" style={{ margin: 0 }}>ใหม่</span>เพิ่มจากดีไซน์ล่าสุด</span>
          </div>
        </div>
      </aside>
      <div className="stack" style={{ minWidth: 0 }}>{children}</div>
    </div>
  );
}


function SectionTitle({ title, desc, right }) {
  return <div className="row" style={{ alignItems: 'flex-end' }}><div style={{ flex: 1 }}><h2 className="sec">{title}</h2>{desc && <p className="sec-desc" style={{ margin: 0 }}>{desc}</p>}</div>{right}</div>;
}

export { PageBuilder, SectionTitle };
