import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Button, Input, Card } from '../../components/ui';
import QRCode from 'qrcode';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';

const Setup2FA = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Generate, 2: Verify
  const { register, handleSubmit, formState: { errors } } = useForm();

  useEffect(() => {
    generateQRCode();
  }, []);

  const generateQRCode = async () => {
    try {
      const response = await api.post('/api/auth/Generate2FASecret');

      if (response.data.success) {
        const { secret, qrCodeUrl } = response.data.data;
        setSecret(secret);

        // Generate QR code image
        const qr = await QRCode.toDataURL(qrCodeUrl);
        setQrCode(qr);
      }
    } catch (error) {
      toast.error('Failed to generate 2FA code');
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await api.post('/api/auth/Enable2FA', {
        secret: secret,
        code: data.verificationCode,
      });

      if (response.data.success) {
        toast.success('2FA enabled successfully!');
        navigate('/');
      } else {
        toast.error('Invalid verification code');
      }
    } catch (error) {
      toast.error('Failed to enable 2FA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-pink-50 px-4 py-12">
      <Card className="w-full max-w-2xl" shadow="xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Set Up Two-Factor Authentication</h1>
          <p className="text-gray-500">Add an extra layer of security to your account</p>
        </div>

        {step === 1 ? (
          <div className="space-y-6">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-semibold text-blue-900">Before you start</h3>
                  <p className="mt-1 text-sm text-blue-700">
                    You'll need an authenticator app like Google Authenticator, Authy, or Microsoft Authenticator installed on your phone.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Step 1: Scan QR Code</h3>
              <p className="text-gray-600">Open your authenticator app and scan this QR code:</p>

              {qrCode && (
                <div className="flex justify-center bg-white p-6 rounded-xl border-2 border-gray-200">
                  <img src={qrCode} alt="2FA QR Code" className="w-64 h-64" />
                </div>
              )}

              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                <p className="text-sm font-semibold text-gray-700 mb-2">Can't scan the QR code?</p>
                <p className="text-xs text-gray-600 mb-2">Enter this code manually:</p>
                <div className="bg-white px-4 py-3 rounded-lg border border-gray-300 font-mono text-sm text-center">
                  {secret}
                </div>
              </div>
            </div>

            <Button fullWidth size="lg" onClick={() => setStep(2)}>
              Continue to Verification
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Step 2: Verify Setup</h3>
              <p className="text-gray-600">Enter the 6-digit code from your authenticator app:</p>

              <Input
                label="Verification Code"
                type="text"
                placeholder="000000"
                maxLength={6}
                className="text-center text-2xl font-mono tracking-widest"
                {...register('verificationCode', {
                  required: 'Verification code is required',
                  pattern: {
                    value: /^[0-9]{6}$/,
                    message: 'Code must be 6 digits',
                  },
                })}
                error={errors.verificationCode?.message}
              />
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="secondary" fullWidth onClick={() => setStep(1)}>
                Back
              </Button>
              <Button type="submit" fullWidth loading={loading}>
                Enable 2FA
              </Button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-gray-100">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-semibold text-yellow-900">Important</h3>
                <p className="mt-1 text-sm text-yellow-700">
                  Save your backup codes in a safe place. You'll need them if you lose access to your authenticator app.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Setup2FA;
