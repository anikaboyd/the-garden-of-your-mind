import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  icon?: string;
  duration?: number;
}

interface NotificationDisplayProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
}

export default function NotificationDisplay({ notifications, onDismiss }: NotificationDisplayProps) {
  const getNotificationColors = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-gradient-to-r from-green-500/90 to-emerald-500/90 border-green-400';
      case 'warning':
        return 'bg-gradient-to-r from-amber-500/90 to-orange-500/90 border-amber-400';
      case 'error':
        return 'bg-gradient-to-r from-red-500/90 to-rose-500/90 border-red-400';
      default:
        return 'bg-gradient-to-r from-blue-500/90 to-cyan-500/90 border-blue-400';
    }
  };

  const getDefaultIcon = (type: string) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return '🔔';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-3 pointer-events-none">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`
            pointer-events-auto
            min-w-80 max-w-md
            ${getNotificationColors(notification.type)}
            text-white
            p-4 rounded-2xl
            shadow-2xl backdrop-blur-xl
            border
            animate-in slide-in-from-right-full duration-300
            hover:scale-105 transition-transform
          `}
        >
          <div className="flex items-start gap-3">
            <div className="text-xl preserve-case">
              {notification.icon || getDefaultIcon(notification.type)}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-white mb-1 text-sm">
                {notification.title}
              </h4>
              <p className="text-white/90 text-sm leading-relaxed">
                {notification.message}
              </p>
            </div>
            
            <button
              onClick={() => onDismiss(notification.id)}
              className="text-white/70 hover:text-white transition-colors p-1 hover:bg-white/20 rounded-full"
              title="dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export type { Notification };