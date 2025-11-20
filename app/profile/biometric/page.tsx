'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../../components/Header';
import BottomNavigation from '../../../components/BottomNavigation';
import { 
  verifyWithDeviceBiometrics, 
  loadBiometricPrefs, 
  saveBiometricPrefs, 
  getAvailableBiometricTypes,
  registerBiometrics,
  loadRegisteredBiometrics,
  RegisteredBiometrics
} from '@/utils/biometric';

export default function BiometricSetupPage() {
  const router = useRouter();
  const [fingerprintEnabled, setFingerprintEnabled] = useState(true);
  const [faceIdEnabled, setFaceIdEnabled] = useState(false);
  const [fingerprintAvailable, setFingerprintAvailable] = useState(false);
  const [faceIdAvailable, setFaceIdAvailable] = useState(false);
  const [registeredBiometrics, setRegisteredBiometrics] = useState<RegisteredBiometrics>({
    fingerprint: null,
    faceId: null,
    registeredAt: null
  });
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupType, setSetupType] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const prefs = loadBiometricPrefs();
    setFingerprintEnabled(prefs.fingerprintEnabled);
    setFaceIdEnabled(prefs.faceIdEnabled);
    
    const registered = loadRegisteredBiometrics();
    setRegisteredBiometrics(registered);
    
    getAvailableBiometricTypes().then(({ fingerprintAvailable, faceIdAvailable }) => {
      setFingerprintAvailable(fingerprintAvailable);
      setFaceIdAvailable(faceIdAvailable);
    });
  }, []);

  useEffect(() => {
    // Enforce at least one enabled
    if (!fingerprintEnabled && !faceIdEnabled) {
      // Re-enable fingerprint by default
      setFingerprintEnabled(true);
    } else {
      saveBiometricPrefs({ fingerprintEnabled, faceIdEnabled });
    }
  }, [fingerprintEnabled, faceIdEnabled]);

  const biometricMethods = [
    {
      id: 'fingerprint',
      title: 'Fingerprint Authentication',
      description: 'Use your fingerprint to verify attendance check-ins',
      icon: 'ri-fingerprint-line',
      enabled: fingerprintEnabled,
      available: fingerprintAvailable,
      registered: !!registeredBiometrics.fingerprint,
      onToggle: () => setFingerprintEnabled(prev => !prev)
    },
    {
      id: 'faceid',
      title: 'Face ID Authentication',
      description: 'Use facial recognition for attendance verification',
      icon: 'ri-scan-line',
      enabled: faceIdEnabled,
      available: faceIdAvailable,
      registered: !!registeredBiometrics.faceId,
      onToggle: () => setFaceIdEnabled(prev => !prev)
    }
  ];

  const handleSetup = (type: string) => {
    setSetupType(type);
    setShowSetupModal(true);
  };

  const processSetup = async () => {
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const success = await registerBiometrics(setupType === 'faceid' ? 'faceid' : 'fingerprint');
      if (!success) throw new Error('Biometric registration failed');
      
      // Reload registered biometrics
      const registered = loadRegisteredBiometrics();
      setRegisteredBiometrics(registered);
      
      setSuccess(`${setupType === 'fingerprint' ? 'Fingerprint' : 'Face ID'} registered successfully!`);
      setShowSetupModal(false);
      if (setupType === 'fingerprint') setFingerprintEnabled(true);
      if (setupType === 'faceid') setFaceIdEnabled(true);
      setTimeout(() => setSuccess(null), 3000);
    } catch (e: any) {
      setError(e.message || 'Failed to register biometrics');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        title="Biometric Setup" 
        showBack={true} 
        onBack={() => router.back()} 
      />
      
      <div className="pt-20 pb-20 px-4">
        {error && (
          <div className="bg-red-50 text-red-700 text-sm p-3 rounded-md border border-red-200 mb-4">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 text-green-700 text-sm p-3 rounded-md border border-green-200 mb-4">
            {success}
          </div>
        )}

        {/* Information Card */}
        <div className="bg-blue-50 rounded-xl p-6 border border-blue-200 mb-6">
          <div className="flex items-start">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
              <i className="ri-shield-check-line text-xl text-blue-600"></i>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">Enhanced Security</h3>
              <p className="text-sm text-blue-700 mb-3">
                Choose one biometric method to enable secure check-ins. You must keep at least one method enabled.
              </p>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• Required for automatic geofence check-ins</li>
                <li>• Optional for manual offsite check-ins</li>
                <li>• Your biometric stays on your device</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Biometric Methods */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Available Methods</h3>
          
          {biometricMethods.map((method) => (
            <div key={method.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start">
                  <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mr-4">
                    <i className={`${method.icon} text-xl text-gray-600`}></i>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 mb-1">{method.title}</h4>
                    <p className="text-sm text-gray-600 mb-3">{method.description}</p>
                    {!method.available && (
                      <p className="text-xs text-orange-600">Not available on this device</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center ml-4">
                  <input
                    type="checkbox"
                    id={`${method.id}-toggle`}
                    checked={method.enabled}
                    onChange={() => method.available && method.onToggle()}
                    className="sr-only"
                    disabled={!method.available}
                  />
                  <label 
                    htmlFor={`${method.id}-toggle`}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full cursor-pointer transition-colors ${
                      method.enabled ? 'bg-blue-600' : 'bg-gray-200'
                    } ${!method.available ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        method.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </label>
                </div>
              </div>

              {method.enabled ? (
                <div className="bg-green-50 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <i className="ri-check-line text-green-600 mr-2"></i>
                      <span className="text-sm font-medium text-green-900">
                        {method.registered ? 'Registered & Ready' : 'Enabled (Not Registered)'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleSetup(method.id)}
                      className="text-sm text-blue-600 font-medium hover:text-blue-700"
                    >
                      {method.registered ? 'Reconfigure' : 'Register Now'}
                    </button>
                  </div>
                  {method.registered && registeredBiometrics.registeredAt && (
                    <p className="text-xs text-green-600 mt-1">
                      Registered on {new Date(registeredBiometrics.registeredAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => handleSetup(method.id)}
                  disabled={!method.available}
                  className="w-full bg-gray-50 text-gray-700 py-3 px-4 !rounded-button font-medium hover:bg-gray-100 transition-colors disabled:opacity-50"
                >
                  {method.registered ? 'Re-enable & Reconfigure' : `Set Up ${method.title.split(' ')[0]}`}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Security Notes */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mt-6">
          <h4 className="font-semibold text-gray-900 mb-4">Security & Privacy</h4>
          <div className="space-y-3">
            <div className="flex items-start">
              <i className="ri-lock-line text-green-600 mr-3 mt-0.5"></i>
              <div>
                <p className="text-sm font-medium text-gray-900">Local Storage</p>
                <p className="text-sm text-gray-600">Your biometrics are verified by the device and not sent to servers</p>
              </div>
            </div>
            
            <div className="flex items-start">
              <i className="ri-shield-line text-green-600 mr-3 mt-0.5"></i>
              <div>
                <p className="text-sm font-medium text-gray-900">Encrypted Processing</p>
                <p className="text-sm text-gray-600">Verification uses hardware-level encryption</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Setup Modal */}
      {showSetupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className={`${setupType === 'fingerprint' ? 'ri-fingerprint-line' : 'ri-scan-line'} text-3xl text-blue-600`}></i>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Register {setupType === 'fingerprint' ? 'Fingerprint' : 'Face ID'}
              </h3>
              
              <p className="text-gray-600 text-sm mb-6">
                {setupType === 'fingerprint' 
                  ? 'Please complete the fingerprint prompt shown by your device'
                  : 'Please look at the camera when prompted. Ensure good lighting and a clear view of your face.'
                }
              </p>

              <button
                onClick={processSetup}
                disabled={busy}
                className="w-full bg-blue-600 text-white py-3 px-4 !rounded-button font-medium disabled:bg-gray-300"
              >
                {busy ? 'Processing...' : `Register ${setupType === 'fingerprint' ? 'Fingerprint' : 'Face ID'}`}
              </button>
              
              {setupType === 'faceid' && (
                <p className="text-xs text-gray-500 mt-3">
                  💡 Make sure your face is well-lit and clearly visible
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <BottomNavigation currentPath="/profile" />
    </div>
  );
}