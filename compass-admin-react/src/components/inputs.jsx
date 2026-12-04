import React, { useState, useEffect, useRef } from 'react';
import { ICON_CHOICES, Icon } from './Icon';
import { PAGE_LINKS } from '../data/links';
import { cx } from '../lib/utils';
import { useStore } from '../store/store';

/* ================= inputs ================= */
function TextInput({ value, onChange, placeholder, maxLength, type = 'text', disabled, icon, ...rest }) {
  const el = <input className="input" type={type} value={value ?? ''} placeholder={placeholder} maxLength={maxLength} disabled={disabled}
    onChange={(e) => onChange(type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value)} {...rest} />;
  return (
    <div className="input-wrap" style={maxLength ? { marginBottom: 14 } : null}>
      {icon ? <div className="input-icon"><Icon name={icon} size={16} />{el}</div> : el}
      {maxLength && <span className="count">{(value || '').length}/{maxLength}</span>}
    </div>
  );
}
function TextArea({ value, onChange, placeholder, rows = 3, maxLength }) {
  return (
    <div className="input-wrap" style={maxLength ? { marginBottom: 14 } : null}>
      <textarea className="textarea" rows={rows} value={value ?? ''} placeholder={placeholder} maxLength={maxLength} onChange={(e) => onChange(e.target.value)} />
      {maxLength && <span className="count">{(value || '').length}/{maxLength}</span>}
    </div>
  );
}
function Select({ value, onChange, options, placeholder, style }) {
  return (
    <select className="select" value={value ?? ''} onChange={(e) => onChange(e.target.value)} style={style}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}
    </select>
  );
}
function Toggle({ checked, onChange, label, disabled }) {
  return (
    <label className="tgl" style={disabled ? { opacity: .5, pointerEvents: 'none' } : null}>
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="tr" />{label && <span className="tl">{label}</span>}
    </label>
  );
}
function Seg({ value, onChange, options }) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, l]) => <button key={v} role="radio" aria-checked={value === v} className={cx(value === v && 'on')} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  );
}
function Chips({ value = [], onChange, options, single }) {
  return (
    <div className="chips">
      {options.map((o) => {
        const on = single ? value === o : value.includes(o);
        return <button key={o} type="button" className={cx('chip', on && 'on')} aria-pressed={on}
          onClick={() => onChange(single ? o : on ? value.filter((x) => x !== o) : [...value, o])}>{o}</button>;
      })}
    </div>
  );
}
function TagInput({ value = [], onChange, placeholder }) {
  const [t, setT] = useState('');
  const add = () => { const v = t.trim(); if (v && !value.includes(v)) onChange([...value, v]); setT(''); };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="inline-input">
        <input className="input" value={t} placeholder={placeholder} onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button className="btn" onClick={add} disabled={!t.trim()}><Icon name="plus" size={16} />เพิ่ม</button>
      </div>
      {value.length > 0 && <div className="chips">{value.map((v) => <span key={v} className="tag">{v}<button aria-label={'ลบ ' + v} onClick={() => onChange(value.filter((x) => x !== v))}><Icon name="x" size={12} /></button></span>)}</div>}
    </div>
  );
}
function LinkPicker({ value, onChange }) {
  const known = PAGE_LINKS.find(([v]) => v === value);
  const [custom, setCustom] = useState(!known && !!value);
  return (
    <div className="inline-input" style={{ flexWrap: 'wrap' }}>
      <select className="select" style={{ flex: '1 1 180px' }} value={custom ? '__custom' : value || ''} onChange={(e) => { if (e.target.value === '__custom') { setCustom(true); onChange(''); } else { setCustom(false); onChange(e.target.value); } }}>
        <option value="">เลือกหน้าปลายทาง</option>
        {PAGE_LINKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        <option value="__custom">ลิงก์ภายนอก (กรอกเอง)</option>
      </select>
      {custom && <input className="input" style={{ flex: '1 1 200px' }} value={value || ''} placeholder="https://" onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}
function IconPicker({ value, onChange }) {
  return (
    <div className="chips">
      {ICON_CHOICES.map(([k, l]) => (
        <button key={k} type="button" title={l} aria-label={l} aria-pressed={value === k} className={cx('chip', value === k && 'on')} style={{ padding: 7, display: 'grid', placeItems: 'center' }} onClick={() => onChange(k)}>
          <Icon name={k} size={18} />
        </button>
      ))}
    </div>
  );
}
function ImageInput({ value, onChange, hint, ratio = '16/9', height, label = 'อัปโหลดรูปภาพ' }) {
  const ref = useRef(); const [over, setOver] = useState(false);
  const { toast } = useStore();
  const read = (f) => {
    if (!f) return;
    if (!/^image\//.test(f.type)) { toast('รองรับเฉพาะไฟล์รูปภาพ (JPG, PNG, WebP)', 'err'); return; }
    if (f.size > 5 * 1024 * 1024) { toast('ไฟล์ใหญ่เกิน 5 MB', 'err'); return; }
    const r = new FileReader(); r.onload = () => onChange(r.result); r.readAsDataURL(f);
  };
  return (
    <div>
      <div className={cx('img-in', value && 'has', over && 'over')} style={{ aspectRatio: height ? undefined : ratio, height }}
        onClick={() => !value && ref.current.click()} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); read(e.dataTransfer.files[0]); }} role={value ? undefined : 'button'} tabIndex={value ? -1 : 0}
        onKeyDown={(e) => { if (!value && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ref.current.click(); } }}>
        {value ? (
          <>
            <img src={value} alt="" />
            <div className="img-act">
              <button className="btn icon sm" aria-label="เปลี่ยนรูป" title="เปลี่ยนรูป" onClick={() => ref.current.click()}><Icon name="refresh" size={14} /></button>
              <button className="btn icon sm" aria-label="ลบรูป" title="ลบรูป" onClick={() => onChange(null)}><Icon name="trash" size={14} /></button>
            </div>
          </>
        ) : (<><Icon name="upload" size={22} /><b style={{ fontWeight: 600 }}>{label}</b><span className="small">ลากไฟล์มาวาง หรือคลิกเพื่อเลือก</span></>)}
        <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { read(e.target.files[0]); e.target.value = ''; }} />
      </div>
      {hint && <div className="img-meta" style={{ marginTop: 6 }}>{hint}</div>}
    </div>
  );
}
function Stars({ value, onChange }) {
  return <div className="stars" role="radiogroup" aria-label="คะแนน">{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={n + ' ดาว'} className={cx(n <= value && 'on')} onClick={() => onChange(n)}><Icon name="star" fill size={20} /></button>)}</div>;
}

function RichText({ value, onChange, placeholder = 'พิมพ์เนื้อหา…' }) {
  const ref = useRef();
  useEffect(() => { if (ref.current && ref.current.innerHTML !== (value || '')) ref.current.innerHTML = value || ''; }, [value]);
  const cmd = (c, v) => { ref.current.focus(); document.execCommand(c, false, v); onChange(ref.current.innerHTML); };
  return (
    <div className="rte">
      <div className="rte-bar">
        <button type="button" onClick={() => cmd('formatBlock', 'h3')} title="หัวข้อ">H</button>
        <button type="button" onClick={() => cmd('formatBlock', 'p')} title="ข้อความปกติ">¶</button>
        <button type="button" onClick={() => cmd('bold')} title="ตัวหนา"><b>B</b></button>
        <button type="button" onClick={() => cmd('italic')} title="ตัวเอียง"><i>I</i></button>
        <button type="button" onClick={() => cmd('insertUnorderedList')} title="รายการ">•</button>
        <button type="button" onClick={() => cmd('insertOrderedList')} title="รายการตัวเลข">1.</button>
        <button type="button" onClick={() => { const u = prompt('ใส่ลิงก์ (เช่น https://...)'); if (u) cmd('createLink', u); }} title="แทรกลิงก์"><Icon name="link" size={15} /></button>
        <button type="button" onClick={() => cmd('removeFormat')} title="ล้างรูปแบบ"><Icon name="x" size={15} /></button>
      </div>
      <div ref={ref} className="rte-ed" contentEditable suppressContentEditableWarning data-ph={placeholder} onInput={(e) => onChange(e.currentTarget.innerHTML)} />
    </div>
  );
}

export { Chips, IconPicker, ImageInput, LinkPicker, RichText, Seg, Select, Stars, TagInput, TextArea, TextInput, Toggle };
