import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Button, Input, Card } from '../../components/ui';
import useAuthStore from '../../store/authStore';
import api, { setAuthToken, setRefreshToken, setUser as persistUser } from '../../services/api';

const Login = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [show2FA, setShow2FA] = useState(false);
  const [tempAuthData, setTempAuthData] = useState(null);
  const { register, handleSubmit, formState: { errors }, watch } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // api.post returns the sanitized response.data (see services/api.js)
      const response = await api.post('/api/auth/Login', {
        email: data.email,
        password: data.password,
      });

      if (response?.success) {
        const payload = response.data;

        // Check if 2FA is required (support either top-level or inside user)
        const requires2FA = payload?.requires2FA || payload?.user?.requires2FA;

        if (requires2FA) {
          // Keep minimal data needed to verify 2FA
          setTempAuthData({ userId: payload?.user?.userId || payload?.userId, payload });
          setShow2FA(true);
          toast('Please enter your 2FA code', { icon: '🔒' });
        } else {
          completeLogin(payload);
        }
      } else {
        toast.error(response?.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error(error?.response?.data?.message || error.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const verify2FA = async (data) => {
    setLoading(true);
    try {
      const userId = tempAuthData?.userId || tempAuthData?.payload?.user?.userId;

      const response = await api.post('/api/auth/Verify2FA', {
        userId,
        code: data.code2fa,
      });

      if (response?.success) {
        completeLogin(response.data);
      } else {
        toast.error(response?.message || 'Invalid 2FA code');
      }
    } catch (error) {
      console.error('2FA error', error);
      toast.error(error?.response?.data?.message || '2FA verification failed');
    } finally {
      setLoading(false);
    }
  };

  const completeLogin = (data) => {
    // Persist tokens and user for API client and store
    try {
      if (data.token) setAuthToken(data.token);
      if (data.refreshToken) setRefreshToken(data.refreshToken);
      if (data.user) persistUser(data.user);
    } catch (err) {
      console.warn('Failed to persist auth to api client/localStorage', err);
    }

    setAuth({
      user: data.user,
      token: data.token,
      refreshToken: data.refreshToken,
    });

    toast.success('Login successful!', { icon: '🎉' });

    // Redirect based on role
    const role = data.user?.role || data.user?.roleName;
    if (role === 'SuperAdmin' || data.user.roleId === 1) {
      navigate('/superadmin/dashboard');
    } else if (role === 'CompanyAdmin' || data.user.roleId === 2) {
      navigate('/company/dashboard');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-white to-pink-50 px-4 py-12 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <Card className="w-full max-w-md relative z-10" shadow="xl">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl mb-4 shadow-lg shadow-purple-200">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h1>
          <p className="text-gray-500">Sign in to continue to your dashboard</p>
        </div>

        {!show2FA ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                </svg>
              }
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
              error={errors.email?.message}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter your password"
              icon={
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              }
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters',
                },
              })}
              error={errors.password?.message}
            />

            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer group">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500 focus:ring-offset-0 transition-all"
                />
                <span className="ml-2 text-sm text-gray-600 group-hover:text-gray-900 transition-colors">Remember me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-purple-600 hover:text-purple-700 transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <Button type="submit" fullWidth loading={loading} size="lg">
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSubmit(verify2FA)} className="space-y-5">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Two-Factor Authentication</h2>
              <p className="text-gray-500">Enter the 6-digit code from your authenticator app</p>
            </div>

            <Input
              label="Authentication Code"
              type="text"
              placeholder="000000"
              maxLength={6}
              className="text-center text-2xl font-mono tracking-widest"
              {...register('code2fa', {
                required: '2FA code is required',
                pattern: {
                  value: /^[0-9]{6}$/,
                  message: 'Code must be 6 digits',
                },
              })}
              error={errors.code2fa?.message}
            />

            <div className="flex gap-3">
              <Button type="button" variant="secondary" fullWidth onClick={() => setShow2FA(false)}>
                Back
              </Button>
              <Button type="submit" fullWidth loading={loading}>
                Verify
              </Button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-purple-600 hover:text-purple-700 transition-colors">
              Sign up for free
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Login;
