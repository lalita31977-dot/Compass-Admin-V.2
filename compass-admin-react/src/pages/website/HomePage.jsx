import React, { useState } from 'react';
import { BannerEditor } from '../../components/BannerEditor';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { PageBuilder, SectionTitle } from '../../components/PageBuilder';
import { Repeater } from '../../components/Repeater';
import { SeoEditor } from '../../components/SeoEditor';
import { SharedNotice } from '../../components/SharedNotice';
import { Seg, Select, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, Field, PageHeader, SaveBar } from '../../components/layout';
import { cx, fmtDate, fmtNum } from '../../lib/utils';
import { latestArticles, popularArticles, useNav } from '../../store/navigation';
import { useDraft, useStore } from '../../store/store';

/* ================= หน้า Home ================= */
function PageHome() {
  const { db } = useStore(); const go = useNav();
  const D = useDraft('pages.home', 'หน้าเว็บไซต์ › หน้า Home');
  const [sec, setSec] = useState('hero');
  const S = D.draft.sections;
  const sections = [
    { key: 'hero', label: 'แบนเนอร์หลัก', toggle: false }, { key: 'why', label: 'ทำไม Compass ถึงแม่นยำ', kind: 'shared' },
    { key: 'path', label: 'เลือกเส้นทาง Compass', kind: 'locked' }, { key: 'roles', label: 'Compass ตอบโจทย์กับใคร', kind: 'shared' },
    { key: 'pdpa', label: 'ความปลอดภัยของข้อมูล', kind: 'shared' }, { key: 'trust', label: 'ตัวเลขความน่าเชื่อถือ', isNew: true },
    { key: 'reviews', label: 'เสียงยืนยัน + คะแนนรีวิว', kind: 'auto', isNew: true },
    { key: 'articles', label: 'ข้อมูลอื่นๆที่เป็นประโยชน์', kind: 'auto' }, { key: 'seo', label: 'SEO ของหน้า', kind: 'meta', toggle: false },
  ];
  const reviewsList = S.reviews.mode === 'auto' ? db.reviews.filter((r) => r.show).slice(0, S.reviews.limit) : S.reviews.selected.map((id) => db.reviews.find((r) => r.id === id)).filter(Boolean);
  const reviewTabs = [...new Set(db.reviews.filter((r) => r.show).map((r) => r.service))].map((sv) => [sv, db.reviews.filter((r) => r.show && r.service === sv).length]);
  const artPool = S.articles.mode === 'latest' ? latestArticles(db.articles, S.articles.type) : popularArticles(db.articles, S.articles.type);
  const artList = S.articles.mode === 'manual' ? S.articles.selected.map((id) => db.articles.find((a) => a.id === id)).filter(Boolean) : artPool.slice(0, S.articles.limit);
  return (
    <>
      <PageHeader title="หน้า Home" desc="จัดการเนื้อหาทุกส่วนบนหน้าแรกของเว็บไซต์ เลือกส่วนจากแผนผังด้านซ้ายเพื่อแก้ไข" crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'หน้า Home' }]} actions={<HistoryButton filter="หน้าเว็บไซต์ › หน้า Home" />} />
      <PageBuilder sections={sections} active={sec} onSelect={setSec} getShow={(k) => (S[k] ? S[k].show : true)} setShow={(k, v) => D.set(`sections.${k}.show`, v)}>
        {sec === 'hero' && <><SectionTitle title="แบนเนอร์หลัก" desc="ส่วนแรกที่ผู้ใช้เห็นเมื่อเข้าเว็บ" /><BannerEditor value={D.draft.hero} onChange={(v) => D.set('hero', v)} /></>}
        {['why', 'roles', 'pdpa'].includes(sec) && <SharedNotice which={sec} pageName="หน้า Home" show={S[sec].show} onShow={(v) => D.set(`sections.${sec}.show`, v)} />}
        {sec === 'trust' && (
          <>
            <SectionTitle title="ตัวเลขความน่าเชื่อถือ" desc="แถบตัวเลขเหนือส่วนรีวิว เช่น จำนวนผู้ใช้ ประสบการณ์ (มีใน Design B และ C)" />
            <Card>
              <FRow label="แสดงส่วนนี้" hint="Design A ไม่มีส่วนนี้ ปิดได้ถ้าเลือกใช้ Design A"><Toggle checked={S.trust.show} onChange={(v) => D.set('sections.trust.show', v)} label="แสดงบนหน้า Home" /></FRow>
              <FRow label="ตัวเลข" hint="แนะนำ 4 รายการ แสดงเป็นตาราง 2×2 ตัวเลขใส่หน่วยไปด้วยได้ เช่น 100,000+ คน">
                <Repeater items={S.trust.items} onChange={(v) => D.set('sections.trust.items', v)} max={6} min={1} collapsible={false} addLabel="เพิ่มตัวเลข" title={(x) => x.value || 'ตัวเลขใหม่'} newItem={() => ({ value: '', label: '' })}
                  render={(x, up) => (<div className="grid2"><Field label="ตัวเลข" required><TextInput value={x.value} onChange={(v) => up({ value: v })} placeholder="100,000+ คน" maxLength={20} /></Field><Field label="คำอธิบาย" required><TextInput value={x.label} onChange={(v) => up({ label: v })} placeholder="ที่ไว้ใจในระบบ Compass" maxLength={50} /></Field></div>)} />
              </FRow>
            </Card>
          </>
        )}
        {sec === 'path' && (
          <>
            <SectionTitle title="เลือกเส้นทาง Compass" desc="เข็มทิศเลือก Level และการ์ดรายละเอียดแพ็กเกจ" />
            <Card>
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.path.show} onChange={(v) => D.set('sections.path.show', v)} label="แสดงบนหน้า Home" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.path.heading} onChange={(v) => D.set('sections.path.heading', v)} maxLength={60} /></FRow>
              <FRow label="Level ที่เลือกไว้ตอนเปิดหน้า" hint="เข็มทิศจะชี้ Level นี้เป็นค่าเริ่มต้น">
                <Seg value={S.path.defaultLevel} onChange={(v) => D.set('sections.path.defaultLevel', v)} options={db.levels.map((l) => [l.id, `L${l.id} ${l.code}`])} />
              </FRow>
              <FRow label="ข้อมูลแพ็กเกจ" hint="ชื่อ ราคา คำอธิบาย และจุดเด่นในการ์ด ดึงมาจากเมนูแพ็กเกจ Compass อัตโนมัติ">
                <Callout kind="lock">จำนวน Level ล็อกไว้ที่ 4 ตามกราฟิกเข็มทิศ แก้ไขได้เฉพาะเนื้อหาของแต่ละ Level</Callout>
                <div className="grid2">
                  {db.levels.map((l) => (
                    <div key={l.id} className="card" style={{ padding: 12 }}>
                      <div className="row" style={{ gap: 8 }}><span className="badge pri">LEVEL {l.id}</span><b>{l.name}</b><span className="sp" style={{ flex: 1 }} /><b style={{ color: 'var(--brand)' }}>{fmtNum(l.price)} บาท</b></div>
                      <div className="small muted" style={{ marginTop: 6 }}>{l.cardDesc}</div>
                      <div className="small" style={{ marginTop: 6 }}>{l.highlights.map((h) => '✓ ' + h.text).join('   ')}</div>
                    </div>
                  ))}
                </div>
                <button className="btn" style={{ alignSelf: 'flex-start' }} onClick={() => go('product-compass')}><Icon name="external" size={16} />ไปแก้ไขแพ็กเกจ Compass</button>
              </FRow>
            </Card>
          </>
        )}
        {sec === 'reviews' && (
          <>
            <SectionTitle title="เสียงยืนยันจากผู้ปกครองและนักเรียน" desc="ดึงรีวิวจากเมนูเนื้อหา › เสียงยืนยัน พร้อมกล่องคะแนนรีวิวเฉลี่ย" />
            <Card title="กล่องคะแนนรีวิว" desc="ตัวเลขกรอกเอง เพราะมาจากผลสำรวจผู้ใช้ทั้งหมด ไม่ได้คำนวณจากรีวิวบนเว็บ">
              <FRow label="แสดงกล่องคะแนน"><Toggle checked={S.reviews.ratingShow} onChange={(v) => D.set('sections.reviews.ratingShow', v)} label="แสดง" /></FRow>
              {S.reviews.ratingShow && <>
                <FRow label="คะแนนเฉลี่ย" required hint="เต็ม 5">
                  <div className="grid2">
                    <Field label="คะแนน"><TextInput value={S.reviews.ratingScore} onChange={(v) => D.set('sections.reviews.ratingScore', v.replace(/[^\d.]/g, '').slice(0, 3))} placeholder="4.8" /></Field>
                    <Field label="ข้อความใต้คะแนน"><TextInput value={S.reviews.ratingCaption} onChange={(v) => D.set('sections.reviews.ratingCaption', v)} placeholder="จากผู้ใช้งานจริง 10,000+ คน" maxLength={50} /></Field>
                  </div>
                  <Field label="คำอธิบายเพิ่มเติม" help="แสดงใน Design C"><TextInput value={S.reviews.ratingSub} onChange={(v) => D.set('sections.reviews.ratingSub', v)} maxLength={80} /></Field>
                </FRow>
                <FRow label="ผลความพึงพอใจ" hint="แสดงใต้คะแนน (Design C) ใส่ได้สูงสุด 4 ข้อ">
                  <Repeater items={S.reviews.satisfaction} onChange={(v) => D.set('sections.reviews.satisfaction', v)} max={4} collapsible={false} addLabel="เพิ่มผลความพึงพอใจ" title={(x) => x.percent || 'รายการใหม่'} newItem={() => ({ percent: '', label: '' })}
                    render={(x, up) => (<div className="grid2"><Field label="ตัวเลข"><TextInput value={x.percent} onChange={(v) => up({ percent: v })} placeholder="96%" maxLength={8} /></Field><Field label="คำอธิบาย"><TextInput value={x.label} onChange={(v) => up({ label: v })} maxLength={70} /></Field></div>)} />
                </FRow>
              </>}
            </Card>
            <Card title="รายการรีวิว">
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.reviews.show} onChange={(v) => D.set('sections.reviews.show', v)} label="แสดงบนหน้า Home" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.reviews.heading} onChange={(v) => D.set('sections.reviews.heading', v)} maxLength={60} /></FRow>
              <FRow label="แท็บกรองตามบริการ" hint="สร้างแท็บให้อัตโนมัติจากบริการที่มีรีวิว พร้อมจำนวนรีวิว (Design B)">
                <Toggle checked={S.reviews.tabsShow} onChange={(v) => D.set('sections.reviews.tabsShow', v)} label="แสดงแท็บ" />
                {S.reviews.tabsShow && <div className="chips"><span className="chip on">{S.reviews.tabsAllLabel}</span>{reviewTabs.map(([sv, n]) => <span key={sv} className="chip">{sv} ({n})</span>)}</div>}
              </FRow>
              <FRow label="วิธีเลือกรีวิว">
                <Seg value={S.reviews.mode} onChange={(v) => D.set('sections.reviews.mode', v)} options={[['auto', 'ล่าสุดอัตโนมัติ'], ['manual', 'เลือกเอง']]} />
                {S.reviews.mode === 'auto' && <Field label="จำนวนที่แสดง"><Select value={S.reviews.limit} onChange={(v) => D.set('sections.reviews.limit', Number(v))} options={[3, 6, 9].map((n) => [n, n + ' รีวิว'])} style={{ maxWidth: 160 }} /></Field>}
                {S.reviews.mode === 'manual' && (
                  <div className="stack" style={{ gap: 6 }}>
                    {db.reviews.filter((r) => r.show).map((r) => {
                      const on = S.reviews.selected.includes(r.id);
                      return <label key={r.id} className="row" style={{ gap: 10, padding: 10, border: '1px solid var(--line)', borderRadius: 8, cursor: 'pointer', flexWrap: 'nowrap' }}>
                        <input type="checkbox" checked={on} onChange={() => D.set('sections.reviews.selected', on ? S.reviews.selected.filter((x) => x !== r.id) : [...S.reviews.selected, r.id])} />
                        <div style={{ minWidth: 0 }}><b>{r.name}</b> <span className="small muted">({r.relation})</span><div className="small muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.quote}</div></div>
                      </label>;
                    })}
                  </div>
                )}
              </FRow>
              <FRow label="จะแสดงบนหน้าเว็บ" hint="เรียงตามลำดับนี้">
                {reviewsList.length === 0 ? <div className="muted">ยังไม่มีรีวิวที่จะแสดง</div> : <ol style={{ margin: 0, paddingLeft: 18 }}>{reviewsList.map((r) => <li key={r.id}>{r.name} · {r.service}</li>)}</ol>}
                <button className="link-btn" onClick={() => go('content-reviews')}>จัดการรีวิวทั้งหมด</button>
              </FRow>
            </Card>
          </>
        )}
        {sec === 'articles' && (
          <>
            <SectionTitle title="ข้อมูลอื่นๆที่เป็นประโยชน์" desc="การ์ดบทความและวิดีโอ ดึงจากเมนูเนื้อหา" />
            <Card>
              <FRow label="แสดงส่วนนี้"><Toggle checked={S.articles.show} onChange={(v) => D.set('sections.articles.show', v)} label="แสดงบนหน้า Home" /></FRow>
              <FRow label="หัวข้อ" required><TextInput value={S.articles.heading} onChange={(v) => D.set('sections.articles.heading', v)} maxLength={60} /></FRow>
              <FRow label="ประเภทเนื้อหา"><Seg value={S.articles.type} onChange={(v) => D.set('sections.articles.type', v)} options={[['all', 'ทั้งหมด'], ['article', 'บทความ'], ['video', 'วิดีโอ']]} /></FRow>
              <FRow label="วิธีเลือก" hint="ยอดนิยม: เรียงตามที่ปักหมุดก่อน แล้วตามด้วยยอดวิวสูงสุด">
                <Seg value={S.articles.mode} onChange={(v) => D.set('sections.articles.mode', v)} options={[['popular', 'ยอดนิยม'], ['latest', 'ล่าสุด'], ['manual', 'เลือกเอง']]} />
                {S.articles.mode === 'manual' && (
                  <div className="stack" style={{ gap: 6 }}>
                    {latestArticles(db.articles, S.articles.type).map((a) => {
                      const on = S.articles.selected.includes(a.id); const full = !on && S.articles.selected.length >= 3;
                      return <label key={a.id} className="row" style={{ gap: 10, padding: 10, border: '1px solid var(--line)', borderRadius: 8, cursor: full ? 'not-allowed' : 'pointer', opacity: full ? .5 : 1, flexWrap: 'nowrap' }}>
                        <input type="checkbox" disabled={full} checked={on} onChange={() => D.set('sections.articles.selected', on ? S.articles.selected.filter((x) => x !== a.id) : [...S.articles.selected, a.id])} />
                        <span className={cx('badge', a.type === 'video' ? 'info' : 'pri')}>{a.type === 'video' ? 'วิดีโอ' : 'บทความ'}</span><span style={{ minWidth: 0 }}>{a.title}</span>
                      </label>;
                    })}
                    <div className="help">เลือกได้สูงสุด 3 รายการ</div>
                  </div>
                )}
              </FRow>
              <FRow label="จะแสดงบนหน้าเว็บ">
                <div className="grid3">{artList.map((a) => <ArticleCardPreview key={a.id} a={a} />)}</div>
                {artList.length === 0 && <div className="muted">ยังไม่มีเนื้อหาที่ตรงเงื่อนไข</div>}
              </FRow>
            </Card>
          </>
        )}
        {sec === 'seo' && <><Callout><span className="ct">ช่องที่เว้นว่าง ระบบใช้ค่าจาก ตั้งค่าเว็บ › SEO ทั้งเว็บ</span></Callout><div style={{ height: 12 }} /><SeoEditor value={D.draft.seo} onChange={(v) => D.set('seo', v)} fallbackTitle="หน้าแรก" path="/" /></>}
      </PageBuilder>
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}
function ArticleCardPreview({ a }) {
  return (
    <div className="pv-card">
      <div className="pv-img" style={{ background: a.type === 'video' ? '#C7E3FB' : '#FFD2C2' }}>
        {a.cover && <img src={a.cover} alt="" />}
        {a.type === 'video' && <div className="pv-play"><Icon name="play" fill size={28} /></div>}
        <span className="pv-v"><Icon name="eye" size={12} />{fmtNum(a.views)}</span>
      </div>
      <div className="pv-c"><h5>{a.title || 'ชื่อเนื้อหา'}</h5><p>{a.excerpt}</p><div className="pv-meta">{fmtDate(a.publishAt)} · โดย {a.author}</div></div>
    </div>
  );
}

export { ArticleCardPreview, PageHome };
