import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { clone, getPath, setPath, statusOf, uid } from '../lib/utils';
import { useStore } from './store';

/* ================= navigation context ================= */
const NavCtx = createContext(() => {});
const useNav = () => useContext(NavCtx);
let pendingTab = null; // lets one page open another page on a specific tab
const setPendingTab = (t) => { pendingTab = t; };
const takeTab = (fallback) => { const t = pendingTab; pendingTab = null; return t || fallback; };

/* helpers that read live data */
const popularArticles = (articles, type = 'all') => {
  const pub = articles.filter((a) => statusOf(a) === 'published' && (type === 'all' || a.type === type));
  const pinned = pub.filter((a) => a.pinned).sort((a, b) => (a.pinOrder || 0) - (b.pinOrder || 0));
  const rest = pub.filter((a) => !a.pinned).sort((a, b) => b.views - a.views);
  return [...pinned, ...rest];
};
const latestArticles = (articles, type = 'all') => articles.filter((a) => statusOf(a) === 'published' && (type === 'all' || a.type === type)).sort((a, b) => new Date(b.publishAt) - new Date(a.publishAt));
const minPrice = (list) => { const p = list.map((x) => Number(x.price)).filter((x) => !isNaN(x)); return p.length ? Math.min(...p) : null; };

function useItemDraft(coll, id, where, factory, label = (x) => x.title || x.name) {
  const { db, mutate, toast, dirtyRef } = useStore();
  const isNew = id === 'new';
  const src = isNew ? null : db[coll].find((x) => x.id === id);
  const [draft, setDraft] = useState(() => (isNew ? { id: uid(), ...factory() } : clone(src)));
  const initRef = useRef(JSON.stringify(draft));
  const [saved, setSaved] = useState(!isNew);
  const base = saved && src ? JSON.stringify(src) : initRef.current;
  const dirty = JSON.stringify(draft) !== base;
  useEffect(() => { dirtyRef.current = dirty; }, [dirty]);
  useEffect(() => () => { dirtyRef.current = false; }, []);
  const set = (p, v) => setDraft((d) => setPath(d, p, typeof v === 'function' ? v(getPath(d, p)) : v));
  const save = () => {
    const exists = db[coll].some((x) => x.id === draft.id);
    mutate((d) => ({ ...d, [coll]: exists ? d[coll].map((x) => (x.id === draft.id ? draft : x)) : [draft, ...d[coll]] }), where, (exists ? 'แก้ไข' : 'เพิ่ม') + ` “${label(draft) || 'รายการใหม่'}”`);
    toast(exists ? 'บันทึกแล้ว' : 'เพิ่มรายการแล้ว'); setSaved(true); initRef.current = JSON.stringify(draft);
    return draft.id;
  };
  const discard = () => setDraft(src ? clone(src) : JSON.parse(initRef.current));
  return { draft, set, setDraft, dirty, save, discard, isNew: !db[coll].some((x) => x.id === draft.id) };
}
function useDeleter(coll, where, label = (x) => x.title || x.name) {
  const { mutate, confirm, toast } = useStore();
  return async (item, after) => {
    if (await confirm({ title: 'ลบรายการนี้?', message: `“${label(item)}” จะถูกลบออกจากระบบ และไม่แสดงบนหน้าเว็บอีก`, okLabel: 'ลบ', danger: true })) {
      mutate((d) => ({ ...d, [coll]: d[coll].filter((x) => x.id !== item.id) }), where, `ลบ “${label(item)}”`); toast('ลบแล้ว'); after && after();
    }
  };
}

export { NavCtx, latestArticles, minPrice, pendingTab, popularArticles, setPendingTab, takeTab, useDeleter, useItemDraft, useNav };
