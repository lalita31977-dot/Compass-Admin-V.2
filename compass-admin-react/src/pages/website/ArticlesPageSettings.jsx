import React, { useState } from 'react';
import { CtaList } from '../../components/BannerEditor';
import { HistoryButton } from '../../components/History';
import { Icon } from '../../components/Icon';
import { SeoEditor } from '../../components/SeoEditor';
import { ImageInput, Select, TextInput, Toggle } from '../../components/inputs';
import { Callout, Card, FRow, PageHeader, SaveBar, Tabs } from '../../components/layout';
import { useNav } from '../../store/navigation';
import { useDraft } from '../../store/store';

/* ================= หน้าบทความ ================= */
function PageArticlesSettings() {
  const go = useNav();
  const D = useDraft('pages.articles', 'หน้าเว็บไซต์ › หน้าบทความ');
  const d = D.draft; const [tab, setTab] = useState('banner');
  return (
    <>
      <PageHeader title="หน้าบทความ" desc="ตั้งค่าหน้ารวมบทความและวิดีโอ ส่วนตัวเนื้อหาจัดการที่เมนูเนื้อหา › บทความและวิดีโอ"
        crumbs={[{ label: 'จัดการหน้าเว็บไซต์' }, { label: 'หน้าบทความ' }]} actions={<><button className="btn" onClick={() => go('content-articles')}><Icon name="doc" size={16} />จัดการบทความและวิดีโอ</button><HistoryButton filter="หน้าเว็บไซต์ › หน้าบทความ" /></>} />
      <Callout><span className="ct">ตัวบทความและวิดีโอ เพิ่ม ลบ แก้ไขได้ที่เมนู เนื้อหา › บทความและวิดีโอ</span></Callout>
      <div style={{ height: 14 }} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: 'banner', label: 'แบนเนอร์' }, { key: 'sections', label: 'ส่วนต่างๆ ในหน้า' }, { key: 'detail', label: 'หน้ารายละเอียด' }, { key: 'seo', label: 'SEO' }]} />
      {tab === 'banner' && (
        <Card>
          <FRow label="หัวข้อแบนเนอร์" required><TextInput value={d.bannerTitle} onChange={(v) => D.set('bannerTitle', v)} maxLength={50} /></FRow>
          <FRow label="ภาพประกอบ" hint="แสดงด้านซ้ายของหัวข้อ · PNG พื้นใส 400×300 px"><div style={{ maxWidth: 280 }}><ImageInput value={d.bannerImage} onChange={(v) => D.set('bannerImage', v)} ratio="4/3" /></div></FRow>
        </Card>
      )}
      {tab === 'sections' && (
        <div className="stack">
          <Card title="บทความและวิดีโอที่ดูล่าสุด" desc="แสดงเนื้อหาที่ผู้ใช้คนนั้นเพิ่งเปิดดู ระบบจำไว้ในเบราว์เซอร์ของผู้ใช้ แอดมินไม่ต้องเลือกเนื้อหา">
            <FRow label="แสดงส่วนนี้" hint="ถ้าผู้ใช้ยังไม่เคยดูเนื้อหาใด ส่วนนี้จะไม่แสดง"><Toggle checked={d.recentShow} onChange={(v) => D.set('recentShow', v)} label="แสดง" /></FRow>
            <FRow label="หัวข้อ"><TextInput value={d.recentTitle} onChange={(v) => D.set('recentTitle', v)} maxLength={50} /></FRow>
            <FRow label="จำนวนที่แสดง"><Select value={d.recentCount} onChange={(v) => D.set('recentCount', Number(v))} options={[3, 6].map((n) => [n, n + ' รายการ'])} style={{ maxWidth: 160 }} /></FRow>
          </Card>
          <Card title="บทความแนะแนว" desc="แสดงบทความล่าสุด พร้อมปุ่มดูทั้งหมด">
            <FRow label="แสดงส่วนนี้"><Toggle checked={d.articleShow} onChange={(v) => D.set('articleShow', v)} label="แสดง" /></FRow>
            <FRow label="หัวข้อบนหน้ารวม"><TextInput value={d.articleTitle} onChange={(v) => D.set('articleTitle', v)} maxLength={50} /></FRow>
            <FRow label="หัวข้อหน้าดูทั้งหมด"><TextInput value={d.articleListTitle} onChange={(v) => D.set('articleListTitle', v)} maxLength={50} /></FRow>
          </Card>
          <Card title="วิดีโอแนะแนว" desc="แสดงวิดีโอล่าสุด พร้อมปุ่มดูทั้งหมด">
            <FRow label="แสดงส่วนนี้"><Toggle checked={d.videoShow} onChange={(v) => D.set('videoShow', v)} label="แสดง" /></FRow>
            <FRow label="หัวข้อบนหน้ารวม"><TextInput value={d.videoTitle} onChange={(v) => D.set('videoTitle', v)} maxLength={50} /></FRow>
            <FRow label="หัวข้อหน้าดูทั้งหมด"><TextInput value={d.videoListTitle} onChange={(v) => D.set('videoListTitle', v)} maxLength={50} /></FRow>
          </Card>
          <Card>
            <FRow label="จำนวนต่อส่วน (บทความ / วิดีโอ)"><Select value={d.sectionCount} onChange={(v) => D.set('sectionCount', Number(v))} options={[3, 6].map((n) => [n, n + ' รายการ'])} style={{ maxWidth: 160 }} /></FRow>
            <FRow label="หน้าดูทั้งหมด" hint="มีช่องค้นหาชื่อ และเรียงจากใหม่สุด–เก่าสุด หรือเก่าสุด–ใหม่สุด (ระบบทำให้อัตโนมัติ)"><span className="muted small">ไม่มีค่าให้ตั้ง</span></FRow>
          </Card>
        </div>
      )}
      {tab === 'detail' && (
        <Card>
          <FRow label="หัวข้อเนื้อหาที่เกี่ยวข้อง"><TextInput value={d.relatedTitle} onChange={(v) => D.set('relatedTitle', v)} maxLength={50} /></FRow>
          <FRow label="จำนวนเนื้อหาที่เกี่ยวข้อง"><Select value={d.relatedCount} onChange={(v) => D.set('relatedCount', Number(v))} options={[3, 6].map((n) => [n, n + ' รายการ'])} style={{ maxWidth: 160 }} /></FRow>
          <FRow label="ข้อความกล่อง CTA เริ่มต้น" hint="ใช้เมื่อบทความไม่ได้กำหนดข้อความเอง"><TextInput value={d.ctaDefault} onChange={(v) => D.set('ctaDefault', v)} maxLength={80} /></FRow>
          <FRow label="ปุ่มในกล่อง CTA" hint="ใช้ร่วมกันทุกบทความและวิดีโอ"><CtaList items={d.ctaButtons} onChange={(v) => D.set('ctaButtons', v)} max={2} /></FRow>
        </Card>
      )}
      {tab === 'seo' && <SeoEditor value={d.seo} onChange={(v) => D.set('seo', v)} fallbackTitle="บทความและวิดีโอ" path="/articles" />}
      <SaveBar dirty={D.dirty} onSave={() => D.save()} onDiscard={D.discard} />
    </>
  );
}

export { PageArticlesSettings };
