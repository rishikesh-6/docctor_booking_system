import React, { createContext, useState, useEffect } from 'react';
import API from '../services/api';
import { io } from 'socket.io-client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadNotifsCount, setUnreadNotifsCount] = useState(0);

  // Initialize socket
  useEffect(() => {
    const newSocket = io(window.location.origin, {
      transports: ['websocket', 'polling'],
    });
    setSocket(newSocket);

    return () => newSocket.close();
  }, []);

  // Fetch current user and set up rooms
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await API.get('/auth/me');
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));
          fetchNotifications();
        } catch (err) {
          console.error('Error loading user profile:', err);
          logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  // Join socket rooms when user or socket changes
  useEffect(() => {
    if (socket && user) {
      socket.emit('join_user_room', user._id);
      if (user.role === 'doctor' && user.doctorId) {
        socket.emit('join_doctor_room', user.doctorId);
      }

      // Listen for notifications
      socket.on('new_notification', (notif) => {
        setNotifications((prev) => [notif, ...prev]);
        setUnreadNotifsCount((prev) => prev + 1);
      });

      socket.on('notification_update', (notif) => {
        setNotifications((prev) => [notif, ...prev]);
        setUnreadNotifsCount((prev) => prev + 1);
      });

      socket.on('new_appointment', (appt) => {
        // Can trigger alert or badge
        console.log('Realtime new appointment received:', appt);
      });
    }

    return () => {
      if (socket) {
        socket.off('new_notification');
        socket.off('notification_update');
        socket.off('new_appointment');
      }
    };
  }, [socket, user]);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data.data);
      setUnreadNotifsCount(res.data.unreadCount);
    } catch (err) {
      console.error(err);
    }
  };

  const login = async (email, password) => {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    fetchNotifications();
    return res.data;
  };

  const register = async (userData) => {
    const res = await API.post('/auth/register', userData);
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setNotifications([]);
    setUnreadNotifsCount(0);
  };

  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        socket,
        notifications,
        unreadNotifsCount,
        fetchNotifications,
        setNotifications,
        setUnreadNotifsCount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
