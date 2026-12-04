import React, { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/layout';
import { makeSeed } from '../data/seed';
import { clone, cx, getPath, setPath, uid } from '../lib/utils';

/* ================= store ================= */
const LS_KEY = 'compass-admin-proto-v5';
const Store = createContext(null);
const useStore = () => useContext(Store);

function loadDb() {
  try { const raw = localStorage.getItem(LS_KEY); if (raw) { const d = JSON.parse(raw); if (d && d.version === 5) return d; } } catch (e) {}
  return makeSeed();
}

function StoreProvider({ children }) {
  const [db, setDb] = useState(loadDb);
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const dirtyRef = useRef(false);
  const saveTimer = useRef(null);

  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try { localStorage.setItem(LS_KEY, JSON.stringify(db)); } catch (e) { /* storage full or blocked: keep in memory */ }
    }, 300);
  }, [db]);

  const toast = useCallback((msg, kind = 'ok') => {
    const id = uid();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);
  const log = (d, where, action) => ({ ...d, history: [{ id: uid(), at: new Date().toISOString(), who: 'Super Admin', where, action }, ...(d.history || [])].slice(0, 200) });
  const update = useCallback((path, value, where, action = 'บันทึกการแก้ไข') => {
    setDb((d) => { let n = setPath(d, path, value); if (where) n = log(n, where, action); return n; });
  }, []);
  const mutate = useCallback((fn, where, action) => { setDb((d) => { let n = fn(d); if (where) n = log(n, where, action); return n; }); }, []);
  const confirm = useCallback((opts) => new Promise((res) => setDialog({ ...opts, res })), []);
  const reset = () => { const s = makeSeed(); setDb(s); try { localStorage.removeItem(LS_KEY); } catch (e) {} };

  const api = { db, update, mutate, toast, confirm, dirtyRef, reset };
  return (
    <Store.Provider value={api}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={cx('toast', t.kind === 'err' && 'err')}><Icon name={t.kind === 'err' ? 'info' : 'check'} size={16} />{t.msg}</div>)}
      </div>
      {dialog && (
        <Modal title={dialog.title} onClose={() => { dialog.res(false); setDialog(null); }}
          footer={<>
            <button className="btn" onClick={() => { dialog.res(false); setDialog(null); }}>{dialog.cancelLabel || 'ยกเลิก'}</button>
            <button className={cx('btn', dialog.danger ? 'danger' : 'primary')} style={dialog.danger ? { background: 'var(--danger)', color: '#fff', borderColor: 'var(--danger)' } : null}
              onClick={() => { dialog.res(true); setDialog(null); }} autoFocus>{dialog.okLabel || 'ยืนยัน'}</button>
          </>}>
          <div style={{ color: 'var(--text)' }}>{dialog.message}</div>
        </Modal>
      )}
    </Store.Provider>
  );
}

/* draft editing with save bar */
function useDraft(path, where) {
  const { db, update, dirtyRef, toast } = useStore();
  const src = getPath(db, path);
  const srcJson = JSON.stringify(src);
  const [draft, setDraft] = useState(() => clone(src));
  useEffect(() => { setDraft(clone(src)); /* eslint-disable-next-line */ }, [path]);
  const dirty = JSON.stringify(draft) !== srcJson;
  useEffect(() => { dirtyRef.current = dirty; }, [dirty]);
  useEffect(() => () => { dirtyRef.current = false; }, []);
  const set = (p, v) => setDraft((d) => setPath(d, p, typeof v === 'function' ? v(getPath(d, p)) : v));
  const save = (action) => { update(path, draft, where, action || 'บันทึกการแก้ไข'); toast('บันทึกแล้ว'); };
  const discard = () => setDraft(clone(src));
  return { draft, set, setDraft, dirty, save, discard };
}

export { LS_KEY, Store, StoreProvider, loadDb, useDraft, useStore };
