import React, { useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { FaBell, FaCheck, FaCalendarCheck, FaTimesCircle, FaInfoCircle } from 'react-icons/fa';

const NotificationPage = () => {
  const { notifications, setNotifications, setUnreadNotifsCount } = useContext(AuthContext);

  const handleMarkAllRead = async () => {
    try {
      await API.put('/notifications/read-all');
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setUnreadNotifsCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications(
        notifications.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadNotifsCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">Notifications</h1>
            <p className="text-slate-500 text-xs mt-1">Real-time alerts on bookings and schedule changes.</p>
          </div>

          <button
            onClick={handleMarkAllRead}
            className="text-xs font-bold text-teal-600 hover:text-teal-700 bg-teal-50 px-3.5 py-2 rounded-xl border border-teal-100 transition-all flex items-center gap-1.5"
          >
            <FaCheck /> Mark All Read
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <FaBell className="text-4xl text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Notifications</h3>
            <p className="text-xs text-slate-400 mt-1">You are all caught up!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <div
                key={notif._id}
                onClick={() => !notif.isRead && handleMarkSingleRead(notif._id)}
                className={`p-5 rounded-2xl border transition-all flex items-start gap-4 cursor-pointer ${
                  notif.isRead
                    ? 'bg-white border-slate-200 text-slate-600'
                    : 'bg-teal-50/70 border-teal-200 text-slate-900 shadow-sm'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-base ${
                    notif.type === 'appointment_booked' || notif.type === 'appointment_confirmed'
                      ? 'bg-teal-500 text-white'
                      : notif.type === 'appointment_cancelled'
                      ? 'bg-rose-500 text-white'
                      : 'bg-blue-500 text-white'
                  }`}
                >
                  {notif.type === 'appointment_cancelled' ? (
                    <FaTimesCircle />
                  ) : (
                    <FaCalendarCheck />
                  )}
                </div>

                <div className="flex-1 text-xs">
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-bold text-sm text-slate-900">{notif.title}</h4>
                    <span className="text-[10px] text-slate-400">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{notif.message}</p>
                </div>

                {!notif.isRead && (
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-600 mt-2 flex-shrink-0"></span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPage;
