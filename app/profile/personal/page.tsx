'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../../components/Header';
import BottomNavigation from '../../../components/BottomNavigation';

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

export default function PersonalInfoPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile>({
    fullName: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    address: '',
    profilePicture: null,
    idCard: null
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Load profile from localStorage on mount
  useEffect(() => {
    const loadProfile = () => {
      try {
        setLoading(true);
        const savedProfile = localStorage.getItem('userProfile');
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile);
          setProfile({
            fullName: parsed.fullName || '',
            email: parsed.email || '',
            phone: parsed.phone || '',
            department: parsed.department || '',
            designation: parsed.designation || '',
            address: parsed.address || '',
            profilePicture: parsed.profilePicture || null,
            idCard: parsed.idCard || null
          });
        }
      } catch (e) {
        console.error('Error loading profile:', e);
        setError('Failed to load saved profile');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (field: keyof UserProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  // Handle image uploads
  const handleImageUpload = (field: 'profilePicture' | 'idCard', file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setProfile((prev) => ({ ...prev, [field]: result }));
    };
    reader.readAsDataURL(file);
  };

  // Handle file input change
  const handleFileChange = (field: 'profilePicture' | 'idCard', event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    handleImageUpload(field, file);
    setError(null);
  };

  // Remove image
  const removeImage = (field: 'profilePicture' | 'idCard') => {
    setProfile((prev) => ({ ...prev, [field]: null }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    if (!profile.fullName.trim()) {
      setError('Full name is required');
      setSaving(false);
      return;
    }
    if (!profile.email.trim()) {
      setError('Email is required');
      setSaving(false);
      return;
    }

    try {
      // Save to localStorage
      localStorage.setItem('userProfile', JSON.stringify(profile));
      
      // Dispatch custom event to update profile page in real-time
      const profileUpdateEvent = new CustomEvent('profileUpdated', {
        detail: { profile }
      });
      window.dispatchEvent(profileUpdateEvent);
      
      setSuccess('Profile saved successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (e: any) {
      setError('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Personal Information" showBack={true} onBack={() => router.back()} />

      <div className="pt-20 pb-24 px-4 max-w-xl mx-auto">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Details</h3>

          {loading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200">
                  {error}
                </div>
              )}
              {success && (
                <div className="bg-green-50 text-green-700 text-sm p-3 rounded-md border border-green-200">
                  {success}
                </div>
              )}

              <div>
                <label className="block text-sm text-gray-700 mb-1">Full Name<span className="text-red-500"> *</span></label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Email<span className="text-red-500"> *</span></label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                  placeholder="e.g. +1 555 123 4567"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={profile.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g. Engineering"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Designation</label>
                  <input
                    type="text"
                    value={profile.designation}
                    onChange={(e) => handleChange('designation', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="e.g. Software Developer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-1">Address</label>
                <textarea
                  value={profile.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="w-full h-24 border border-gray-300 rounded-md px-3 py-2 resize-none text-sm"
                  placeholder="Street, City, State, ZIP"
                />
              </div>

              {/* Profile Picture Upload */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">Profile Picture</label>
                <div className="space-y-3">
                  {profile.profilePicture ? (
                    <div className="flex items-center space-x-3">
                      <img
                        src={profile.profilePicture}
                        alt="Profile Picture"
                        className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                      />
                      <div className="flex flex-col space-y-2">
                        <button
                          type="button"
                          onClick={() => removeImage('profilePicture')}
                          className="text-red-600 text-sm hover:text-red-700"
                        >
                          Remove
                        </button>
                        <label className="cursor-pointer">
                          <span className="text-blue-600 text-sm hover:text-blue-700">Change Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange('profilePicture', e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <i className="ri-user-line text-2xl text-gray-400"></i>
                      </div>
                      <label className="cursor-pointer">
                        <span className="text-blue-600 hover:text-blue-700 font-medium">Upload Profile Picture</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange('profilePicture', e)}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-1">JPG, PNG up to 5MB</p>
                    </div>
                  )}
                </div>
              </div>

              {/* ID Card Upload */}
              <div>
                <label className="block text-sm text-gray-700 mb-2">ID Card / Employee Badge</label>
                <div className="space-y-3">
                  {profile.idCard ? (
                    <div className="space-y-3">
                      <img
                        src={profile.idCard}
                        alt="ID Card"
                        className="w-full max-w-xs rounded-lg border-2 border-gray-200"
                      />
                      <div className="flex space-x-3">
                        <button
                          type="button"
                          onClick={() => removeImage('idCard')}
                          className="text-red-600 text-sm hover:text-red-700"
                        >
                          Remove
                        </button>
                        <label className="cursor-pointer">
                          <span className="text-blue-600 text-sm hover:text-blue-700">Change ID Card</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange('idCard', e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                        <i className="ri-id-card-line text-2xl text-gray-400"></i>
                      </div>
                      <label className="cursor-pointer">
                        <span className="text-blue-600 hover:text-blue-700 font-medium">Upload ID Card</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileChange('idCard', e)}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500 mt-1">JPG, PNG up to 5MB</p>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          )}
        </div>
      </div>

      <BottomNavigation currentPath="/profile" />
    </div>
  );
} 