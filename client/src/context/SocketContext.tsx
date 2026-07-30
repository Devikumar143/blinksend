import React, { createContext, useContext, useEffect, useState } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket } from '../services/socket';
import { NotificationItem, AccessRequest } from '../types';
import { api } from '../services/api';

interface ToastMessage extends NotificationItem {
  toastId: string;
}

interface SocketContextType {
  socket: Socket;
  notifications: NotificationItem[];
  toasts: ToastMessage[];
  pendingRequests: AccessRequest[];
  dismissToast: (id: string) => void;
  respondAccessRequest: (requestId: string, approved: boolean) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket] = useState<Socket>(() => getSocket());
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pendingRequests, setPendingRequests] = useState<AccessRequest[]>([]);

  useEffect(() => {
    // Initial fetch of notifications
    api.getNotifications().then((res) => {
      setNotifications(res.notifications || []);
    });

    socket.on('global_notification', (notif: NotificationItem) => {
      setNotifications((prev) => [notif, ...prev]);

      const toastItem: ToastMessage = {
        ...notif,
        toastId: Math.random().toString(36).substring(2, 9),
      };
      setToasts((prev) => [toastItem, ...prev]);

      // Auto dismiss after 6 seconds
      setTimeout(() => {
        dismissToast(toastItem.toastId);
      }, 6000);
    });

    socket.on('download_requested', (data: { request: AccessRequest; notification: NotificationItem }) => {
      setPendingRequests((prev) => [data.request, ...prev]);
    });

    return () => {
      socket.off('global_notification');
      socket.off('download_requested');
    };
  }, [socket]);

  const dismissToast = (toastId: string) => {
    setToasts((prev) => prev.filter((t) => t.toastId !== toastId));
  };

  const respondAccessRequest = (requestId: string, approved: boolean) => {
    socket.emit('respond_access_request', { requestId, approved });
    setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        toasts,
        pendingRequests,
        dismissToast,
        respondAccessRequest,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocketContext = () => {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocketContext must be used within SocketProvider');
  return ctx;
};
