import { create } from 'zustand';
import { authService } from '../services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setUnauthorizedHandler } from '../services/api';

let stopAuthObserver;
let stopIdTokenObserver;

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: true,
  isAuthenticated: false,
  error: null,

  initAuth: async () => {
    if (!stopAuthObserver) {
      stopAuthObserver = authService.observeAuth((identity) =>
        set((state) =>
          state.user?.firebaseUid === identity?.uid
            ? {}
            : { user: null, isAuthenticated: false },
        ),
      );
    }
    if (!stopIdTokenObserver) {
      stopIdTokenObserver = authService.observeIdToken(async (identity) => {
        if (identity) {
          try {
            const token = await identity.getIdToken();
            await AsyncStorage.setItem('token', token);
          } catch {}
        }
      });
    }

    setUnauthorizedHandler(() =>
      set({ user: null, isAuthenticated: false, loading: false }),
    );

    set({ loading: true, error: null });

    // 1. Fast optimistic hydration from AsyncStorage if available
    try {
      const cached = await authService.getCurrentUser();
      if (cached) {
        set({ user: cached, isAuthenticated: true });
      }
    } catch {}

    // 2. Authoritative verification against Firebase and backend session
    try {
      const currentUser = await authService.restoreSession();
      set({
        user: currentUser,
        isAuthenticated: !!currentUser,
        loading: false,
        error: null,
      });
    } catch (err) {
      // If we still have a valid cached user matching Firebase UID, maintain session
      const cached = await authService.getCurrentUser();
      if (cached && authService.isCurrentSession(cached)) {
        set({
          user: cached,
          isAuthenticated: true,
          loading: false,
          error: null,
        });
      } else {
        set({
          error: err.message,
          loading: false,
          user: null,
          isAuthenticated: false,
        });
      }
    }
  },

  refreshSession: async () => {
    try {
      const currentUser = await authService.restoreSession();
      if (currentUser) {
        set({ user: currentUser, isAuthenticated: true });
      }
      return currentUser;
    } catch {
      return null;
    }
  },

  login: async (email, password) => {
    set({ error: null, loading: true });
    try {
      const res = await authService.login({ email, password });
      const data = res.data;
      if (!authService.isCurrentSession(data)) {
        throw new Error('Your account changed. Please sign in again.');
      }
      await AsyncStorage.setItem('token', data.token);
      await AsyncStorage.setItem('user', JSON.stringify(data));
      if (!authService.isCurrentSession(data)) {
        throw new Error('Your account changed. Please sign in again.');
      }
      set({ user: data, isAuthenticated: true, loading: false });
      return data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  register: async (payload) => {
    set({ error: null, loading: true });
    try {
      const res = await authService.register(payload);
      set({ loading: false });
      return res.data;
    } catch (err) {
      set({ error: err.message, loading: false });
      throw err;
    }
  },

  verifyEmail: async (code) => {
    set({ error: null });
    try {
      const res = await authService.verifyEmail(code);
      return res.data;
    } catch (err) {
      set({ error: err.message });
      throw err;
    }
  },

  logout: async () => {
    set({ user: null, isAuthenticated: false, loading: false, error: null });
    try {
      await authService.logout();
    } catch (err) {
      set({ error: err.message });
    }
  },
}));
