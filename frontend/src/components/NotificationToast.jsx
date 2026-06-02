// =============================================================
// Toast Notification Component
// =============================================================

import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle2, Info, Bell } from 'lucide-react';
import { useEmergency } from '../data/emergencyStore';
import './NotificationToast.css';

export default function NotificationToast() {
  const { state, dispatch } = useEmergency();
  const visibleNotifs = state.notifications.slice(0, 3);

  function dismiss(id) {
    dispatch({ type: 'DISMISS_NOTIFICATION', payload: id });
  }

  function getIcon(type) {
    switch (type) {
      case 'danger': return <AlertTriangle size={16} />;
      case 'success': return <CheckCircle2 size={16} />;
      case 'info': return <Info size={16} />;
      default: return <Bell size={16} />;
    }
  }

  return (
    <div className="toast-container">
      <AnimatePresence>
        {visibleNotifs.map((notif) => (
          <motion.div
            key={notif.id}
            className={`toast toast-${notif.type}`}
            initial={{ opacity: 0, x: 100, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          >
            <div className={`toast-icon-wrapper toast-icon-${notif.type}`}>
              {getIcon(notif.type)}
            </div>
            <div className="toast-content">
              <span className="toast-title">{notif.title}</span>
              <p className="toast-message">{notif.message?.slice(0, 80)}</p>
            </div>
            <button className="toast-close" onClick={() => dismiss(notif.id)}>
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
