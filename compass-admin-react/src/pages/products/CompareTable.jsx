import React from 'react';
import { Icon } from '../../components/Icon';
import { TextInput } from '../../components/inputs';
import { Callout, Card, FRow, PageHeader, SaveBar } from '../../components/layout';
import { cx, fmtNum, move, uid } from '../../lib/utils';
import { useDraft, useStore } from '../../store/store';

/* ================= ตารางเปรียบเทียบ ================= */
function CompareTable() {
  const { db } = useStore();
  const D = useDraft('compare', 'สินค้า › ตารางเปรียบเทียบ'); const d = D.draft;
  const cycle = (c) => (c.t === 'none' ? { t: 'check' } : c.t === 'check' ? { t: 'text', v: '' } : { t: 'none' });
  const setCell = (ri, ci, val) => D.set('rows', d.rows.map((r, i) => (i === ri ? { ...r, cells: r.cells.map((c, j) => (j === ci ? val : c)) } : r)));
  const totals = [0, 1, 2, 3].map((ci) => d.rows.filter((r) => r.cells[ci].t === 'check').length);
  return (
    <>
      <PageHeader title="ตารางเปรียบเทียบ 4 ระดับ" desc="แสดงต่อจากการ์ด 4 Level ในแท็บ Compass ของหน้าบริการทั้งหมด" crumbs={[{ label: 'จัดการสินค้าและบริการ' }, { label: 'ตารางเปรียบเทียบ' }]} />
      <Callout><span className="ct">ชื่อคอลัมน์และราคาดึงจากเมนูแพ็กเกจ Compass อัตโนมัติ</span></Callout>
      <div style={{ height: 14 }} />
      <div className="stack">
        <Card>
          <FRow label="หัวข้อตาราง" required><TextInput value={d.heading} onChange={(v) => D.set('heading', v)} maxLength={60} /></FRow>
          <FRow label="หัวคอลัมน์แรก"><TextInput value={d.firstCol} onChange={(v) => D.set('firstCol', v)} maxLength={40} /></FRow>
          <FRow label="ป้ายแถวสรุป" hint="ระบบนับจำนวนเครื่องหมายถูกให้อัตโนมัติ"><TextInput value={d.totalLabel} onChange={(v) => D.set('totalLabel', v)} maxLength={20} /></FRow>
        </Card>
        <Card title="ข้อมูลในตาราง" desc="คลิกช่องเพื่อสลับ: ว่าง → มีให้ (✓) → ข้อความ · ชื่อคอลัมน์และราคาดึงจากแพ็กเกจ Compass">
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th style={{ minWidth: 240 }}>{d.firstCol}</th>{db.levels.map((l) => <th key={l.id} style={{ textAlign: 'center', minWidth: 130, width: '15%' }}>{l.code} ({fmtNum(l.price)}.-)</th>)}<th style={{ width: 110 }} /></tr></thead>
              <tbody>
                {d.rows.map((r, ri) => (
                  <tr key={r.id}>
                    <td><input className="input" value={r.label} onChange={(e) => D.set('rows', d.rows.map((x, i) => (i === ri ? { ...x, label: e.target.value } : x)))} placeholder="ชื่อฟังก์ชัน" /></td>
                    {r.cells.map((c, ci) => (
                      <td key={ci}>
                        {c.t === 'text' ? (
                          <div className="stack" style={{ gap: 4 }}>
                            <input className="input" style={{ minHeight: 34, fontSize: 13 }} value={c.v} placeholder="ข้อความ" onChange={(e) => setCell(ri, ci, { t: 'text', v: e.target.value })} autoFocus={!c.v} />
                            <button className="link-btn small" onClick={() => setCell(ri, ci, { t: 'none' })}>ล้าง</button>
                          </div>
                        ) : (
                          <button className={cx('cell-btn', c.t === 'check' && 'check')} onClick={() => setCell(ri, ci, cycle(c))} aria-label={c.t === 'check' ? 'มีให้' : 'ว่าง'}>
                            {c.t === 'check' ? <Icon name="check" size={18} stroke={2.4} /> : 'ว่าง'}
                          </button>
                        )}
                      </td>
                    ))}
                    <td><div className="row" style={{ gap: 2, flexWrap: 'nowrap' }}>
                      <button className="btn icon sm ghost" aria-label="เลื่อนขึ้น" disabled={ri === 0} onClick={() => D.set('rows', move(d.rows, ri, ri - 1))}><Icon name="up" size={15} /></button>
                      <button className="btn icon sm ghost" aria-label="เลื่อนลง" disabled={ri === d.rows.length - 1} onClick={() => D.set('rows', move(d.rows, ri, ri + 1))}><Icon name="down" size={15} /></button>
                      <button className="btn icon sm ghost" aria-label="ลบแถว" style={{ color: 'var(--danger)' }} onClick={() => D.set('rows', d.rows.filter((_, i) => i !== ri))}><Icon name="trash" size={15} /></button>
                    </div></td>
                  </tr>
                ))}
                <tr><td><b>{d.totalLabel}</b> <span className="small muted">(คำนวณอัตโนมัติ)</span></td>{totals.map((t, i) => <td key={i} style={{ textAlign: 'center' }}><b>{t}</b></td>)}<td /></tr>
              </tbody>
            </table>
          </div>
          <div style={{ padding: 16 }}><button className="btn" onClick={() => D.set('rows', [...d.rows, { id: uid(), label: '', cells: [{ t: 'none' }, { t: 'none' }, { t: 'none' }, { t: 'none' }] }])}><Icon name="plus" size={16} />เพิ่มแถว</button></div>
        </Card>
      </div>
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { CompareTable };
