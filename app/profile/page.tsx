'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '../../components/Header';
import BottomNavigation from '../../components/BottomNavigation';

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

export default function ProfilePage() {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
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

  const profileSections = [
    {
      title: 'Account Information',
      items: [
        { icon: 'ri-user-line', label: 'Personal Details', href: '/profile/personal', hasArrow: true },
        { icon: 'ri-lock-line', label: 'Change Password', href: '/profile/password', hasArrow: true },
        { icon: 'ri-shield-check-line', label: 'Biometric Setup', href: '/profile/biometric', hasArrow: true }
      ]
    },
    {
      title: 'App Permissions',
      items: [
        { icon: 'ri-map-pin-line', label: 'Location Services', status: 'Enabled', statusColor: 'text-green-600' },
        { icon: 'ri-fingerprint-line', label: 'Biometric Access', status: 'Enabled', statusColor: 'text-green-600' },
        { icon: 'ri-notification-line', label: 'Notifications', status: 'Enabled', statusColor: 'text-green-600' }
      ]
    },
    {
      title: 'Support & Information',
      items: [
        { icon: 'ri-question-line', label: 'Help & FAQ', href: '/profile/help', hasArrow: true },
        { icon: 'ri-file-text-line', label: 'Privacy Policy', href: '/profile/privacy', hasArrow: true },
        { icon: 'ri-information-line', label: 'App Version', status: '1.2.0', statusColor: 'text-gray-500' }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Profile" />
      
      <div className="pt-20 pb-20 px-4">
        {/* Profile Header */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center">
            {userProfile?.profilePicture ? (
              <img 
                src={userProfile.profilePicture}
                alt="Profile Avatar"
                className="w-20 h-20 rounded-full mr-4 object-cover border-2 border-gray-200"
              />
            ) : (
              <img 
                src="https://readdy.ai/api/search-image?query=Professional%20business%20person%20avatar%2C%20clean%20corporate%20headshot%2C%20modern%20office%20worker%20portrait%2C%20friendly%20professional%20appearance%2C%20business%20attire%2C%20confident%20expression%2C%20high-quality%20photography%2C%20isolated%20on%20white%20background%2C%20centered%20composition&width=80&height=80&seq=profile-avatar&orientation=squarish" 
                alt="Profile Avatar"
                className="w-20 h-20 rounded-full mr-4 object-cover"
              />
            )}
            <div className="flex-1">
              {loading ? (
                <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 rounded mb-2 w-32"></div>
                  <div className="h-4 bg-gray-200 rounded mb-1 w-24"></div>
                  <div className="h-3 bg-gray-200 rounded mb-1 w-20"></div>
                  <div className="h-3 bg-gray-200 rounded w-28"></div>
                </div>
              ) : (
                <>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {userProfile?.fullName || 'Enter Your Name'}
                  </h2>
                  <p className="text-gray-600 mb-1">
                    {userProfile?.designation || 'Enter Your Job Title'}
                  </p>
                  <p className="text-sm text-gray-500">
                    Employee ID: EMP001
                  </p>
                  <p className="text-sm text-gray-500">
                    Department: {userProfile?.department || 'Enter Department'}
                  </p>
                </>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">23</p>
              <p className="text-xs text-gray-600">Days Present</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">96%</p>
              <p className="text-xs text-gray-600">Attendance Rate</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900">8.2h</p>
              <p className="text-xs text-gray-600">Avg Hours</p>
            </div>
          </div>
        </div>

        {/* Profile Sections */}
        <div className="space-y-6">
          {profileSections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">{section.title}</h3>
              </div>
              
              <div className="divide-y divide-gray-100">
                {section.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="px-6 py-4">
                    {item.href ? (
                      <Link href={item.href}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mr-3">
                              <i className={`${item.icon} text-gray-600`}></i>
                            </div>
                            <span className="font-medium text-gray-900">{item.label}</span>
                          </div>
                          {item.hasArrow && (
                            <i className="ri-arrow-right-s-line text-gray-400"></i>
                          )}
                        </div>
                      </Link>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center mr-3">
                            <i className={`${item.icon} text-gray-600`}></i>
                          </div>
                          <span className="font-medium text-gray-900">{item.label}</span>
                        </div>
                        {item.status && (
                          <span className={`text-sm font-medium ${item.statusColor}`}>
                            {item.status}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Logout Button */}
        <div className="mt-6">
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full bg-red-50 text-red-600 py-4 px-6 !rounded-button font-semibold border border-red-200 hover:bg-red-100 transition-colors"
          >
            <i className="ri-logout-circle-line mr-2"></i>
            Sign Out
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-logout-circle-line text-2xl text-red-600"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Sign Out</h3>
              <p className="text-gray-600 text-sm">Are you sure you want to sign out of your account?</p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 !rounded-button font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowLogoutModal(false);
                  // Handle logout logic here
                }}
                className="flex-1 bg-red-600 text-white py-3 px-4 !rounded-button font-medium"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNavigation currentPath="/profile" />
    </div>
  );
}