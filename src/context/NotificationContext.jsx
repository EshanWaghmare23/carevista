import React, { createContext, useContext, useState, useEffect } from 'react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([
    {
      id: 'notif-1',
      title: 'Iron Supplement Reminder',
      message: 'Scheduled dose at 08:30 AM with citrus water.',
      type: 'medicine',
      timestamp: 'Today, 08:30 AM',
      read: false
    },
    {
      id: 'notif-2',
      title: 'Doctor Instruction Pending',
      message: 'Complete your 30-minute brisk walk today.',
      type: 'instruction',
      timestamp: 'Today, 10:00 AM',
      read: false
    },
    {
      id: 'notif-3',
      title: 'Medical Report Analyzed',
      message: 'CBC & Lipid Profile explanation is ready to view.',
      type: 'report',
      timestamp: 'Yesterday',
      read: true
    }
  ]);

  const [toasts, setToasts] = useState([]);

  // Trigger toast alert
  const showToast = (message, type = 'info', title = '') => {
    const id = 'toast-' + Date.now();
    const newToast = { id, message, type, title };
    setToasts(prev => [...prev, newToast]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const addNotification = ({ title, message, type = 'info' }) => {
    const newNotif = {
      id: 'notif-' + Date.now(),
      title,
      message,
      type,
      timestamp: 'Just now',
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
    showToast(message, type, title);

    // Browser Notification if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body: message, icon: '/favicon.svg' });
      } catch (e) {}
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const requestBrowserPermission = async () => {
    if ('Notification' in window) {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        showToast('Browser notifications enabled for medicine reminders!', 'success', 'Notifications Active');
      }
      return perm;
    }
    return 'unsupported';
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      toasts,
      addNotification,
      showToast,
      markAllAsRead,
      removeNotification,
      requestBrowserPermission
    }}>
      {children}
      {/* Toast container floating in top right */}
      <div className="fixed top-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 transform translate-y-0 ${
              toast.type === 'success'
                ? 'bg-emerald-50/95 border-emerald-200 text-emerald-900'
                : toast.type === 'error'
                ? 'bg-rose-50/95 border-rose-200 text-rose-900'
                : toast.type === 'warning'
                ? 'bg-amber-50/95 border-amber-200 text-amber-900'
                : 'bg-white/95 border-slate-200 text-slate-800'
            }`}
          >
            {toast.title && <h4 className="font-semibold text-sm mb-1">{toast.title}</h4>}
            <p className="text-sm">{toast.message}</p>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
