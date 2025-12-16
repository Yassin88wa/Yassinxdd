import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  read: boolean;
  timestamp: number;
}

interface NotificationContextType {
  history: Notification[];
  markAsRead: () => void;
  clearHistory: () => void;
  addNotification: (msg: string, type: 'success' | 'error' | 'info' | 'warning') => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<Notification[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('newpixel_notifications');
    if (stored) {
        setHistory(JSON.parse(stored));
    } else {
        setHistory([]);
    }
  }, []);

  const saveHistory = (newHistory: Notification[]) => {
      setHistory(newHistory);
      localStorage.setItem('newpixel_notifications', JSON.stringify(newHistory));
  };

  const markAsRead = () => saveHistory(history.map(n => ({ ...n, read: true })));
  
  const clearHistory = () => saveHistory([]);
  
  const addNotification = (message: string, type: 'success' | 'error' | 'info' | 'warning') => {
    const newNote: Notification = { 
        id: Date.now().toString(), 
        message, 
        type, 
        read: false, 
        timestamp: Date.now() 
    };
    saveHistory([newNote, ...history]);
  };

  return (
    <NotificationContext.Provider value={{ history, markAsRead, clearHistory, addNotification }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};