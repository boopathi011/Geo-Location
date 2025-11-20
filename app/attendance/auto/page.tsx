'use client';

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useRouter } from 'next/navigation';
import 'leaflet/dist/leaflet.css';
import Header from '../../../components/Header';
import BottomNavigation from '../../../components/BottomNavigation';
import { verifyWithDeviceBiometricsAuto, loadBiometricPrefs } from '@/utils/biometric';

// Dynamically import leaflet components
const MapContainer: any = dynamic(() => import("react-leaflet").then(m => m.MapContainer), { ssr: false });
const TileLayer: any = dynamic(() => import("react-leaflet").then(m => m.TileLayer), { ssr: false });
const Marker: any = dynamic(() => import("react-leaflet").then(m => m.Marker), { ssr: false });
const Popup: any = dynamic(() => import("react-leaflet").then(m => m.Popup), { ssr: false });
const Circle: any = dynamic(() => import("react-leaflet").then(m => m.Circle), { ssr: false });

let L: any = null;
if (typeof window !== "undefined") {
  L = require("leaflet");
}

const markerIcon = L
  ? new L.Icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    })
  : null;

// ✅ Helper: Center map on new location using ref
function SetViewOnLocationChange({ coords, mapRef }: { coords: [number, number], mapRef: any }) {
  useEffect(() => {
    if (coords && mapRef.current) {
      mapRef.current.setView(coords, 17);
    }
  }, [coords, mapRef]);
  return null;
}

export default function AutoAttendancePage() {
  const router = useRouter();
  const mapRef = useRef<any>(null);

  const [showBiometricPrompt, setShowBiometricPrompt] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [isInsideGeofence, setIsInsideGeofence] = useState(false);
  const [hasBiometricEnabled, setHasBiometricEnabled] = useState(true);
  const [attendanceStatus, setAttendanceStatus] = useState<'not-checked' | 'on-time' | 'late' | 'checked-in'>('not-checked');
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [firstCheckInTime, setFirstCheckInTime] = useState<string | null>(null);
  const [lastHourlyCheck, setLastHourlyCheck] = useState<string | null>(null);
  const [hourlyNotificationActive, setHourlyNotificationActive] = useState(false);
  const [biometricModalMessage, setBiometricModalMessage] = useState<string>('');
  const [biometricType, setBiometricType] = useState<string>('');

  // Address states
  const [address, setAddress] = useState<string | null>(null);
  const [showAddressPrompt, setShowAddressPrompt] = useState(false);
  const [tempAddress, setTempAddress] = useState("");

  // Company location
  const registeredLocation: [number, number] = [11.273197561056863, 77.6069185022975];
  const geofenceRadius = 85;

  // Check-in time constraints
  const CHECK_IN_START = 8; // 8:00 AM
  const CHECK_IN_END = 9.25; // 9:15 AM (9.25 hours = 9:15 AM)

  // Check if current time is within check-in window
  const checkTimeStatus = (): 'on-time' | 'late' => {
    const now = new Date();
    const currentHour = now.getHours() + (now.getMinutes() / 60);
    
    if (currentHour >= CHECK_IN_START && currentHour <= CHECK_IN_END) {
      return 'on-time';
    } else if (currentHour > CHECK_IN_END) {
      return 'late';
    } else {
      return 'on-time'; // Before 8 AM is considered on-time
    }
  };

  // Load daily attendance from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const today = new Date().toDateString();
    const savedAttendance = localStorage.getItem(`attendance_${today}`);
    
    if (savedAttendance) {
      const attendance = JSON.parse(savedAttendance);
      setAttendanceStatus(attendance.status);
      setCheckInTime(attendance.checkInTime);
      setFirstCheckInTime(attendance.firstCheckInTime);
      setLastHourlyCheck(attendance.lastHourlyCheck);
      
      // Check if hourly notifications should be active
      if (attendance.firstCheckInTime) {
        const firstCheckIn = new Date(attendance.firstCheckInTime);
        const now = new Date();
        const hoursSinceFirstCheckIn = (now.getTime() - firstCheckIn.getTime()) / (1000 * 60 * 60);
        
        if (hoursSinceFirstCheckIn >= 1) {
          setHourlyNotificationActive(true);
        }
      }
    }
  }, []);

  // Hourly notification system
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!firstCheckInTime || !hourlyNotificationActive) return;

    const checkHourlyNotification = () => {
      const now = new Date();
      const firstCheckIn = new Date(firstCheckInTime);
      const hoursSinceFirstCheckIn = (now.getTime() - firstCheckIn.getTime()) / (1000 * 60 * 60);
      
      // Check if it's time for next hourly verification (every hour after first check-in)
      const currentHour = Math.floor(hoursSinceFirstCheckIn);
      const lastCheck = lastHourlyCheck ? new Date(lastHourlyCheck) : null;
      const hoursSinceLastCheck = lastCheck ? (now.getTime() - lastCheck.getTime()) / (1000 * 60 * 60) : 0;
      
      if (currentHour >= 1 && hoursSinceLastCheck >= 1) {
        // Show hourly notification
        showHourlyNotification();
      }
    };

    // Check every minute
    const interval = setInterval(checkHourlyNotification, 60000);
    
    // Initial check
    checkHourlyNotification();
    
    return () => clearInterval(interval);
  }, [firstCheckInTime, lastHourlyCheck, hourlyNotificationActive]);

  // Show hourly biometric notification
  const showHourlyNotification = () => {
    if (typeof window === 'undefined') return;
    
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification('Hourly Attendance Check', {
          body: 'Please verify your presence with biometric authentication',
          icon: '/favicon.ico',
          requireInteraction: true
        });
      } else if (Notification.permission === 'default') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification('Hourly Attendance Check', {
              body: 'Please verify your presence with biometric authentication',
              icon: '/favicon.ico',
              requireInteraction: true
            });
          }
        });
      }
    }
    
    // Also show in-app notification
    setShowBiometricPrompt(true);
    setBiometricModalMessage('Hourly presence verification required. Please authenticate with biometrics.');
  };

  // Load biometric preferences
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const prefs = loadBiometricPrefs();
    setHasBiometricEnabled(prefs.fingerprintEnabled || prefs.faceIdEnabled);
  }, []);

  // Load saved address
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const savedAddress = localStorage.getItem('savedAddress');
    if (savedAddress) {
      setAddress(savedAddress);
    }
  }, []);



  // ✅ Get user location on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const currentLoc: [number, number] = [pos.coords.latitude, pos.coords.longitude];
          setUserLocation(currentLoc);

          const distance = getDistanceFromLatLonInM(
            currentLoc[0],
            currentLoc[1],
            registeredLocation[0],
            registeredLocation[1]
          );
          setIsInsideGeofence(distance <= geofenceRadius);
          console.log("✅ User Location:", currentLoc, "Distance from office:", distance);
        },
        (err) => {
          console.error("❌ Error getting location:", err);
          setUserLocation(registeredLocation); // fallback
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  }, []);



  // Biometric
  const handleBiometricAuth = () => setShowBiometricPrompt(true);

  const processBiometric = async () => {
    if (!isInsideGeofence) {
      alert("❌ You must be inside the geofence to check in!");
      return;
    }

    try {
      setIsProcessing(true);
      setBiometricModalMessage('Checking biometric availability...');
      
      const prefs = loadBiometricPrefs();
      
      setBiometricModalMessage('Initiating biometric verification...');
      
      // Determine what type of biometric verification to use
      if (prefs.fingerprintEnabled && prefs.faceIdEnabled) {
        setBiometricType('Fingerprint or Face ID');
      } else if (prefs.fingerprintEnabled) {
        setBiometricType('Fingerprint');
      } else if (prefs.faceIdEnabled) {
        setBiometricType('Face ID');
      } else {
        setBiometricType('Device Biometrics');
      }
      
      const verified = await verifyWithDeviceBiometricsAuto(prefs);
      
      setIsProcessing(false);
      setShowBiometricPrompt(false);
      
      if (!verified) {
        alert('Biometric verification failed or not available on this device. Please check your device settings.');
        return;
      }
      
      // Record attendance with time status
      const now = new Date();
      const checkInTimeString = now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true 
      });
      
      const timeStatus = checkTimeStatus();
      
      // Only set attendance status on first check-in
      if (attendanceStatus === 'not-checked') {
        const newStatus = timeStatus === 'on-time' ? 'on-time' : 'late';
        setAttendanceStatus(newStatus);
        setFirstCheckInTime(now.toISOString());
        setHourlyNotificationActive(true);
        
        // Show appropriate message for first check-in
        if (newStatus === 'on-time') {
          alert(`✅ Check-in successful!\nTime: ${checkInTimeString}\nStatus: On Time`);
        } else {
          alert(`⚠️ Check-in recorded as LATE!\nTime: ${checkInTimeString}\nStatus: Late (after 9:15 AM)`);
        }
      } else {
        // Hourly presence verification
        setLastHourlyCheck(now.toISOString());
        alert(`✅ Presence verified!\nTime: ${checkInTimeString}\nHourly check completed`);
      }
      
      setCheckInTime(checkInTimeString);
      
      // Save attendance data
      const today = new Date().toDateString();
      const attendanceData = {
        status: attendanceStatus === 'not-checked' ? (timeStatus === 'on-time' ? 'on-time' : 'late') : attendanceStatus,
        checkInTime: checkInTimeString,
        checkInDateTime: now.toISOString(),
        firstCheckInTime: attendanceStatus === 'not-checked' ? now.toISOString() : firstCheckInTime,
        lastHourlyCheck: now.toISOString(),
        location: userLocation,
        address: address
      };
      
      if (typeof window !== 'undefined') {
        localStorage.setItem(`attendance_${today}`, JSON.stringify(attendanceData));
      }
      
    } catch (e: any) {
      console.error(e);
      setIsProcessing(false);
      alert(e.message || 'Biometric verification failed');
    }
  };

  // Address handling
  const openAddressPrompt = () => {
    setTempAddress(address || "");
    setShowAddressPrompt(true);
  };
  const submitAddress = () => {
    const trimmed = tempAddress.trim();
    if (trimmed !== "") {
      setAddress(trimmed);
      if (typeof window !== 'undefined') {
        localStorage.setItem('savedAddress', trimmed);
      }
    }
    setShowAddressPrompt(false);
  };



  // Distance formula
  function getDistanceFromLatLonInM(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Automatic Mode" showBack={true} onBack={() => router.back()} />

      <div className="pt-20 pb-20 px-4">
        {/* Debug Info */}
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">Location Status</h3>
                          <div className="text-xs text-gray-600 space-y-1">
                  <div>GPS Available: {typeof window !== 'undefined' && navigator.geolocation ? 'Yes' : 'No'}</div>
                  <div>Location Set: {userLocation ? 'Yes' : 'No'}</div>
                  {userLocation && (
                    <div>Coordinates: {userLocation[0].toFixed(6)}, {userLocation[1].toFixed(6)}</div>
                  )}
                  <div>Inside Geofence: {isInsideGeofence ? 'Yes' : 'No'}</div>
                </div>
        </div>

        {/* Map */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
          <div className="h-64 bg-gray-100 relative">
            {typeof window !== 'undefined' && (
              <MapContainer
                center={userLocation || registeredLocation}
                zoom={15}
                style={{ height: '256px', width: '100%' }}
                whenCreated={(mapInstance: any) => { mapRef.current = mapInstance; }}
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {userLocation && (
                  <Marker position={userLocation} icon={markerIcon}>
                    <Popup>Your Current Location</Popup>
                  </Marker>
                )}

                <Circle
                  center={registeredLocation}
                  radius={geofenceRadius}
                  pathOptions={{ color: 'blue', fillColor: 'blue', fillOpacity: 0.1 }}
                />

                {userLocation && <SetViewOnLocationChange coords={userLocation} mapRef={mapRef} />}
              </MapContainer>
            )}
          </div>
        </div>

        {/* Address Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold mb-2">Office Address</h3>
          <p className="mb-4 text-gray-700">{address || "No address set."}</p>
          <button
            onClick={openAddressPrompt}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
          >
            {address ? "Update Address" : "Set Address"}
          </button>
        </div>



        {/* Attendance Status Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <h3 className="text-lg font-semibold mb-4">Today's Attendance</h3>
          
          {attendanceStatus === 'not-checked' ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i className="ri-time-line text-2xl text-gray-400"></i>
              </div>
              <p className="text-gray-600 mb-2">Not checked in yet</p>
              <div className="text-sm text-gray-500 space-y-1">
                <p>✅ On-time: 8:00 AM - 9:15 AM</p>
                <p>⚠️ Late: After 9:15 AM</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className={`flex items-center justify-between p-4 rounded-lg ${
                attendanceStatus === 'on-time' 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-yellow-50 border border-yellow-200'
              }`}>
                <div className="flex items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${
                    attendanceStatus === 'on-time' ? 'bg-green-100' : 'bg-yellow-100'
                  }`}>
                    <i className={`text-lg ${
                      attendanceStatus === 'on-time' ? 'ri-check-line text-green-600' : 'ri-time-line text-yellow-600'
                    }`}></i>
                  </div>
                  <div>
                    <p className={`font-semibold ${
                      attendanceStatus === 'on-time' ? 'text-green-800' : 'text-yellow-800'
                    }`}>
                      {attendanceStatus === 'on-time' ? 'On Time' : 'Late'}
                    </p>
                    <p className={`text-sm ${
                      attendanceStatus === 'on-time' ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      Checked in at {checkInTime}
                    </p>
                  </div>
                </div>
                <div className={`text-right ${
                  attendanceStatus === 'on-time' ? 'text-green-600' : 'text-yellow-600'
                }`}>
                  <i className={`text-2xl ${
                    attendanceStatus === 'on-time' ? 'ri-check-double-line' : 'ri-alarm-warning-line'
                  }`}></i>
                </div>
              </div>
              
              <div className="text-center">
                <button
                  onClick={() => {
                    setAttendanceStatus('not-checked');
                    setCheckInTime(null);
                    setFirstCheckInTime(null);
                    setLastHourlyCheck(null);
                    setHourlyNotificationActive(false);
                    localStorage.removeItem(`attendance_${new Date().toDateString()}`);
                  }}
                  className="text-red-600 text-sm hover:text-red-700 underline"
                >
                  Reset Attendance
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Hourly Notification Status */}
        {attendanceStatus !== 'not-checked' && (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
            <h3 className="text-lg font-semibold mb-4">Hourly Presence Tracking</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <i className="ri-notification-line text-blue-600"></i>
                  </div>
                  <div>
                    <p className="font-medium text-blue-800">Hourly Notifications</p>
                    <p className="text-sm text-blue-600">
                      {hourlyNotificationActive ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${hourlyNotificationActive ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              </div>
              
              {firstCheckInTime && (
                <div className="text-sm text-gray-600">
                  <p><strong>First Check-in:</strong> {new Date(firstCheckInTime).toLocaleTimeString()}</p>
                  {lastHourlyCheck && (
                    <p><strong>Last Hourly Check:</strong> {new Date(lastHourlyCheck).toLocaleTimeString()}</p>
                  )}
                </div>
              )}
              
              <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                <p>💡 You'll receive biometric notifications every hour after your first check-in to verify your presence.</p>
              </div>
            </div>
          </div>
        )}

        {/* Biometric Section */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="text-center">
            <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <i className="ri-fingerprint-line text-4xl text-white"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {attendanceStatus === 'not-checked' ? 'Ready for Check-In' : 'Hourly Presence Verification'}
            </h3>
            <p className="text-gray-600 text-sm mb-6">
              {attendanceStatus === 'not-checked' 
                ? !isInsideGeofence
                  ? 'You must be at the company location to check in.'
                  : !hasBiometricEnabled
                  ? 'Enable fingerprint or Face ID in Profile → Biometric Setup.'
                  : 'Tap below to verify with your device biometrics.'
                : `First check-in: ${checkInTime} (${attendanceStatus === 'on-time' ? 'On Time' : 'Late'}). Hourly verification required.`
              }
            </p>
            <button
              onClick={handleBiometricAuth}
              disabled={!isInsideGeofence || !hasBiometricEnabled}
              className={`w-full !rounded-button py-4 px-6 font-semibold shadow-sm transition-colors ${
                isInsideGeofence && hasBiometricEnabled
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              {attendanceStatus === 'not-checked' 
                ? 'Start Biometric Verification' 
                : 'Verify Hourly Presence'
              }
            </button>
          </div>
        </div>
      </div>

      {/* Address Modal */}
      {showAddressPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-4">Enter Office Address</h3>
            <input
              type="text"
              value={tempAddress}
              onChange={(e) => setTempAddress(e.target.value)}
              placeholder="Enter your office address"
              className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4"
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowAddressPrompt(false)}
                className="px-4 py-2 text-gray-600 hover:underline"
              >
                Cancel
              </button>
              <button
                onClick={submitAddress}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Biometric Modal */}
      {showBiometricPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                {isProcessing ? (
                  <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                ) : (
                  <i className="ri-fingerprint-line text-3xl text-blue-600"></i>
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {isProcessing ? 'Verifying...' : 'Biometric Authentication'}
              </h3>
              <p className="text-gray-600 text-sm mb-6">
                {isProcessing
                  ? biometricModalMessage || 'Please wait while we verify your identity'
                  : 'When you continue, your device will show a biometric prompt'}
              </p>
              {biometricType && (
                <div className="bg-blue-50 p-3 rounded-lg mb-4">
                  <p className="text-sm text-blue-800">
                    <i className="ri-information-line mr-1"></i>
                    Using: {biometricType}
                  </p>
                </div>
              )}
              {!isProcessing && (
                <div className="space-y-3">
                  <button
                    onClick={processBiometric}
                    className="w-full !rounded-button bg-blue-600 text-white py-3 px-4 font-medium"
                  >
                    Continue
                  </button>
                  <button
                    onClick={() => setShowBiometricPrompt(false)}
                    className="w-full text-gray-500 py-2 text-sm"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <BottomNavigation currentPath="/attendance" />
    </div>
  );
}
