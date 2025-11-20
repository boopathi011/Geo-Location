'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../../components/Header';
import BottomNavigation from '../../../components/BottomNavigation';

export default function ManualAttendancePage() {
  const router = useRouter();
  const [location, setLocation] = useState(null); // store {lat, lng}
  const [taskNote, setTaskNote] = useState('');
  const [showBiometricOption, setShowBiometricOption] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(false);

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude.toFixed(6),
          lng: position.coords.longitude.toFixed(6),
        });
        setLoadingLocation(false);
      },
      (error) => {
        alert('Unable to retrieve your location. Please allow location access.');
        setLoadingLocation(false);
      }
    );
  };

  const handleCheckIn = () => {
  if (location) {
    setShowSuccess(true);
    // Keep success message for 2 seconds, then just close it
    setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
  }
};

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        title="Manual Mode" 
        showBack={true} 
        onBack={() => router.back()} 
      />
      
      <div className="pt-20 pb-20 px-4">
        {/* GPS Status */}
        <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200 mb-6">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mr-3">
              <i className="ri-map-pin-line text-yellow-600"></i>
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-yellow-900">Offsite Mode Active</h4>
              <p className="text-sm text-yellow-700">You are outside the main office geofence</p>
            </div>
          </div>
        </div>

        {/* Share Location */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Share Your Current Location</h3>
          <button
            onClick={handleShareLocation}
            disabled={loadingLocation}
            className="w-full py-3 px-6 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {loadingLocation ? 'Fetching Location...' : 'Share Location'}
          </button>

          {location && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-900">
              <p><strong>Latitude:</strong> {location.lat}</p>
              <p><strong>Longitude:</strong> {location.lng}</p>
            </div>
          )}
        </div>

        {/* Task Note */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Add Task Note (Optional)</h3>
          <textarea
            value={taskNote}
            onChange={(e) => setTaskNote(e.target.value.slice(0, 500))}
            placeholder="Describe your work activity, client meeting, or reason for offsite work..."
            className="w-full h-24 p-3 border border-gray-200 rounded-lg resize-none text-sm"
            maxLength={500}
          />
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-gray-500">Optional field for work documentation</p>
            <p className="text-xs text-gray-400">{taskNote.length}/500</p>
          </div>
        </div>

        {/* Biometric Option */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Biometric Verification</h3>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="biometric-toggle"
                checked={showBiometricOption}
                onChange={(e) => setShowBiometricOption(e.target.checked)}
                className="sr-only"
              />
              <label 
                htmlFor="biometric-toggle"
                className={`relative inline-flex h-6 w-11 items-center rounded-full cursor-pointer transition-colors ${
                  showBiometricOption ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    showBiometricOption ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </label>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            {showBiometricOption 
              ? 'Biometric verification will be required for enhanced security'
              : 'Check-in will proceed without biometric verification'
            }
          </p>
          
          {showBiometricOption && (
            <div className="bg-blue-50 rounded-lg p-3">
              <div className="flex items-center">
                <i className="ri-shield-check-line text-blue-600 mr-2"></i>
                <span className="text-sm font-medium text-blue-900">Enhanced security enabled</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={handleCheckIn}
          disabled={!location}
          className={`w-full !rounded-button py-4 px-6 font-semibold transition-colors ${
            location
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {location ? 'Check In with Current Location' : 'Share Location to Continue'}
        </button>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm text-center">
            <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-check-line text-3xl text-green-600"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Check-In Successful!</h3>
            <p className="text-gray-600 text-sm">Your attendance has been recorded for offsite work.</p>
          </div>
        </div>
      )}

      <BottomNavigation currentPath="/attendance" />
    </div>
  );
}
