'use client';

import { useState } from 'react';
import Header from '../../components/Header';
import BottomNavigation from '../../components/BottomNavigation';

interface Notification {
  id: string;
  type: 'warning' | 'error' | 'success' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'warning',
      title: 'GPS Signal Weak',
      message: 'Please ensure GPS is enabled and you have a clear view of the sky for better accuracy.',
      timestamp: '2 minutes ago',
      read: false
    },
    {
      id: '2',
      type: 'success',
      title: 'Check-in Successful',
      message: 'Your attendance has been recorded successfully with biometric verification.',
      timestamp: '1 hour ago',
      read: false
    },
    {
      id: '3',
      type: 'error',
      title: 'Biometric Verification Failed',
      message: 'Fingerprint scan was unsuccessful. Please try again or use Face ID.',
      timestamp: '2 hours ago',
      read: true
    },
    {
      id: '4',
      type: 'info',
      title: 'Geofence Update',
      message: 'Office geofence boundaries have been updated. New radius: 200 meters.',
      timestamp: '1 day ago',
      read: true
    },
    {
      id: '5',
      type: 'warning',
      title: 'Check-out Reminder',
      message: 'Don\'t forget to check out when leaving the office premises.',
      timestamp: '1 day ago',
      read: true
    },
    {
      id: '6',
      type: 'error',
      title: 'Sync Failed',
      message: 'Failed to sync attendance data. Please check your internet connection.',
      timestamp: '2 days ago',
      read: true
    }
  ]);

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning': return 'ri-alert-line';
      case 'error': return 'ri-error-warning-line';
      case 'success': return 'ri-check-line';
      case 'info': return 'ri-information-line';
      default: return 'ri-notification-line';
    }
  };

  const getColor = (type: string) => {
    switch (type) {
      case 'warning': return 'bg-yellow-50 text-yellow-600 border-yellow-200';
      case 'error': return 'bg-red-50 text-red-600 border-red-200';
      case 'success': return 'bg-green-50 text-green-600 border-green-200';
      case 'info': return 'bg-blue-50 text-blue-600 border-blue-200';
      default: return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Notifications" />
      
      <div className="pt-20 pb-20 px-4">
        {/* Header Section */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Alerts & Updates</h2>
            {unreadCount > 0 && (
              <p className="text-sm text-gray-600">
                {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
              </p>
            )}
          </div>
          
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-blue-600 text-sm font-medium hover:text-blue-700"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Quick Status Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center mr-3">
                <i className="ri-gps-line text-green-600"></i>
              </div>
              <div>
                <p className="text-xs text-gray-600">GPS Status</p>
                <p className="text-sm font-semibold text-green-600">Active</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center mr-3">
                <i className="ri-shield-check-line text-blue-600"></i>
              </div>
              <div>
                <p className="text-xs text-gray-600">Biometric</p>
                <p className="text-sm font-semibold text-blue-600">Enabled</p>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => markAsRead(notification.id)}
              className={`bg-white rounded-xl p-4 shadow-sm border cursor-pointer transition-all ${
                notification.read ? 'border-gray-100' : 'border-blue-200 bg-blue-50/30'
              }`}
            >
              <div className="flex items-start">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 border ${getColor(notification.type)}`}>
                  <i className={`${getIcon(notification.type)}`}></i>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h4 className={`font-semibold ${notification.read ? 'text-gray-700' : 'text-gray-900'}`}>
                      {notification.title}
                    </h4>
                    {!notification.read && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full ml-2 mt-2"></div>
                    )}
                  </div>
                  
                  <p className={`text-sm mb-2 ${notification.read ? 'text-gray-500' : 'text-gray-700'}`}>
                    {notification.message}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-400">{notification.timestamp}</span>
                    {notification.type === 'error' && (
                      <button className="text-xs text-red-600 font-medium hover:text-red-700">
                        Retry
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State (if no notifications) */}
        {notifications.length === 0 && (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-notification-line text-2xl text-gray-400"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Notifications</h3>
            <p className="text-gray-600">You're all caught up! Check back later for updates.</p>
          </div>
        )}
      </div>

      <BottomNavigation currentPath="/notifications" />
    </div>
  );
}