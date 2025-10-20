import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button, Card, Input, Badge, Modal } from '../components/ui';
import { useForm } from 'react-hook-form';
import useAuthStore from '../store/authStore';
import api from '../services/api';

const Profile = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showDisable2FAModal, setShowDisable2FAModal] = useState(false);
  const [has2FA, setHas2FA] = useState(user?.twoFactorEnabled || false);
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    defaultValues: {
      firstName: user?.firstName,
      lastName: user?.lastName,
      email: user?.email,
    },
  });

  const handleUpdateProfile = async (data) => {
    setLoading(true);
    try {
      const response = await api.put('/api/auth/UpdateProfile', data);

      if (response.data.success) {
        toast.success('Profile updated successfully');
      }
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/api/auth/ChangePassword', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });

      if (response.data.success) {
        toast.success('Password changed successfully');
      }
    } catch (error) {
      toast.error('Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleEnable2FA = () => {
    navigate('/setup-2fa');
  };

  const handleDisable2FA = async () => {
    setLoading(true);
    try {
      const response = await api.post('/api/auth/Disable2FA');

      if (response.data.success) {
        setHas2FA(false);
        setShowDisable2FAModal(false);
        toast.success('2FA disabled successfully');
      }
    } catch (error) {
      toast.error('Failed to disable 2FA');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-500 mt-2">Manage your account settings and preferences</p>
      </div>

      {/* Account Information */}
      <Card title="Account Information" shadow="lg">
        <form onSubmit={handleSubmit(handleUpdateProfile)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="First Name"
              {...register('firstName', { required: 'First name is required' })}
              error={errors.firstName?.message}
            />
            <Input
              label="Last Name"
              {...register('lastName', { required: 'Last name is required' })}
              error={errors.lastName?.message}
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            disabled
            {...register('email')}
            helperText="Email cannot be changed"
          />

          <div className="flex items-center space-x-4">
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-700">Role</p>
              <Badge variant="primary" size="md">
                {user?.roleName || user?.role}
              </Badge>
            </div>
            {user?.companyName && (
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-700">Company</p>
                <p className="text-gray-900">{user.companyName}</p>
              </div>
            )}
          </div>

          <Button type="submit" loading={loading}>
            Save Changes
          </Button>
        </form>
      </Card>

      {/* Two-Factor Authentication */}
      <Card
        title="Two-Factor Authentication"
        subtitle="Add an extra layer of security to your account"
        shadow="lg"
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${has2FA ? 'bg-green-100' : 'bg-gray-100'}`}>
                <svg className={`w-6 h-6 ${has2FA ? 'text-green-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900">
                  {has2FA ? '2FA Enabled' : '2FA Disabled'}
                </p>
                <p className="text-sm text-gray-500">
                  {has2FA
                    ? 'Your account is protected with two-factor authentication'
                    : 'Protect your account with an extra layer of security'}
                </p>
              </div>
            </div>

            {has2FA ? (
              <Button variant="danger" onClick={() => setShowDisable2FAModal(true)}>
                Disable 2FA
              </Button>
            ) : (
              <Button onClick={handleEnable2FA}>
                Enable 2FA
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Change Password */}
      <Card title="Change Password" shadow="lg">
        <form onSubmit={handleSubmit(handleChangePassword)} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            {...register('currentPassword', { required: 'Current password is required' })}
            error={errors.currentPassword?.message}
          />
          <Input
            label="New Password"
            type="password"
            {...register('newPassword', {
              required: 'New password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' }
            })}
            error={errors.newPassword?.message}
          />
          <Input
            label="Confirm New Password"
            type="password"
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: value => value === watch('newPassword') || 'Passwords do not match'
            })}
            error={errors.confirmPassword?.message}
          />

          <Button type="submit" loading={loading}>
            Change Password
          </Button>
        </form>
      </Card>

      {/* Disable 2FA Modal */}
      <Modal
        isOpen={showDisable2FAModal}
        onClose={() => setShowDisable2FAModal(false)}
        title="Disable Two-Factor Authentication"
        footer={
          <div className="flex gap-3">
            <Button variant="secondary" fullWidth onClick={() => setShowDisable2FAModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" fullWidth loading={loading} onClick={handleDisable2FA}>
              Disable 2FA
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
            <div className="flex">
              <svg className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="ml-3">
                <h3 className="text-sm font-semibold text-yellow-900">Warning</h3>
                <p className="mt-1 text-sm text-yellow-700">
                  Disabling two-factor authentication will make your account less secure. Are you sure you want to continue?
                </p>
              </div>
            </div>
          </div>
          <p className="text-gray-600">
            Your account will only be protected by your password after disabling 2FA.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default Profile;
