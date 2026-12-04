import React, { useState } from 'react';
import { DataTable, RowActions } from '../../components/DataTable';
import { Icon } from '../../components/Icon';
import { PublishBox } from '../../components/Publish';
import { Repeater } from '../../components/Repeater';
import { SeoEditor } from '../../components/SeoEditor';
import { ImageInput, RichText, Seg, Select, TextArea, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar, StatusBadge, Tabs } from '../../components/layout';
import { seo } from '../../data/seed';
import { cx, fmtNum, fmtShortDate, move, statusOf } from '../../lib/utils';
import { ArticleCardPreview } from '../website/HomePage';
import { popularArticles, takeTab, useDeleter, useItemDraft } from '../../store/navigation';
import { useStore } from '../../store/store';

/* ================= บทความและวิดีโอ ================= */
function ContentArticles() {
  const { db, mutate, toast } = useStore(); const [edit, setEdit] = useState(null);
  const [tab, setTab] = useState(() => takeTab('all'));
  const [q, setQ] = useState(''); const [type, setType] = useState(''); const [st, setSt] = useState(''); const [sort, setSort] = useState('latest');
  const del = useDeleter('articles', 'เนื้อหา › บทความและวิดีโอ');
  if (edit) return <ArticleEditor id={edit} onBack={() => setEdit(null)} onSaved={setEdit} />;
  let rows = db.articles.filter((a) => (!q || a.title.toLowerCase().includes(q.toLowerCase())) && (!type || a.type === type) && (!st || statusOf(a) === st));
  rows = [...rows].sort((a, b) => (sort === 'views' ? b.views - a.views : new Date(b.publishAt || 0) - new Date(a.publishAt || 0)));
  const pop = popularArticles(db.articles); const pinned = pop.filter((a) => a.pinned);
  const togglePin = (a) => mutate((d) => {
    const maxO = Math.max(0, ...d.articles.filter((x) => x.pinned).map((x) => x.pinOrder || 0));
    return { ...d, articles: d.articles.map((x) => (x.id === a.id ? { ...x, pinned: !x.pinned, pinOrder: x.pinned ? 0 : maxO + 1 } : x)) };
  }, 'เนื้อหา › บทความและวิดีโอ', (a.pinned ? 'เลิกปักหมุด' : 'ปักหมุด') + ` “${a.title}”`);
  const movePin = (a, dir) => mutate((d) => {
    const list = d.articles.filter((x) => x.pinned).sort((x, y) => x.pinOrder - y.pinOrder); const i = list.findIndex((x) => x.id === a.id); const j = i + dir;
    if (j < 0 || j >= list.length) return d; const re = move(list, i, j).map((x, k) => [x.id, k + 1]); const m = Object.fromEntries(re);
    return { ...d, articles: d.articles.map((x) => (m[x.id] ? { ...x, pinOrder: m[x.id] } : x)) };
  });
  return (
    <>
      <PageHeader title="บทความและวิดีโอ" desc="สร้างบทความข้อความหรือวิดีโอได้จากฟอร์มเดียว" crumbs={[{ label: 'เนื้อหา' }, { label: 'บทความและวิดีโอ' }]}
        actions={<button className="btn primary" onClick={() => setEdit('new')}><Icon name="plus" size={16} />สร้างเนื้อหา</button>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'all', label: 'เนื้อหาทั้งหมด' }, { key: 'popular', label: 'ยอดนิยมและปักหมุด (หน้า Home)' }]} />
      {tab === 'all' && (
        <Card>
          <div className="toolbar">
            <div className="grow"><TextInput icon="search" value={q} onChange={setQ} placeholder="ค้นหาชื่อบทความ" /></div>
            <Select value={type} onChange={setType} placeholder="ประเภทเนื้อหาทั้งหมด" options={[['article', 'บทความ'], ['video', 'วิดีโอ']]} style={{ width: 180 }} />
            <Select value={st} onChange={setSt} placeholder="สถานะทั้งหมด" options={[['published', 'เผยแพร่'], ['scheduled', 'ตั้งเวลาเผยแพร่'], ['draft', 'ร่าง']]} style={{ width: 170 }} />
            <Select value={sort} onChange={setSort} options={[['latest', 'เรียงจากล่าสุด'], ['views', 'เรียงจากยอดวิว']]} style={{ width: 160 }} />
          </div>
          <DataTable rows={rows} onRowClick={(r) => setEdit(r.id)} columns={[
            { key: 'title', label: 'ชื่อเนื้อหา', render: (r) => <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>{r.cover ? <img className="thumb" src={r.cover} alt="" /> : <div className="thumb" style={{ display: 'grid', placeItems: 'center', color: 'var(--subtle)' }}><Icon name={r.type === 'video' ? 'video' : 'doc'} size={16} /></div>}<div style={{ minWidth: 0 }}><b>{r.title || '(ไม่มีชื่อ)'}</b><div className="small muted">โดย {r.author}</div></div></div> },
            { key: 'type', label: 'ประเภท', render: (r) => <span className={cx('badge', r.type === 'video' ? 'info' : 'pri')}>{r.type === 'video' ? 'วิดีโอ' : 'บทความ'}</span> },
            { key: 'publishAt', label: 'วันที่เผยแพร่', render: (r) => (r.publishAt ? fmtShortDate(r.publishAt) : '-') },
            { key: 'views', label: 'ยอดวิว', num: true, render: (r) => fmtNum(r.views) },
            { key: 'pin', label: 'ปักหมุด', render: (r) => <button className={cx('btn icon sm', r.pinned ? '' : 'ghost')} style={r.pinned ? { color: 'var(--brand)', borderColor: 'var(--brand)' } : { color: 'var(--subtle)' }} aria-pressed={r.pinned} aria-label="ปักหมุดในยอดนิยม" title="ปักหมุดในยอดนิยม" onClick={(e) => { e.stopPropagation(); togglePin(r); }}><Icon name="pin" size={15} /></button> },
            { key: 'status', label: 'สถานะ', render: (r) => <StatusBadge item={r} /> },
            { key: 'a', label: '', w: 90, render: (r) => <RowActions onEdit={() => setEdit(r.id)} onDelete={() => del(r)} /> },
          ]} />
        </Card>
      )}
      {tab === 'popular' && (
        <div className="stack">
          <Callout>ใช้กับส่วน “ข้อมูลอื่นๆ ที่เป็นประโยชน์” บนหน้า Home เมื่อเลือกโหมดยอดนิยม ระบบเรียงตามยอดวิวให้อัตโนมัติ และเนื้อหาที่ปักหมุดจะแสดงก่อนเสมอ · ดีไซน์ใหม่ของหน้าบทความไม่มีส่วนยอดนิยมแล้ว</Callout>
          <Card title={`ปักหมุดไว้ (${pinned.length})`} desc="เรียงลำดับได้ด้วยลูกศร">
            {pinned.length === 0 && <div className="empty">ยังไม่มีเนื้อหาที่ปักหมุด</div>}
            {pinned.map((a, i) => (
              <div key={a.id} className="row" style={{ padding: '10px 16px', borderBottom: '1px solid var(--line-2)', flexWrap: 'nowrap' }}>
                <span className="rep-num">{i + 1}</span><Icon name="pin" size={15} style={{ color: 'var(--brand)' }} />
                <span style={{ flex: 1, minWidth: 0 }}>{a.title}</span><span className="small muted mono">{fmtNum(a.views)} วิว</span>
                <button className="btn icon sm ghost" aria-label="เลื่อนขึ้น" disabled={i === 0} onClick={() => movePin(a, -1)}><Icon name="up" size={15} /></button>
                <button className="btn icon sm ghost" aria-label="เลื่อนลง" disabled={i === pinned.length - 1} onClick={() => movePin(a, 1)}><Icon name="down" size={15} /></button>
                <button className="btn sm" onClick={() => togglePin(a)}>เลิกปักหมุด</button>
              </div>
            ))}
          </Card>
          <Card title="เรียงตามยอดวิว (อัตโนมัติ)">
            {pop.filter((a) => !a.pinned).map((a, i) => (
              <div key={a.id} className="row" style={{ padding: '10px 16px', borderBottom: '1px solid var(--line-2)', flexWrap: 'nowrap' }}>
                <span className="rep-num" style={{ background: 'var(--surface-2)', color: 'var(--muted)' }}>{pinned.length + i + 1}</span>
                <span className={cx('badge', a.type === 'video' ? 'info' : 'pri')}>{a.type === 'video' ? 'วิดีโอ' : 'บทความ'}</span>
                <span style={{ flex: 1, minWidth: 0 }}>{a.title}</span><span className="small muted mono">{fmtNum(a.views)} วิว</span>
                <button className="btn sm" onClick={() => togglePin(a)}><Icon name="pin" size={14} />ปักหมุด</button>
              </div>
            ))}
          </Card>
        </div>
      )}
    </>
  );
}
function ArticleEditor({ id, onBack, onSaved }) {
  const { db, toast } = useStore();
  const D = useItemDraft('articles', id, 'เนื้อหา › บทความและวิดีโอ', () => ({ type: 'article', title: '', cover: null, excerpt: '', lead: '', body: '', videoUrl: '', chapters: [], links: [], author: 'ทีมวิชาการ Ideal Compass', publishAt: '', status: 'draft', views: 0, pinned: false, pinOrder: 0, ctaShow: true, ctaHeadline: '', related: 'auto', relatedIds: [], seo: { title: '', description: '', ogImage: null } }));
  const d = D.draft; const isV = d.type === 'video';
  const validate = () => {
    if (!d.title) return 'กรอกชื่อเนื้อหา';
    if (isV && !/^https?:\/\//.test(d.videoUrl)) return 'กรอกลิงก์วิดีโอ YouTube';
    if (d.status === 'scheduled' && !d.publishAt) return 'เลือกวันและเวลาเผยแพร่';
    if (d.chapters.some((c) => c.time && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(c.time))) return 'เวลาของช่วงวิดีโอต้องอยู่ในรูปแบบ 00:00';
    return null;
  };
  return (
    <>
      <PageHeader title={D.isNew ? 'สร้างเนื้อหาใหม่' : 'แก้ไขเนื้อหา'} crumbs={[{ label: 'เนื้อหา' }, { label: 'บทความและวิดีโอ', onClick: onBack }, { label: D.isNew ? 'สร้างใหม่' : d.title }]} />
      <div className="split">
        <div className="stack">
          <Card>
            <FRow label="ประเภทเนื้อหา" required hint="เปลี่ยนประเภทได้ ช่องกรอกจะปรับตามประเภท"><Seg value={d.type} onChange={(v) => D.set('type', v)} options={[['article', 'บทความ (ข้อความ)'], ['video', 'วิดีโอ']]} /></FRow>
            <FRow label="ชื่อเนื้อหา" required><TextInput value={d.title} onChange={(v) => D.set('title', v)} maxLength={120} /></FRow>
            <FRow label="คำโปรยบนการ์ด" hint="แสดงในการ์ดหน้ารายการ ตัดที่ 3 บรรทัด"><TextArea value={d.excerpt} onChange={(v) => D.set('excerpt', v)} rows={2} maxLength={200} /></FRow>
            <FRow label={isV ? 'รูปปก (Thumbnail)' : 'รูปปก'} hint={isV ? 'ถ้าไม่ใส่ จะใช้รูปปกจาก YouTube' : 'แนะนำ 1200×630 px'}><div style={{ maxWidth: 420 }}><ImageInput value={d.cover} onChange={(v) => D.set('cover', v)} ratio="1200/630" /></div></FRow>
          </Card>
          {isV && (
            <Card title="วิดีโอ">
              <FRow label="ลิงก์วิดีโอ" required hint="รองรับ YouTube"><TextInput value={d.videoUrl} onChange={(v) => D.set('videoUrl', v)} placeholder="https://www.youtube.com/watch?v=..." icon="video" /></FRow>
              <FRow label="ช่วงเวลาสำคัญ (Video Chapters)" hint="แสดงด้านข้างวิดีโอ ผู้ใช้กดเพื่อข้ามไปช่วงนั้น">
                <Repeater items={d.chapters} onChange={(v) => D.set('chapters', v)} max={12} collapsible={false} addLabel="เพิ่มช่วงเวลา" title={(c) => `${c.time || '00:00'} ${c.title || ''}`} newItem={() => ({ time: '', label: '', title: '' })}
                  render={(c, up) => (<div className="grid3"><Field label="เวลา"><TextInput value={c.time} onChange={(v) => up({ time: v })} placeholder="02:37" /></Field><Field label="ป้ายช่วง"><TextInput value={c.label} onChange={(v) => up({ label: v })} placeholder="เข้าเนื้อหา" /></Field><Field label="หัวข้อ"><TextInput value={c.title} onChange={(v) => up({ title: v })} /></Field></div>)} />
              </FRow>
            </Card>
          )}
          <Card title="เนื้อหา">
            <FRow label="ข้อความนำ" hint="ตัวหนาด้านบนเนื้อหา"><TextArea value={d.lead} onChange={(v) => D.set('lead', v)} rows={2} maxLength={250} /></FRow>
            <FRow label={isV ? 'คำอธิบายใต้วิดีโอ' : 'เนื้อหาบทความ'} required={!isV} hint="ใส่หัวข้อ รายการ และลิงก์ในข้อความได้"><RichText value={d.body} onChange={(v) => D.set('body', v)} /></FRow>
            <FRow label="ลิงก์อ่านต่อ" hint={isV ? 'แสดงใต้วิดีโอ' : 'แสดงท้ายบทความ'}>
              <Repeater items={d.links} onChange={(v) => D.set('links', v)} max={6} collapsible={false} addLabel="เพิ่มลิงก์อ่านต่อ" title={(l) => l.label || 'ลิงก์ใหม่'} newItem={() => ({ label: '', url: '' })}
                render={(l, up) => (<div className="grid2"><Field label="ข้อความลิงก์"><TextInput value={l.label} onChange={(v) => up({ label: v })} /></Field><Field label="URL"><TextInput value={l.url} onChange={(v) => up({ url: v })} placeholder="https://" /></Field></div>)} />
            </FRow>
          </Card>
          <Card title="กล่อง CTA และเนื้อหาที่เกี่ยวข้อง">
            <FRow label="กล่อง CTA" hint={`ปุ่มในกล่องตั้งค่าที่หน้าเว็บไซต์ › หน้าบทความ`}><Toggle checked={d.ctaShow} onChange={(v) => D.set('ctaShow', v)} label="แสดงกล่อง CTA" />{d.ctaShow && <TextInput value={d.ctaHeadline} onChange={(v) => D.set('ctaHeadline', v)} placeholder={db.pages.articles.ctaDefault} maxLength={80} />}</FRow>
            <FRow label="เนื้อหาที่เกี่ยวข้อง">
              <Seg value={d.related} onChange={(v) => D.set('related', v)} options={[['auto', 'อัตโนมัติ (ประเภทเดียวกัน ล่าสุด)'], ['manual', 'เลือกเอง']]} />
              {d.related === 'manual' && db.articles.filter((a) => a.id !== d.id && statusOf(a) === 'published').map((a) => {
                const on = d.relatedIds.includes(a.id);
                return <label key={a.id} className="row small" style={{ gap: 8, flexWrap: 'nowrap', cursor: 'pointer' }}><input type="checkbox" checked={on} onChange={() => D.set('relatedIds', on ? d.relatedIds.filter((x) => x !== a.id) : [...d.relatedIds, a.id].slice(0, 3))} />{a.title}</label>;
              })}
            </FRow>
          </Card>
          <SeoEditor value={d.seo} onChange={(v) => D.set('seo', v)} fallbackTitle={d.title} path="/articles/..." />
        </div>
        <div className="side-col">
          <Card title="การเผยแพร่" pad><PublishBox status={d.status} publishAt={d.publishAt} onChange={(p) => D.setDraft((x) => ({ ...x, ...p }))} /></Card>
          <Card title="ข้อมูลเพิ่มเติม" pad>
            <div className="stack" style={{ gap: 12 }}>
              <Field label="ผู้เขียน"><TextInput value={d.author} onChange={(v) => D.set('author', v)} /></Field>
              <Toggle checked={d.pinned} onChange={(v) => D.setDraft((x) => ({ ...x, pinned: v, pinOrder: v ? 99 : 0 }))} label="ปักหมุดในยอดนิยม" />
              <div className="small muted">ยอดวิว {fmtNum(d.views)} (นับอัตโนมัติ)</div>
            </div>
          </Card>
          <Card title="ตัวอย่างการ์ด" pad><ArticleCardPreview a={{ ...d, publishAt: d.publishAt || new Date().toISOString() }} /></Card>
        </div>
      </div>
      <SaveBar dirty={D.dirty} onDiscard={D.discard} saveLabel={d.status === 'published' ? 'บันทึกและเผยแพร่' : 'บันทึก'} onSave={() => { const e = validate(); if (e) return toast(e, 'err'); onSaved(D.save()); }} />
    </>
  );
}

export { ArticleEditor, ContentArticles };
