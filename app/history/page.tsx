'use client';

import { useState } from 'react';
import Header from '../../components/Header';
import BottomNavigation from '../../components/BottomNavigation';

interface AttendanceRecord {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string;
  location: string;
  mode: 'auto' | 'manual';
  totalHours: string;
  biometricVerified: boolean;
  status: 'complete' | 'incomplete';
}

export default function HistoryPage() {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const attendanceRecords: AttendanceRecord[] = [
    {
      id: '1',
      date: 'Today',
      checkIn: '09:15 AM',
      checkOut: '--:--',
      location: 'Main Office',
      mode: 'auto',
      totalHours: '7h 32m',
      biometricVerified: true,
      status: 'incomplete'
    },
    {
      id: '2',
      date: 'Yesterday',
      checkIn: '09:02 AM',
      checkOut: '06:15 PM',
      location: 'Main Office',
      mode: 'auto',
      totalHours: '8h 13m',
      biometricVerified: true,
      status: 'complete'
    },
    {
      id: '3',
      date: 'Dec 23, 2024',
      checkIn: '10:30 AM',
      checkOut: '05:45 PM',
      location: 'Client Office - ABC Corp',
      mode: 'manual',
      totalHours: '7h 15m',
      biometricVerified: false,
      status: 'complete'
    },
    {
      id: '4',
      date: 'Dec 22, 2024',
      checkIn: '08:45 AM',
      checkOut: '05:30 PM',
      location: 'Main Office',
      mode: 'auto',
      totalHours: '8h 45m',
      biometricVerified: true,
      status: 'complete'
    },
    {
      id: '5',
      date: 'Dec 21, 2024',
      checkIn: '09:20 AM',
      checkOut: '06:00 PM',
      location: 'Home Office',
      mode: 'manual',
      totalHours: '8h 40m',
      biometricVerified: false,
      status: 'complete'
    }
  ];

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'auto', label: 'Auto' },
    { id: 'manual', label: 'Manual' },
    { id: 'this-week', label: 'This Week' }
  ];

  const filteredRecords = attendanceRecords.filter(record => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'auto') return record.mode === 'auto';
    if (selectedFilter === 'manual') return record.mode === 'manual';
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Attendance History" />
      
      <div className="pt-20 pb-20 px-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-blue-600">23</p>
            <p className="text-xs text-gray-600">Days Present</p>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-green-600">184h</p>
            <p className="text-xs text-gray-600">Total Hours</p>
          </div>
          <div className="bg-white rounded-lg p-3 shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-orange-600">8.2h</p>
            <p className="text-xs text-gray-600">Avg Daily</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-xl p-2 shadow-sm border border-gray-100 mb-6">
          <div className="grid grid-cols-4 gap-1">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setSelectedFilter(filter.id)}
                className={`px-1 py-1 rounded-full text-sm font-medium transition-colors ${
                  selectedFilter === filter.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Records List */}
        <div className="space-y-3">
          {filteredRecords.map((record) => (
            <div key={record.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900">{record.date}</h3>
                  <p className="text-sm text-gray-600">{record.location}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {/* Mode Badge */}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    record.mode === 'auto' 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'bg-green-50 text-green-700'
                  }`}>
                    {record.mode === 'auto' ? 'Auto' : 'Manual'}
                  </span>
                  
                  {/* Biometric Status */}
                  {record.biometricVerified ? (
                    <div className="w-6 h-6 bg-green-50 rounded-full flex items-center justify-center">
                      <i className="ri-shield-check-line text-green-600 text-xs"></i>
                    </div>
                  ) : (
                    <div className="w-6 h-6 bg-gray-50 rounded-full flex items-center justify-center">
                      <i className="ri-shield-line text-gray-400 text-xs"></i>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-gray-600">Check-in</p>
                  <div className="flex items-center">
                    <i className="ri-login-circle-line text-green-600 mr-1"></i>
                    <span className="font-medium text-gray-900">{record.checkIn}</span>
                  </div>
                </div>
                
                <div>
                  <p className="text-gray-600">Check-out</p>
                  <div className="flex items-center">
                    <i className={`mr-1 ${
                      record.status === 'complete' 
                        ? 'ri-logout-circle-line text-red-600' 
                        : 'ri-time-line text-gray-400'
                    }`}></i>
                    <span className={`font-medium ${
                      record.status === 'complete' ? 'text-gray-900' : 'text-gray-400'
                    }`}>
                      {record.checkOut}
                    </span>
                  </div>
                </div>
                
                <div>
                  <p className="text-gray-600">Total</p>
                  <div className="flex items-center">
                    <i className="ri-time-fill text-blue-600 mr-1"></i>
                    <span className="font-medium text-gray-900">{record.totalHours}</span>
                  </div>
                </div>
              </div>

              {/* Status Indicator */}
              <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      record.status === 'complete' ? 'bg-green-500' : 'bg-yellow-500'
                    }`}></div>
                    <span className={`text-xs font-medium ${
                      record.status === 'complete' ? 'text-green-700' : 'text-yellow-700'
                    }`}>
                      {record.status === 'complete' ? 'Complete' : 'In Progress'}
                    </span>
                  </div>
                  
                  {record.biometricVerified && (
                    <span className="text-xs text-green-600 flex items-center">
                      <i className="ri-check-line mr-1"></i>
                      Biometric Verified
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNavigation currentPath="/history" />
    </div>
  );
}