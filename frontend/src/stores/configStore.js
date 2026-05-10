/**
 * Zustand store for managing channel configuration state.
 */
import { create } from 'zustand';

const API_BASE = 'http://localhost:8000/api';

const useConfigStore = create((set, get) => ({
  // State
  configs: [],
  activeConfig: null,
  isLoading: false,
  error: null,

  // Actions
  fetchConfigs: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/config/`);
      if (!res.ok) throw new Error('Failed to fetch configs');
      const data = await res.json();
      const active = data.find((c) => c.is_active) || null;
      set({ configs: data, activeConfig: active, isLoading: false });
    } catch (err) {
      set({ error: err.message, isLoading: false });
    }
  },

  createConfig: async (name, config) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/config/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, config }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to create config');
      }
      const created = await res.json();
      set((s) => ({
        configs: [created, ...s.configs],
        activeConfig: created.is_active ? created : s.activeConfig,
        isLoading: false,
      }));
      return created;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  updateConfig: async (id, name, config) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/config/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, config }),
      });
      if (!res.ok) throw new Error('Failed to update config');
      const updated = await res.json();
      set((s) => ({
        configs: s.configs.map((c) => (c.id === id ? updated : c)),
        activeConfig: updated.is_active ? updated : s.activeConfig,
        isLoading: false,
      }));
      return updated;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  deleteConfig: async (id) => {
    try {
      const res = await fetch(`${API_BASE}/config/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete config');
      set((s) => ({
        configs: s.configs.filter((c) => c.id !== id),
        activeConfig: s.activeConfig?.id === id ? null : s.activeConfig,
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  activateConfig: async (id) => {
    try {
      const res = await fetch(`${API_BASE}/config/${id}/activate`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to activate config');
      const activated = await res.json();
      set((s) => ({
        configs: s.configs.map((c) => ({
          ...c,
          is_active: c.id === id,
        })),
        activeConfig: activated,
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  clearError: () => set({ error: null }),
}));

export default useConfigStore;
