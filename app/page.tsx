'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import DashboardCard from '../components/DashboardCard';

interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  address: string;
  profilePicture: string | null;
  idCard: string | null;
}

export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Load user profile from localStorage
  useEffect(() => {
    const loadProfile = () => {
      try {
        const savedProfile = localStorage.getItem('userProfile');
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile);
          setUserProfile(parsed);
        }
      } catch (e) {
        console.error('Error loading profile:', e);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();

    // Listen for storage changes to update profile in real-time
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'userProfile' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setUserProfile(parsed);
        } catch (e) {
          console.error('Error parsing updated profile:', e);
        }
      }
    };

    // Listen for custom profile update events
    const handleProfileUpdate = (e: CustomEvent) => {
      if (e.detail && e.detail.profile) {
        setUserProfile(e.detail.profile);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('profileUpdated', handleProfileUpdate as EventListener);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('profileUpdated', handleProfileUpdate as EventListener);
    };
  }, []);

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      }));
      setCurrentDate(now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }));
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="AttendanceTracker" />
      
      <div className="pt-20 pb-20 px-4">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white mb-6">
          <div className="flex items-center mb-4">
            {userProfile?.profilePicture ? (
              <img 
                src={userProfile.profilePicture}
                alt="User Avatar"
                className="w-12 h-12 rounded-full mr-3 object-cover border-2 border-white/20"
              />
            ) : (
              <img 
                src="https://readdy.ai/api/search-image?query=Professional%20business%20person%20avatar%2C%20clean%20corporate%20headshot%2C%20modern%20office%20worker%20portrait%2C%20friendly%20professional%20appearance%2C%20business%20attire%2C%20confident%20expression%2C%20high-quality%20photography%2C%20isolated%20on%20white%20background%2C%20centered%20composition&width=60&height=60&seq=dashboard-avatar&orientation=squarish" 
                alt="User Avatar"
                className="w-12 h-12 rounded-full mr-3 object-cover"
              />
            )}
            <div>
              {loading ? (
                <div className="animate-pulse">
                  <div className="h-5 bg-white/30 rounded mb-1 w-32"></div>
                  <div className="h-3 bg-white/30 rounded w-24"></div>
                </div>
              ) : (
                <>
                  <h2 className="text-lg font-semibold">
                    Welcome, {userProfile?.fullName || 'User'}
                  </h2>
                  <p className="text-blue-100 text-sm">
                    {userProfile?.designation || 'Employee'} • {userProfile?.department || 'Department'}
                  </p>
                </>
              )}
            </div>
          </div>
          
          <div className="bg-white/10 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Current Time</p>
                <p className="text-xl font-bold" suppressHydrationWarning={true}>{currentTime}</p>
              </div>
              <div className="text-right">
                <p className="text-blue-100 text-sm">Today</p>
                <p className="text-sm font-medium" suppressHydrationWarning={true}>{currentDate}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <DashboardCard 
            title="Today's Status"
            value="Checked In"
            icon="ri-check-line"
            color="bg-green-50 text-green-600"
          />
          <DashboardCard 
            title="Working Hours"
            value="7h 32m"
            icon="ri-time-line"
          />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <DashboardCard 
            title="Location"
            value="Main Office"
            icon="ri-map-pin-line"
            color="bg-purple-50 text-purple-600"
          />
          <DashboardCard 
            title="Last Check-in"
            value="09:15 AM"
            icon="ri-login-circle-line"
            color="bg-orange-50 text-orange-600"
          />
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          
          <Link href="/attendance/auto">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mr-4">
                <i className="ri-gps-line text-2xl text-blue-600"></i>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">Automatic Check-In/Out</h4>
                <p className="text-gray-600 text-sm">Use GPS geofencing with biometric verification</p>
              </div>
              <i className="ri-arrow-right-s-line text-gray-400 text-xl"></i>
            </div>
          </Link>

          <Link href="/attendance/manual">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center">
              <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mr-4">
                <i className="ri-hand-coin-line text-2xl text-green-600"></i>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900 mb-1">Manual Check-In/Out</h4>
                <p className="text-gray-600 text-sm">For offsite work with location selection</p>
              </div>
              <i className="ri-arrow-right-s-line text-gray-400 text-xl"></i>
            </div>
          </Link>
        </div>

        {/* Live GPS Status */}
        <div className="bg-white rounded-xl p-4 mt-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <div>
                <p className="font-medium text-gray-900">GPS Status</p>
                <p className="text-sm text-gray-600">Location services enabled</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">Lat: 40.7128</p>
              <p className="text-sm text-gray-600">Lng: -74.0060</p>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation currentPath="/" />
    </div>
  );
}