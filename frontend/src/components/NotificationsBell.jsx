import { useState } from 'react';
import { useNotifications } from '../context/NotificationsContext';

export default function NotificationsBell() {
  const { items, unread, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <button aria-label="Notifications" onClick={() => { setOpen((o) => !o); markAllRead(); }}>
        🔔{unread ? `(${unread})` : ''}
      </button>
      {open && (
        <div style={{ position: 'absolute', right: 0, top: '120%', width: 320, maxHeight: 360, overflow: 'auto', background: '#fff', border: '1px solid #ddd', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)', zIndex: 20 }}>
          {items.length === 0 && <div style={{ padding: 12 }}>No notifications</div>}
          {items.map((n) => (
            <div key={n.id} style={{ padding: 12, borderBottom: '1px solid #eee' }}>
              <div style={{ fontSize: 12, color: '#888' }}>{n.role}</div>
              <div>{n.text}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}






