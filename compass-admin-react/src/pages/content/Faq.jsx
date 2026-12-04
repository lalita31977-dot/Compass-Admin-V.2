import React from 'react';
import { Icon } from '../../components/Icon';
import { Repeater } from '../../components/Repeater';
import { TextArea, TextInput } from '../../components/inputs';
import { Field, PageHeader, SaveBar } from '../../components/layout';
import { useNav } from '../../store/navigation';
import { useDraft } from '../../store/store';

/* ================= FAQ ================= */
function ContentFaq() {
  const go = useNav();
  const D = useDraft('faqs', 'เนื้อหา › คำถามที่พบบ่อย');
  return (
    <>
      <PageHeader title="คำถามที่พบบ่อย" desc="ลากเพื่อเรียงลำดับ ลำดับตัวเลขบนหน้าเว็บจะเรียงตามนี้อัตโนมัติ" crumbs={[{ label: 'เนื้อหา' }, { label: 'คำถามที่พบบ่อย' }]}
        actions={<button className="btn" onClick={() => go('page-faq')}><Icon name="web" size={16} />ตั้งค่าหน้าคำถามที่พบบ่อย</button>} />
      <Repeater items={D.draft} onChange={(v) => D.setDraft(v)} numbered showToggleKey="show" addLabel="เพิ่มคำถาม" title={(f) => <>{f.q || 'คำถามใหม่'}{f.videoUrl && <span className="badge info" style={{ marginLeft: 8 }}><Icon name="play" fill size={10} />มีวิดีโอ</span>}</>}
        newItem={() => ({ q: '', a: '', videoUrl: '', show: true })}
        render={(f, up) => (
          <div className="stack" style={{ gap: 10 }}>
            <Field label="คำถาม" required><TextInput value={f.q} onChange={(v) => up({ q: v })} maxLength={120} /></Field>
            <Field label="คำตอบ" required><TextArea value={f.a} onChange={(v) => up({ a: v })} rows={3} /></Field>
            <Field label="วิดีโอประกอบ (ไม่บังคับ)" help="ถ้าใส่ จะมีไอคอนเล่นวิดีโอข้างคำถาม และแสดงวิดีโอในคำตอบ"><TextInput value={f.videoUrl} onChange={(v) => up({ videoUrl: v })} placeholder="https://www.youtube.com/watch?v=..." icon="video" /></Field>
          </div>
        )} />
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { ContentFaq };
