import React from 'react';
import { HistoryButton } from '../components/History';
import { TextArea, TextInput, Toggle } from '../components/inputs';
import { Card, FRow, PageHeader, SaveBar } from '../components/layout';
import { fmtNum } from '../lib/utils';
import { useDraft, useStore } from '../store/store';

/* ================= กฎการอัปเกรด ================= */
function UpgradeRules() {
  const { db } = useStore();
  const D = useDraft('upgrade', 'แผนและการอัปเกรด'); const d = D.draft;
  const L = db.levels;
  return (
    <>
      <PageHeader title="แผนและการอัปเกรด" desc="กฎคำนวณราคาส่วนต่าง ใช้ทั้งในเครื่องคำนวณบนหน้ารู้จัก Compass และตอนสมาชิกอัปเกรดจริง" crumbs={[{ label: 'แผนและการอัปเกรด' }]} actions={<HistoryButton filter="แผนและการอัปเกรด" />} />
      <div className="split">
        <Card>
          <FRow label="หักมูลค่าแพ็กเกจเดิม (%)" required hint="100% = หักเต็มจำนวน จ่ายเฉพาะส่วนต่าง"><TextInput type="number" min={0} max={100} value={d.deductPercent} onChange={(v) => D.set('deductPercent', Math.max(0, Math.min(100, Number(v) || 0)))} /></FRow>
          <FRow label="เงื่อนไข">
            <Toggle checked={d.onlyHigher} onChange={(v) => D.set('onlyHigher', v)} label="อัปเกรดได้เฉพาะ Level ที่สูงกว่า" />
            <Toggle checked={d.requireActive} onChange={(v) => D.set('requireActive', v)} label="ต้องเป็นแพ็กเกจที่ยังไม่หมดอายุ" />
            <Toggle checked={d.showSaving} onChange={(v) => D.set('showSaving', v)} label="แสดงยอด “ประหยัดไป” ในเครื่องคำนวณ" />
          </FRow>
          <FRow label="ระยะเวลาที่ใช้สิทธิ์ (วัน)" hint="นับจากวันที่ซื้อแพ็กเกจเดิม ใส่ 0 = ไม่จำกัด"><TextInput type="number" min={0} value={d.windowDays} onChange={(v) => D.set('windowDays', v)} /></FRow>
          <FRow label="หมายเหตุ" hint="แสดงใต้เครื่องคำนวณ"><TextArea value={d.note} onChange={(v) => D.set('note', v)} rows={2} maxLength={200} /></FRow>
        </Card>
        <div className="side-col">
          <Card title="ตารางส่วนต่าง (ตัวอย่าง)" desc="คำนวณจากราคาปัจจุบัน">
            <div className="tbl-wrap"><table className="tbl"><thead><tr><th>จาก \ เป็น</th>{L.slice(1).map((l) => <th key={l.id} className="num">{l.code}</th>)}</tr></thead>
              <tbody>{L.slice(0, 3).map((a) => <tr key={a.id}><td><b>{a.code}</b></td>{L.slice(1).map((b) => <td key={b.id} className="num">{b.id > a.id ? fmtNum(b.price - Math.round(a.price * d.deductPercent / 100)) : '–'}</td>)}</tr>)}</tbody></table></div>
          </Card>
        </div>
      </div>
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { UpgradeRules };
