import React, { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Repeater } from '../../components/Repeater';
import { LinkPicker, Select, TextArea, TextInput } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar, Tabs } from '../../components/layout';
import { uid } from '../../lib/utils';
import { useDraft, useStore } from '../../store/store';

/* ================= แบบประเมินด่วน ================= */
function ContentQuiz() {
  const { db, toast } = useStore();
  const D = useDraft('quiz', 'เนื้อหา › แบบประเมินด่วน'); const d = D.draft;
  const [tab, setTab] = useState('q');
  const typeOpts = d.types.map((t) => [t.id, t.name || '(ยังไม่ตั้งชื่อ)']);
  const used = (id) => d.questions.some((q) => q.options.some((o) => o.type === id));
  const tName = (id) => (d.types.find((t) => t.id === id) || {}).name || '–';
  const lv = (id) => db.levels.find((l) => l.id === Number(id)) || db.levels[0];
  const total = d.questions.length;
  return (
    <>
      <PageHeader title="แบบประเมินด่วน" desc="หน้าต่างที่เปิดจากปุ่ม “ทำแบบประเมินด่วน 3 ข้อ ฟรี!” ตอบทีละข้อ แล้วบอกว่าเป็นผู้เรียนรู้แบบไหน พร้อมแนะนำแพ็กเกจ" crumbs={[{ label: 'เนื้อหา' }, { label: 'แบบประเมินด่วน' }]} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'q', label: `คำถาม (${total})` }, { key: 'types', label: `ผลลัพธ์ (${d.types.length} แบบ)` }, { key: 'text', label: 'ข้อความและปุ่ม' }]} />
      {tab === 'q' && (
        <>
          <Callout>ทุกตัวเลือกชี้ไปที่ “แบบผู้เรียนรู้” 1 แบบ ระบบนับว่าแบบไหนถูกเลือกมากที่สุดแล้วแสดงผลแบบนั้น ถ้าเท่ากันจะใช้แบบของข้อสุดท้าย · ปุ่มบนหน้าเว็บเขียนว่า “3 ข้อ” ถ้าเปลี่ยนจำนวนข้อ อย่าลืมแก้ข้อความปุ่มที่แบนเนอร์หน้า Home</Callout>
          <div style={{ height: 12 }} />
          <Repeater items={d.questions} onChange={(v) => D.set('questions', v)} numbered min={1} max={10} addLabel="เพิ่มคำถาม" title={(x) => x.text || 'คำถามใหม่'} newItem={() => ({ text: '', options: [{ id: uid(), text: '', type: d.types[0].id }, { id: uid(), text: '', type: d.types[0].id }] })}
            render={(x, up) => (
              <div className="stack" style={{ gap: 10 }}>
                <Field label="คำถาม" required><TextInput value={x.text} onChange={(v) => up({ text: v })} maxLength={120} /></Field>
                <Field label="ตัวเลือก" help="2–4 ตัวเลือก">
                  <Repeater items={x.options} onChange={(v) => up({ options: v })} min={2} max={4} collapsible={false} addLabel="เพิ่มตัวเลือก" title={(o, i) => `ตัวเลือก ${i + 1} → ${tName(o.type)}`} newItem={() => ({ text: '', type: d.types[0].id })}
                    render={(o, upo) => (<div className="grid2"><Field label="ข้อความ" required><TextInput value={o.text} onChange={(v) => upo({ text: v })} maxLength={80} /></Field><Field label="นับเป็นผู้เรียนรู้แบบ"><Select value={o.type} onChange={(v) => upo({ type: v })} options={typeOpts} /></Field></div>)} />
                </Field>
              </div>
            )} />
        </>
      )}
      {tab === 'types' && (
        <div className="split">
          <Repeater items={d.types} onChange={(v) => D.set('types', v)} min={1} max={8} addLabel="เพิ่มแบบผู้เรียนรู้" title={(t) => t.name || 'แบบใหม่'} newItem={() => ({ id: 't-' + uid(), name: '', desc: '', level: 1, rec: '' })}
            render={(t, up) => (
              <div className="stack" style={{ gap: 10 }}>
                <Field label="ชื่อแบบผู้เรียนรู้" required><TextInput value={t.name} onChange={(v) => up({ name: v })} placeholder="ยุทธศาสตร์เชิงภาพและตรรกะ" maxLength={50} /></Field>
                <Field label="คำอธิบาย" required><TextArea value={t.desc} onChange={(v) => up({ desc: v })} rows={2} maxLength={250} /></Field>
                <div className="grid2">
                  <Field label="แพ็กเกจที่แนะนำ"><Select value={t.level} onChange={(v) => up({ level: Number(v) })} options={db.levels.map((l) => [l.id, l.name])} /></Field>
                  <Field label="ข้อความแนะนำ" help={`ถ้าว่างจะใช้ “แนะนำให้เริ่มต้นด้วย แพ็กเกจ ${lv(t.level).name}”`}><TextInput value={t.rec} onChange={(v) => up({ rec: v })} maxLength={120} /></Field>
                </div>
                {!used(t.id) && <div className="help" style={{ color: 'var(--warn)' }}>ยังไม่มีตัวเลือกไหนชี้มาที่แบบนี้ ผลนี้จะไม่มีทางแสดง</div>}
              </div>
            )} />
          <div className="side-col">
            <Card title="ตัวอย่างหน้าผลลัพธ์" pad>
              <div className="stack" style={{ gap: 8, textAlign: 'center' }}>
                <div className="small muted">{d.resultHeading}</div>
                <b style={{ fontSize: 18, color: 'var(--primary)' }}>{d.types[0].name}</b>
                <div className="small">{d.types[0].desc}</div>
                <div className="callout info" style={{ textAlign: 'left' }}><Icon name="star" size={16} /><div className="ct small">{d.types[0].rec || `แนะนำให้เริ่มต้นด้วย แพ็กเกจ ${lv(d.types[0].level).name}`}</div></div>
                <div className="row" style={{ justifyContent: 'center' }}><span className="btn sm">{d.resultBtn1.label}</span><span className="btn primary sm">{d.resultBtn2.label}</span></div>
              </div>
            </Card>
          </div>
        </div>
      )}
      {tab === 'text' && (
        <Card>
          <FRow label="หัวหน้าต่าง" required><TextInput value={d.title} onChange={(v) => D.set('title', v)} maxLength={40} /></FRow>
          <FRow label="ข้อความลำดับข้อ" hint="{n} = ข้อปัจจุบัน, {total} = จำนวนข้อทั้งหมด"><TextInput value={d.stepLabel} onChange={(v) => D.set('stepLabel', v)} maxLength={30} /><div className="help">ตัวอย่าง: {d.stepLabel.replace('{n}', 1).replace('{total}', total)}</div></FRow>
          <FRow label="ปุ่มไปข้อถัดไป" hint="{next} = เลขข้อถัดไป"><TextInput value={d.nextLabel} onChange={(v) => D.set('nextLabel', v)} maxLength={30} /><div className="help">ตัวอย่าง: {d.nextLabel.replace('{next}', 2)}</div></FRow>
          <FRow label="ปุ่มข้อสุดท้าย"><TextInput value={d.submitLabel} onChange={(v) => D.set('submitLabel', v)} maxLength={20} /></FRow>
          <FRow label="หัวข้อหน้าผลลัพธ์"><TextInput value={d.resultHeading} onChange={(v) => D.set('resultHeading', v)} maxLength={40} /></FRow>
          <FRow label="ปุ่มในหน้าผลลัพธ์">
            <div className="grid2">
              <Field label="ปุ่มที่ 1"><TextInput value={d.resultBtn1.label} onChange={(v) => D.set('resultBtn1.label', v)} maxLength={30} /><LinkPicker value={d.resultBtn1.link} onChange={(v) => D.set('resultBtn1.link', v)} /></Field>
              <Field label="ปุ่มที่ 2 (ปุ่มหลัก)"><TextInput value={d.resultBtn2.label} onChange={(v) => D.set('resultBtn2.label', v)} maxLength={30} /><LinkPicker value={d.resultBtn2.link} onChange={(v) => D.set('resultBtn2.link', v)} /></Field>
            </div>
          </FRow>
        </Card>
      )}
      <SaveBar dirty={D.dirty} onDiscard={D.discard} onSave={() => {
        if (d.questions.some((q) => !q.text || q.options.some((o) => !o.text))) return toast('กรอกคำถามและตัวเลือกให้ครบทุกข้อ', 'err');
        if (d.types.some((t) => !t.name)) return toast('ตั้งชื่อแบบผู้เรียนรู้ให้ครบ', 'err');
        const ids = d.types.map((t) => t.id);
        if (d.questions.some((q) => q.options.some((o) => !ids.includes(o.type)))) return toast('มีตัวเลือกที่ชี้ไปยังแบบที่ถูกลบแล้ว กรุณาเลือกใหม่', 'err');
        D.save();
      }} />
    </>
  );
}

export { ContentQuiz };
