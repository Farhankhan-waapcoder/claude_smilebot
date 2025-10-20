import { create } from 'zustand';

const useAppStore = create((set) => ({
  sidebarOpen: true,
  currentCompany: null,
  notifications: [],
  loading: false,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  setCurrentCompany: (company) => set({ currentCompany: company }),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [...state.notifications, { ...notification, id: Date.now() }],
    })),

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  clearNotifications: () => set({ notifications: [] }),

  setLoading: (loading) => set({ loading }),
}));

export default useAppStore;
