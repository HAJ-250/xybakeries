import React, { createContext, useEffect, useState, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [liveAlert, setLiveAlert] = useState(null);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Connect to WebSocket server
    const newSocket = io('http://localhost:5000', {
      transports: ['websocket'],
      upgrade: false
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('[SocketClient] Connected to server as ID:', newSocket.id);

      // Join private user room
      newSocket.emit('join_room', `user_${user.id}`);

      // If user is part of the staff, join the staff room
      if (['Admin', 'Sales Manager', 'Inventory Manager', 'Delivery Staff'].includes(user.role)) {
        newSocket.emit('join_room', 'staff_channel');
        console.log('[SocketClient] Staff user joined staff_channel');
      }
    });

    // Listen for custom notifications
    newSocket.on('new_notification', (notif) => {
      setNotifications((prev) => [notif, ...prev].slice(0, 20)); // Limit to recent 20
      setLiveAlert(notif);
      
      // Auto-clear alert banner after 5s
      setTimeout(() => {
        setLiveAlert((curr) => curr === notif ? null : curr);
      }, 5000);
    });

    // Listen for low stock broadcasts
    newSocket.on('low_stock_warning', (warning) => {
      const notif = {
        message: warning.message,
        type: 'Stock',
        createdAt: new Date()
      };
      setNotifications((prev) => [notif, ...prev].slice(0, 20));
      setLiveAlert(notif);

      setTimeout(() => {
        setLiveAlert((curr) => curr?.message === warning.message ? null : curr);
      }, 6000);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <SocketContext.Provider value={{ socket, notifications, liveAlert, clearNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};
