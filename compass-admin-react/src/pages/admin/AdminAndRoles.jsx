import React, { useState, useEffect, useRef, Fragment } from 'react';
import { MENU } from '../../App';
import { DataTable } from '../../components/DataTable';
import { Icon } from '../../components/Icon';
import { Select, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, Modal, PageHeader, SaveBar } from '../../components/layout';
import { clone, cx, fmtDateTime, uid } from '../../lib/utils';
import { useItemDraft } from '../../store/navigation';
import { useStore } from '../../store/store';

/* ================= สิทธิ์ ================= */
const ACTS = [['view', 'ดู'], ['add', 'เพิ่ม'], ['edit', 'แก้ไข'], ['del', 'ลบ'], ['dl', 'ดาวน์โหลด']];
const A4 = ['view', 'add', 'edit', 'del'], A5 = [...A4, 'dl'], VE = ['view', 'edit'];
const ACT_MAP = {
  dashboard: ['view', 'dl'], 'page-home': VE, 'page-about': VE, 'page-services': VE, 'page-articles': VE, 'page-faq': VE, 'page-contact': ['view', 'edit', 'dl'],
  'shared-blocks': VE, 'header-footer': VE, policies: A4, 'product-compass': VE, 'compare-table': VE, orders: ['view', 'add', 'edit', 'dl'], 'purchase-history': ['view', 'dl'],
  branches: A4, appointments: A5, consult: A4, workshop: A5, 'workshop-options': VE, bookings: ['view', 'edit', 'dl'], members: A5, 'my-package': ['view', 'add', 'edit', 'dl'],
  'exam-bank': A5, 'upgrade-rules': VE, 'content-articles': A4, 'content-faq': A4, 'content-reviews': A4, 'content-quiz': VE, 'site-config': VE,
  'admin-users': A4, roles: A4, 'activity-log': ['view', 'dl'],
};
const permTree = () => MENU.map((m) => (m.children ? { label: m.label, icon: m.icon, children: m.children.map((c) => ({ key: c.key, label: c.label, later: c.later })) } : { label: m.label, icon: m.icon, children: [{ key: m.key, label: m.label, later: m.later }], single: true }));
const makePerms = (pred) => { const o = {}; Object.entries(ACT_MAP).forEach(([k, acts]) => { o[k] = {}; acts.forEach((a) => { if (pred(k, a)) o[k][a] = true; }); }); return o; };
function seedRoles() {
  const web = (k) => k.startsWith('page-') || ['shared-blocks', 'header-footer', 'policies', 'product-compass', 'compare-table', 'consult', 'workshop', 'workshop-options', 'upgrade-rules', 'branches'].includes(k) || k.startsWith('content-');
  const sell = ['dashboard', 'orders', 'purchase-history', 'members', 'my-package', 'appointments', 'bookings', 'page-contact'];
  return [
    { id: 'r-super', name: 'Super Admin', desc: 'สิทธิ์เต็มทุกระบบ', status: 'active', locked: true, perms: makePerms(() => true) },
    { id: 'r-seller', name: 'Seller', desc: 'ดูแลการขาย สมาชิก คำสั่งซื้อ และติดตามผลการขาย', status: 'active', perms: makePerms((k, a) => sell.includes(k) && a !== 'del') },
    { id: 'r-editor', name: 'Editor', desc: 'จัดการเนื้อหา หน้าเว็บ สินค้าและบริการ และข้อมูลประกอบการขาย', status: 'active', perms: makePerms((k, a) => web(k) || (k === 'dashboard' && a === 'view')) },
    { id: 'r-viewer', name: 'Viewer', desc: 'ดูข้อมูลได้อย่างเดียว ไม่สามารถแก้ไขได้', status: 'active', perms: makePerms((k, a) => a === 'view' && !['admin-users', 'roles', 'activity-log'].includes(k)) },
    { id: 'r-admin', name: 'Admin', desc: 'ดูแลการทำงานระบบหลังบ้านทั้งหมด ยกเว้นสิทธิ์ระดับ root', status: 'active', perms: makePerms((k, a) => !(k === 'roles' && a !== 'view')) },
  ];
}

function MoreMenu({ items }) {
  const [open, setOpen] = useState(false); const ref = useRef();
  useEffect(() => { if (!open) return; const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, [open]);
  return (
    <div className="more" ref={ref} onClick={(e) => e.stopPropagation()}>
      <button className="btn icon sm ghost" aria-label="ตัวเลือกเพิ่มเติม" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="dots" size={18} /></button>
      {open && <div className="more-pop" role="menu">{items.filter(Boolean).map((it) => <button key={it.label} role="menuitem" disabled={it.disabled} title={it.title} className={cx(it.danger && 'danger')} onClick={() => { setOpen(false); it.onClick(); }}><Icon name={it.icon} size={15} />{it.label}</button>)}</div>}
    </div>
  );
}

function Roles() {
  const { db, mutate, toast, confirm } = useStore(); const [edit, setEdit] = useState(null); const [q, setQ] = useState('');
  if (edit) return <RoleEditor id={edit} onBack={() => setEdit(null)} onSaved={setEdit} />;
  const rows = db.roles.filter((r) => !q || (r.name + r.desc).toLowerCase().includes(q.toLowerCase()));
  const used = (r) => db.admins.filter((a) => a.role === r.id).length;
  const W = 'แอดมินและสิทธิ์ › บทบาทและสิทธิ์';
  return (
    <>
      <PageHeader title="บทบาทและสิทธิ์" desc="จัดการบทบาทและกำหนดสิทธิ์การเข้าถึงเมนูต่างๆ" crumbs={[{ label: 'แอดมินและสิทธิ์' }, { label: 'บทบาทและสิทธิ์' }]}
        actions={<button className="btn primary" onClick={() => setEdit('new')}><Icon name="plus" size={16} />เพิ่มบทบาท</button>} />
      <Card>
        <div className="toolbar"><div className="grow" style={{ maxWidth: 360 }}><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาบทบาท..." /></div></div>
        <DataTable rows={rows} onRowClick={(r) => setEdit(r.id)} columns={[
          { key: 'name', label: 'ชื่อบทบาท', render: (r) => <span className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>{r.locked && <Icon name="shield" size={15} style={{ color: 'var(--danger)' }} />}<b style={{ fontWeight: 500 }}>{r.name}</b></span> },
          { key: 'desc', label: 'คำอธิบาย', render: (r) => <span className="muted">{r.desc}</span> },
          { key: 'users', label: 'ผู้ใช้', num: true, render: (r) => used(r) },
          { key: 'status', label: 'สถานะ', render: (r) => <span className={cx('badge', r.status === 'active' ? 'ok' : 'off')}>{r.status === 'active' ? 'ใช้งาน' : 'ปิดใช้งาน'}</span> },
          { key: 'a', label: 'จัดการ', w: 80, render: (r) => r.locked ? null : <MoreMenu items={[
            { label: 'แก้ไขสิทธิ์', icon: 'edit', onClick: () => setEdit(r.id) },
            { label: 'คัดลอกบทบาท', icon: 'copy', onClick: () => { const n = { ...clone(r), id: uid(), name: r.name + ' (สำเนา)' }; mutate((d) => ({ ...d, roles: [...d.roles, n] }), W, `คัดลอกบทบาท “${r.name}”`); toast('คัดลอกบทบาทแล้ว'); } },
            { label: r.status === 'active' ? 'ปิดใช้งาน' : 'เปิดใช้งาน', icon: r.status === 'active' ? 'eyeOff' : 'eye', onClick: () => mutate((d) => ({ ...d, roles: d.roles.map((x) => (x.id === r.id ? { ...x, status: x.status === 'active' ? 'inactive' : 'active' } : x)) }), W, `เปลี่ยนสถานะบทบาท “${r.name}”`) },
            { label: 'ลบ', icon: 'trash', danger: true, disabled: used(r) > 0, title: used(r) > 0 ? 'ย้ายผู้ใช้ไปบทบาทอื่นก่อนลบ' : '', onClick: async () => { if (await confirm({ title: 'ลบบทบาทนี้?', message: `บทบาท “${r.name}” จะถูกลบออก`, okLabel: 'ลบ', danger: true })) { mutate((d) => ({ ...d, roles: d.roles.filter((x) => x.id !== r.id) }), W, `ลบบทบาท “${r.name}”`); toast('ลบแล้ว'); } } },
          ]} /> },
        ]} />
      </Card>
    </>
  );
}

function PermCheck({ state, onChange, label, strong }) {
  const ref = useRef();
  useEffect(() => { if (ref.current) ref.current.indeterminate = state === 'some'; }, [state]);
  return <input ref={ref} type="checkbox" className={cx('pchk', strong && 'strong')} aria-label={label} checked={state === 'all'} onChange={(e) => onChange(e.target.checked)} />;
}
function RoleEditor({ id, onBack, onSaved }) {
  const { toast } = useStore();
  const D = useItemDraft('roles', id, 'แอดมินและสิทธิ์ › บทบาทและสิทธิ์', () => ({ name: '', desc: '', status: 'active', perms: makePerms(() => false) }), (x) => x.name);
  const d = D.draft; const ro = !!d.locked; const tree = permTree();
  const [closed, setClosed] = useState({});
  const has = (k, a) => !!(d.perms[k] && d.perms[k][a]);
  const setActs = (pairs) => D.setDraft((x) => {
    const p = clone(x.perms);
    pairs.forEach(([k, a, v]) => {
      p[k] = p[k] || {};
      if (a === 'view' && !v) { p[k] = {}; return; } // เอา “ดู” ออก = ปิดทุกสิทธิ์ของเมนูนั้น
      p[k][a] = v; if (v && a !== 'view') p[k].view = true; // ให้สิทธิ์อื่น = ต้องดูได้ด้วย
    });
    return { ...x, perms: p };
  });
  const agg = (list) => { if (!list.length) return null; const n = list.filter(Boolean).length; return n === 0 ? 'none' : n === list.length ? 'all' : 'some'; };
  const total = Object.values(d.perms).reduce((a, o) => a + Object.values(o).filter(Boolean).length, 0);
  return (
    <>
      <div className="row" style={{ alignItems: 'flex-start', marginBottom: 18, flexWrap: 'nowrap' }}>
        <button className="btn icon ghost" aria-label="กลับ" onClick={onBack} style={{ marginTop: 4 }}><Icon name="chevL" size={20} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="crumbs"><button onClick={onBack}>บทบาทและสิทธิ์</button><Icon name="chevR" size={12} /><span>{D.isNew ? 'เพิ่มบทบาท' : d.name}</span></div>
          <h1 style={{ margin: 0, fontSize: 24, color: 'var(--primary)' }}>{D.isNew ? 'เพิ่มบทบาท' : d.name}{ro && <span className="badge bad" style={{ marginLeft: 10, verticalAlign: 'middle' }}><Icon name="lock" size={12} />แก้ไขไม่ได้</span>}</h1>
          <p className="muted" style={{ margin: '4px 0 0' }}>{d.desc || 'กำหนดชื่อบทบาทและสิทธิ์การเข้าถึงแต่ละเมนู'}</p>
        </div>
      </div>
      {ro && <><Callout kind="lock">Super Admin มีสิทธิ์เต็มทุกเมนูเสมอ เพื่อป้องกันไม่ให้ระบบไม่มีผู้ดูแล</Callout><div style={{ height: 14 }} /></>}
      {!ro && (
        <Card style={{ marginBottom: 16 }}>
          <FRow label="ชื่อบทบาท" required><TextInput value={d.name} onChange={(v) => D.set('name', v)} maxLength={40} placeholder="เช่น Content Editor" /></FRow>
          <FRow label="คำอธิบาย"><TextInput value={d.desc} onChange={(v) => D.set('desc', v)} maxLength={120} /></FRow>
          <FRow label="สถานะ"><Toggle checked={d.status === 'active'} onChange={(v) => D.set('status', v ? 'active' : 'inactive')} label="ใช้งาน" /></FRow>
        </Card>
      )}
      <Card title="สิทธิ์การเข้าถึงเมนู" desc={`ให้สิทธิ์แล้ว ${total} รายการ · ติ๊กเพิ่ม/แก้ไข/ลบ/ดาวน์โหลด ระบบจะติ๊ก “ดู” ให้อัตโนมัติ`}
        actions={!ro && <div className="row" style={{ gap: 6 }}><button className="btn sm" onClick={() => D.set('perms', makePerms(() => true))}>เลือกทั้งหมด</button><button className="btn sm" onClick={() => D.set('perms', makePerms((k, a) => a === 'view'))}>ดูอย่างเดียวทั้งหมด</button><button className="btn sm" onClick={() => D.set('perms', makePerms(() => false))}>ล้าง</button></div>}>
        <div className="tbl-wrap">
          <table className="tbl ptbl">
            <thead><tr><th style={{ minWidth: 260 }}>เมนู</th>{ACTS.map(([a, l]) => <th key={a} style={{ textAlign: 'center', width: 90 }}>{l}</th>)}</tr></thead>
            <tbody>
              {tree.map((g) => {
                const keys = g.children.map((c) => c.key);
                const rowAll = agg(keys.flatMap((k) => (ACT_MAP[k] || []).map((a) => has(k, a))));
                const isC = closed[g.label];
                return (
                  <Fragment key={g.label}>
                    <tr className="pgroup">
                      <td><span className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
                        <PermCheck strong state={rowAll} label={'ทั้งหมดของ ' + g.label} onChange={(v) => !ro && setActs(keys.flatMap((k) => (ACT_MAP[k] || []).map((a) => [k, a, v])))} />
                        <Icon name={g.icon} size={16} style={{ color: 'var(--muted)' }} /><b>{g.label}</b>
                        {g.single && g.children[0].later && <span className="badge warn">รอดีไซน์</span>}
                        {!g.single && <button className="btn icon sm ghost" aria-label={isC ? 'ขยาย' : 'ย่อ'} onClick={() => setClosed({ ...closed, [g.label]: !isC })}><Icon name={isC ? 'chevD' : 'chevU'} size={14} /></button>}
                      </span></td>
                      {ACTS.map(([a]) => { const ks = keys.filter((k) => (ACT_MAP[k] || []).includes(a)); const st = agg(ks.map((k) => has(k, a))); return <td key={a} style={{ textAlign: 'center' }}>{st && <PermCheck strong state={st} label={`${g.label}: ${a}`} onChange={(v) => !ro && setActs(ks.map((k) => [k, a, v]))} />}</td>; })}
                    </tr>
                    {!g.single && !isC && g.children.map((c) => {
                      const acts = ACT_MAP[c.key] || [];
                      return (
                        <tr key={c.key}>
                          <td><span className="row" style={{ gap: 10, flexWrap: 'nowrap', paddingLeft: 26 }}>
                            <PermCheck state={agg(acts.map((a) => has(c.key, a)))} label={'ทั้งหมดของ ' + c.label} onChange={(v) => !ro && setActs(acts.map((a) => [c.key, a, v]))} />
                            {c.label}{c.later && <span className="badge warn">รอดีไซน์</span>}
                          </span></td>
                          {ACTS.map(([a]) => <td key={a} style={{ textAlign: 'center' }}>{acts.includes(a) && <input type="checkbox" className="pchk fill" aria-label={`${c.label}: ${a}`} checked={has(c.key, a)} disabled={ro} onChange={(e) => setActs([[c.key, a, e.target.checked]])} />}</td>)}
                        </tr>
                      );
                    })}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      {!ro && <SaveBar dirty={D.dirty} onDiscard={D.discard} saveLabel="บันทึกสิทธิ์" onSave={() => { if (!d.name) return toast('กรอกชื่อบทบาทก่อนบันทึก', 'err'); onSaved(D.save()); }} />}
    </>
  );
}

function AdminUsers() {
  const { db, mutate, toast, confirm } = useStore();
  const [q, setQ] = useState(''); const [rf, setRf] = useState(''); const [form, setForm] = useState(null);
  const W = 'แอดมินและสิทธิ์ › ผู้ดูแลระบบ';
  const roleName = (id) => (db.roles.find((r) => r.id === id) || {}).name || '-';
  const rows = db.admins.filter((a) => (!rf || a.role === rf) && (!q || (a.name + a.email).toLowerCase().includes(q.toLowerCase())));
  const supers = db.admins.filter((a) => a.role === 'r-super' && a.status !== 'inactive').length;
  const save = () => {
    if (!form.name || !/^\S+@\S+\.\S+$/.test(form.email)) return toast('กรอกชื่อและอีเมลให้ถูกต้อง', 'err');
    if (db.admins.some((a) => a.email === form.email && a.id !== form.id)) return toast('อีเมลนี้มีในระบบแล้ว', 'err');
    const exists = db.admins.some((a) => a.id === form.id);
    mutate((d) => ({ ...d, admins: exists ? d.admins.map((a) => (a.id === form.id ? form : a)) : [...d.admins, form] }), W, (exists ? 'แก้ไข' : 'เพิ่ม') + ` ผู้ดูแล “${form.name}”`);
    toast(exists ? 'บันทึกแล้ว' : 'ส่งคำเชิญทางอีเมลแล้ว'); setForm(null);
  };
  return (
    <>
      <PageHeader title="ผู้ดูแลระบบ" desc="บัญชีที่เข้าใช้หลังบ้าน และบทบาทของแต่ละคน" crumbs={[{ label: 'แอดมินและสิทธิ์' }, { label: 'ผู้ดูแลระบบ' }]}
        actions={<button className="btn primary" onClick={() => setForm({ id: uid(), name: '', email: '', role: 'r-editor', status: 'invited', lastLogin: '' })}><Icon name="plus" size={16} />เพิ่มผู้ดูแล</button>} />
      <Card>
        <div className="toolbar"><div className="grow"><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาชื่อหรืออีเมล" /></div><Select value={rf} onChange={setRf} placeholder="บทบาททั้งหมด" options={db.roles.map((r) => [r.id, r.name])} style={{ width: 180 }} /></div>
        <DataTable rows={rows} onRowClick={(r) => setForm(clone(r))} columns={[
          { key: 'name', label: 'ชื่อ', render: (r) => <span className="row" style={{ gap: 10, flexWrap: 'nowrap' }}><span className="avatar" style={{ width: 30, height: 30, fontSize: 12 }}>{r.name[0]}</span><span><b style={{ fontWeight: 500 }}>{r.name}</b><div className="small muted">{r.email}</div></span></span> },
          { key: 'role', label: 'บทบาท', render: (r) => <span className="badge pri">{roleName(r.role)}</span> },
          { key: 'last', label: 'เข้าใช้ล่าสุด', render: (r) => (r.lastLogin ? fmtDateTime(r.lastLogin) : <span className="muted">ยังไม่เคยเข้าใช้</span>) },
          { key: 'status', label: 'สถานะ', render: (r) => <span className={cx('badge', r.status === 'active' ? 'ok' : r.status === 'invited' ? 'warn' : 'off')}>{{ active: 'ใช้งาน', invited: 'รอยืนยันอีเมล', inactive: 'ปิดใช้งาน' }[r.status]}</span> },
          { key: 'a', label: '', w: 60, render: (r) => <MoreMenu items={[
            { label: 'แก้ไข', icon: 'edit', onClick: () => setForm(clone(r)) },
            r.status === 'invited' && { label: 'ส่งคำเชิญอีกครั้ง', icon: 'mail', onClick: () => toast('ส่งคำเชิญอีกครั้งแล้ว') },
            { label: 'รีเซ็ตรหัสผ่าน', icon: 'refresh', onClick: () => toast('ส่งลิงก์รีเซ็ตรหัสผ่านทางอีเมลแล้ว') },
            { label: 'ลบ', icon: 'trash', danger: true, disabled: r.role === 'r-super' && supers <= 1, title: 'ต้องมี Super Admin อย่างน้อย 1 คน', onClick: async () => { if (await confirm({ title: 'ลบผู้ดูแลนี้?', message: `“${r.name}” จะเข้าใช้หลังบ้านไม่ได้อีก`, okLabel: 'ลบ', danger: true })) { mutate((d) => ({ ...d, admins: d.admins.filter((x) => x.id !== r.id) }), W, `ลบผู้ดูแล “${r.name}”`); toast('ลบแล้ว'); } } },
          ]} /> },
        ]} />
      </Card>
      {form && (
        <Modal title={db.admins.some((a) => a.id === form.id) ? 'แก้ไขผู้ดูแล' : 'เพิ่มผู้ดูแล'} onClose={() => setForm(null)}
          footer={<><button className="btn" onClick={() => setForm(null)}>ยกเลิก</button><button className="btn primary" onClick={save}>{db.admins.some((a) => a.id === form.id) ? 'บันทึก' : 'ส่งคำเชิญ'}</button></>}>
          <div className="stack" style={{ color: 'var(--text)' }}>
            <Field label="ชื่อ-นามสกุล" required><TextInput value={form.name} onChange={(v) => setForm({ ...form, name: v })} /></Field>
            <Field label="อีเมล" required help="ระบบจะส่งลิงก์ตั้งรหัสผ่านไปที่อีเมลนี้"><TextInput type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} icon="mail" /></Field>
            <Field label="บทบาท" required><Select value={form.role} onChange={(v) => setForm({ ...form, role: v })} options={db.roles.filter((r) => r.status === 'active').map((r) => [r.id, `${r.name} – ${r.desc}`])} /></Field>
            {form.status !== 'invited' && <Toggle checked={form.status === 'active'} onChange={(v) => setForm({ ...form, status: v ? 'active' : 'inactive' })} label="เปิดใช้งานบัญชี" />}
          </div>
        </Modal>
      )}
    </>
  );
}

function ActivityLog() {
  const { db, toast } = useStore(); const [q, setQ] = useState(''); const [who, setWho] = useState('');
  const people = [...new Set((db.history || []).map((h) => h.who))];
  const rows = (db.history || []).filter((h) => (!who || h.who === who) && (!q || (h.where + h.action).toLowerCase().includes(q.toLowerCase())));
  return (
    <>
      <PageHeader title="บันทึกกิจกรรม" desc="ทุกการเพิ่ม แก้ไข และลบในหลังบ้านจะถูกบันทึกไว้ที่นี่โดยอัตโนมัติ" crumbs={[{ label: 'แอดมินและสิทธิ์' }, { label: 'บันทึกกิจกรรม' }]}
        actions={<button className="btn" onClick={() => toast('ส่งออกไฟล์ Excel (ตัวอย่าง)')}><Icon name="download" size={16} />Export Excel</button>} />
      <Card>
        <div className="toolbar"><div className="grow"><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาเมนูหรือการกระทำ" /></div><Select value={who} onChange={setWho} placeholder="ผู้ใช้ทั้งหมด" options={people} style={{ width: 180 }} /></div>
        <DataTable rows={rows} columns={[
          { key: 'at', label: 'วันเวลา', w: 150, render: (h) => fmtDateTime(h.at) },
          { key: 'who', label: 'ผู้ใช้', render: (h) => <span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}><span className="avatar" style={{ width: 26, height: 26, fontSize: 11 }}>{h.who[0]}</span>{h.who}</span> },
          { key: 'where', label: 'เมนู', render: (h) => <span className="muted">{h.where}</span> },
          { key: 'action', label: 'การกระทำ' },
        ]} />
      </Card>
    </>
  );
}

export { A4, ACTS, ACT_MAP, ActivityLog, AdminUsers, MoreMenu, PermCheck, RoleEditor, Roles, makePerms, permTree, seedRoles };
