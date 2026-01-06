import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api';
import { useAuth } from './AuthContext';

const NotificationsContext = createContext(null);

export function NotificationsProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const snapshot = useRef({});

  useEffect(() => {
    if (!user) {
      setItems([]); setUnread(0); snapshot.current = {}; return;
    }
    let mounted = true;
    async function poll() {
      try {
        // Guest view: detect status changes in user's bookings via listings' myBookingStatus if present
        const listingsResp = await api.getListings();
        const allListings = listingsResp.listings || [];

        const now = Date.now();
        const newItems = [];

        for (const l of allListings) {
          // Guest-side change
          if (l.myBookingStatus) {
            const key = `guest-${l.id}`;
            const prev = snapshot.current[key];
            if (prev && prev !== l.myBookingStatus) {
              newItems.push({ id: `${key}-${now}`, role: 'Guest', text: `Your booking for "${l.title}" is now ${l.myBookingStatus}.`, ts: now });
            }
            snapshot.current[key] = l.myBookingStatus;
          }
        }

        // Host view: for each hosted listing, fetch booking requests and detect new ones or status changes
        const mine = allListings.filter((l) => l.owner === true || l.isMine);
        for (const l of mine) {
          try {
            const { bookings = [] } = await api.getBookingsForListing(l.id);
            for (const b of bookings) {
              const key = `host-${l.id}-${b.id}`;
              const prev = snapshot.current[key];
              const status = b.status;
              if (!prev) {
                newItems.push({ id: `${key}-${now}`, role: 'Host', text: `New booking request for "${l.title}" (${b.dateRange?.start} → ${b.dateRange?.end}).`, ts: now });
              } else if (prev !== status) {
                newItems.push({ id: `${key}-${now}`, role: 'Host', text: `Booking #${b.id} on "${l.title}" is now ${status}.`, ts: now });
              }
              snapshot.current[key] = status;
            }
          } catch (_) { /* ignore */ }
        }

        if (mounted && newItems.length) {
          setItems((prev) => [...newItems, ...prev].slice(0, 100));
          setUnread((u) => u + newItems.length);
        }
      } catch (_) {
        // ignore network errors
      }
    }

    const id = setInterval(poll, 3000);
    poll();
    return () => { mounted = false; clearInterval(id); };
  }, [user]);

  const value = useMemo(() => ({
    items,
    unread,
    markAllRead: () => setUnread(0),
  }), [items, unread]);

  return (
    <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationsProvider');
  return ctx;
}






