import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      loading: false,

      setAuth: (data) => {
        set({
          user: data.user,
          token: data.token,
          refreshToken: data.refreshToken,
          isAuthenticated: true,
        });
      },

      setUser: (user) => {
        set({ user });
      },

      updateToken: (token, refreshToken) => {
        set({ token, refreshToken });
      },

      logout: () => {
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
        });
        localStorage.removeItem('auth-storage');
      },

      setLoading: (loading) => {
        set({ loading });
      },

      hasRole: (role) => {
        const { user } = get();
        if (!user) return false;
        return user.role === role || user.roleName === role;
      },

      isSuperAdmin: () => {
        const { user } = get();
        return user?.role === 'SuperAdmin' || user?.roleId === 1;
      },

      isCompanyAdmin: () => {
        const { user } = get();
        return user?.role === 'CompanyAdmin' || user?.roleId === 2;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
