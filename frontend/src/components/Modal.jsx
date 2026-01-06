import { useEffect, useRef } from 'react';

export default function Modal({ open, onClose, title, children }) {
  const firstBtnRef = useRef(null);
  const previouslyFocused = useRef(null);
  useEffect(() => {
    if (open) {
      previouslyFocused.current = document.activeElement;
      setTimeout(() => firstBtnRef.current?.focus(), 0);
      const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
  }, [open, onClose]);
  useEffect(() => {
    return () => { previouslyFocused.current?.focus?.(); };
  }, []);
  if (!open) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={title} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'grid', placeItems: 'center', zIndex: 1000 }} onClick={onClose}>
      <div style={{ background: '#fff', padding: 16, borderRadius: 8, width: 'min(90vw, 720px)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <h3 style={{ margin: 0, flex: 1 }}>{title}</h3>
          <button ref={firstBtnRef} onClick={onClose} aria-label="Close dialog">✕</button>
        </div>
        <div style={{ marginTop: 12 }}>
          {children}
        </div>
      </div>
    </div>
  );
}


