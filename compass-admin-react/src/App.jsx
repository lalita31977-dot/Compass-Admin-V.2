import React, { useState, useEffect, useCallback } from 'react';
import { Icon } from './components/Icon';
import { NotificationBell } from './components/NotificationBell';
import { cx } from './lib/utils';
import { Branches } from './pages/Branches';
import { LATER, Later } from './pages/Later';
import { SiteConfig } from './pages/SiteConfig';
import { UpgradeRules } from './pages/UpgradeRules';
import { ConsultList } from './pages/addons/Consult';
import { WorkshopList, WorkshopOptions } from './pages/addons/Workshop';
import { ActivityLog, AdminUsers, Roles } from './pages/admin/AdminAndRoles';
import { ContentArticles } from './pages/content/Articles';
import { ContentFaq } from './pages/content/Faq';
import { ContentQuiz } from './pages/content/Quiz';
import { ContentReviews } from './pages/content/Reviews';
import { Dashboard } from './pages/dashboard/Dashboard';
import { CompareTable } from './pages/products/CompareTable';
import { ProductCompass } from './pages/products/CompassPackages';
import { PageAbout } from './pages/website/AboutPage';
import { PageArticlesSettings } from './pages/website/ArticlesPageSettings';
import { PageContact } from './pages/website/ContactPage';
import { PageFaqSettings } from './pages/website/FaqPageSettings';
import { HeaderFooter } from './pages/website/HeaderFooter';
import { PageHome } from './pages/website/HomePage';
import { Policies } from './pages/website/Policies';
import { PageServices } from './pages/website/ServicesPage';
import { SharedBlocks } from './pages/website/SharedBlocks';
import { NavCtx } from './store/navigation';
import { useStore } from './store/store';

/* ================= menu ================= */
const MENU = [
  { key: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { label: 'จัดการหน้าเว็บไซต์', icon: 'web', children: [
    { key: 'page-home', label: 'หน้า Home' }, { key: 'page-about', label: 'รู้จัก Compass' }, { key: 'page-services', label: 'หน้าบริการทั้งหมด' },
    { key: 'page-articles', label: 'หน้าบทความ' }, { key: 'page-faq', label: 'หน้าคำถามที่พบบ่อย' }, { key: 'page-contact', label: 'ติดต่อเรา', count: (db) => db.inquiries.filter((i) => i.status === 'new').length },
    { key: 'shared-blocks', label: 'ส่วนที่ใช้ร่วมกัน' }, { key: 'header-footer', label: 'Header / Navigation / Footer' }, { key: 'policies', label: 'เงื่อนไขและนโยบาย' },
  ] },
  { label: 'จัดการสินค้าและบริการ', icon: 'pkg', children: [{ key: 'product-compass', label: 'แพ็กเกจ Compass' }, { key: 'compare-table', label: 'ตารางเปรียบเทียบ' }] },
  { key: 'orders', label: 'คำสั่งซื้อและชำระเงิน', icon: 'cart', later: true },
  { key: 'purchase-history', label: 'ประวัติการซื้อ', icon: 'history', later: true },
  { label: 'นัดหมายและสาขา', icon: 'calendar', children: [{ key: 'branches', label: 'สาขา' }, { key: 'appointments', label: 'นัดหมาย', later: true }] },
  { label: 'บริการเสริม', icon: 'chat', children: [{ key: 'consult', label: 'Consult' }, { key: 'workshop', label: 'Workshop' }, { key: 'workshop-options', label: 'ตัวเลือกของ Workshop' }, { key: 'bookings', label: 'การจองบริการเสริม', later: true }] },
  { key: 'members', label: 'สมาชิก', icon: 'users', later: true },
  { key: 'my-package', label: 'สิทธิ์สินค้า (My Package)', icon: 'pkgcheck', later: true },
  { key: 'exam-bank', label: 'คลังข้อสอบ / Assignment', icon: 'clipboard', later: true },
  { key: 'upgrade-rules', label: 'แผนและการอัปเกรด', icon: 'upgrade' },
  { label: 'เนื้อหา', icon: 'doc', children: [{ key: 'content-articles', label: 'บทความและวิดีโอ' }, { key: 'content-faq', label: 'คำถามที่พบบ่อย' }, { key: 'content-reviews', label: 'เสียงยืนยัน' }, { key: 'content-quiz', label: 'แบบประเมินด่วน' }] },
  { key: 'site-config', label: 'ตั้งค่าเว็บ', icon: 'gear' },
  { label: 'แอดมินและสิทธิ์', icon: 'shield', children: [{ key: 'admin-users', label: 'ผู้ดูแลระบบ' }, { key: 'roles', label: 'บทบาทและสิทธิ์' }, { key: 'activity-log', label: 'บันทึกกิจกรรม' }] },
];
const ROUTES = {
  dashboard: Dashboard, 'page-home': PageHome, 'page-about': PageAbout, 'page-services': PageServices, 'page-articles': PageArticlesSettings,
  'page-faq': PageFaqSettings, 'page-contact': PageContact, 'shared-blocks': SharedBlocks, 'header-footer': HeaderFooter, policies: Policies,
  'product-compass': ProductCompass, 'compare-table': CompareTable, branches: Branches, consult: ConsultList, workshop: WorkshopList,
  'workshop-options': WorkshopOptions, 'upgrade-rules': UpgradeRules, 'content-articles': ContentArticles, 'content-faq': ContentFaq,
  'content-reviews': ContentReviews, 'content-quiz': ContentQuiz, 'site-config': SiteConfig,
  'admin-users': AdminUsers, roles: Roles, 'activity-log': ActivityLog,
};
const parentOf = (key) => MENU.find((m) => m.children && m.children.some((c) => c.key === key));

function Sidebar({ route, go, show, onClose }) {
  const { db } = useStore();
  const [open, setOpen] = useState(() => { const p = parentOf(route); return p ? { [p.label]: true } : { 'จัดการหน้าเว็บไซต์': true }; });
  useEffect(() => { const p = parentOf(route); if (p) setOpen((o) => ({ ...o, [p.label]: true })); }, [route]);
  return (
    <nav className={cx('side', show && 'show')} aria-label="เมนูหลัก">
      <div className="side-brand"><span className="mark"><Icon name="compass" size={18} /></span>Compass Admin</div>
      <div className="side-scroll">
        {MENU.map((m) => m.children ? (
          <div key={m.label}>
            <button className={cx('nav-item', open[m.label] && 'open')} aria-expanded={!!open[m.label]} onClick={() => setOpen((o) => ({ ...o, [m.label]: !o[m.label] }))}>
              <Icon name={m.icon} className="ic" /><span className="lbl">{m.label}</span><Icon name="chevD" size={16} className="chev" />
            </button>
            {open[m.label] && (
              <div className="nav-sub">
                {m.children.map((c) => { const n = c.count ? c.count(db) : 0; return (
                  <button key={c.key} className={cx('nav-item', route === c.key && 'active')} aria-current={route === c.key ? 'page' : undefined} onClick={() => { go(c.key); onClose(); }}>
                    <span className="lbl">{c.label}</span>{c.later && <span className="nav-tag">รอดีไซน์</span>}{n > 0 && <span className="nav-count">{n}</span>}
                  </button>
                ); })}
              </div>
            )}
          </div>
        ) : (
          <button key={m.key} className={cx('nav-item', route === m.key && 'active')} aria-current={route === m.key ? 'page' : undefined} onClick={() => { go(m.key); onClose(); }}>
            <Icon name={m.icon} className="ic" /><span className="lbl">{m.label}</span>{m.later && <span className="nav-tag">รอดีไซน์</span>}
          </button>
        ))}
      </div>
    </nav>
  );
}

function App() {
  const { dirtyRef, confirm } = useStore();
  const valid = (r) => ROUTES[r] || LATER[r];
  const initial = () => { const h = (location.hash || '').slice(1); return valid(h) ? h : 'dashboard'; };
  const [route, setRoute] = useState(initial);
  const [nonce, setNonce] = useState(0);
  const [side, setSide] = useState(false);
  const go = useCallback(async (to) => {
    if (dirtyRef.current) {
      const ok = await confirm({ title: 'ออกจากหน้านี้?', message: 'มีการแก้ไขที่ยังไม่บันทึก ถ้าออกตอนนี้การแก้ไขจะหายไป', okLabel: 'ออกโดยไม่บันทึก', cancelLabel: 'อยู่ต่อ', danger: true });
      if (!ok) return;
      dirtyRef.current = false;
    }
    setRoute(to); setNonce((n) => n + 1);
    try { if (location.hash.slice(1) !== to) history.replaceState(null, '', '#' + to); } catch (e) { location.hash = to; }
    window.scrollTo(0, 0);
  }, []);
  useEffect(() => {
    const h = () => { const r = location.hash.slice(1); if (valid(r) && r !== route) { setRoute(r); setNonce((n) => n + 1); } };
    window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h);
  }, [route]);
  const Page = ROUTES[route];
  return (
    <NavCtx.Provider value={go}>
      <div className="shell">
        <Sidebar route={route} go={go} show={side} onClose={() => setSide(false)} />
        {side && <div style={{ position: 'fixed', inset: 0, zIndex: 39 }} onClick={() => setSide(false)} />}
        <div className="main">
          <header className="top">
            <button className="btn icon ghost burger" aria-label="เปิดเมนู" onClick={() => setSide(true)}><Icon name="menu" /></button>
            <span className="proto-note"><Icon name="info" size={14} />Prototype: การแก้ไขบันทึกไว้ในเบราว์เซอร์นี้เท่านั้น</span>
            <span className="spacer" />
            <NotificationBell />
            <div className="who"><div className="avatar">S</div><div><b>Super Admin</b><small>superadmin@compass.com</small></div></div>
          </header>
          <main className="content" key={route + nonce}>
            {Page ? <Page /> : <Later k={route} />}
          </main>
        </div>
      </div>
    </NavCtx.Provider>
  );
}

export { App, MENU, ROUTES, Sidebar, parentOf };
export default App;
