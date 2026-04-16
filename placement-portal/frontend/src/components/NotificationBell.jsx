/**
 * NotificationBell — bell icon with unread count dropdown.
 */
import { useState, useEffect, useRef } from 'react';
import { notificationsAPI } from '../api';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setIsOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  async function fetchNotifications() {
    try {
      const { data } = await notificationsAPI.getAll();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (e) { /* ignore */ }
  }

  async function markRead(id) {
    await notificationsAPI.markRead(id);
    fetchNotifications();
  }

  async function markAllRead() {
    await notificationsAPI.markAllRead();
    fetchNotifications();
  }

  const typeColors = { success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#0ea5e9' };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer', position: 'relative',
          fontSize: 20, padding: 4, color: 'var(--text-secondary)',
        }}
      >
        🔔
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: -2, right: -4,
            background: 'var(--danger)', color: '#fff',
            fontSize: 10, fontWeight: 700, borderRadius: 999,
            minWidth: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 4px',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="glass-card" style={{
          position: 'absolute', right: 0, top: 40, width: 360, maxHeight: 400,
          overflow: 'auto', zIndex: 100, padding: 0,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Notifications</span>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: 'var(--primary-light)', cursor: 'pointer', fontSize: 12 }}>
                Mark all read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)', fontSize: 13 }}>
              No notifications yet
            </div>
          ) : (
            notifications.slice(0, 15).map(n => (
              <div
                key={n.id}
                onClick={() => !n.read && markRead(n.id)}
                style={{
                  padding: '10px 16px', borderBottom: '1px solid rgba(99,102,241,0.06)',
                  cursor: n.read ? 'default' : 'pointer',
                  background: n.read ? 'transparent' : 'rgba(99, 102, 241, 0.05)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: typeColors[n.type] || typeColors.info, flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{n.title}</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0, paddingLeft: 14 }}>{n.message}</p>
                <span style={{ fontSize: 10, color: 'var(--text-secondary)', paddingLeft: 14 }}>
                  {new Date(n.created_at).toLocaleDateString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
