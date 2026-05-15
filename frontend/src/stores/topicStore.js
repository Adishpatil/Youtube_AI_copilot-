/**
 * Zustand store for Topic Engine (Module 2) state.
 */
import { create } from 'zustand';

const API_BASE = 'http://localhost:8000/api';

const useTopicStore = create((set, get) => ({
  // State
  topics: [],
  trendsUsed: [],
  mode: null, // 'trending' | 'specific'
  seed: '',
  selectedTopic: null,
  isLoading: false,
  error: null,

  // Actions
  generateTrending: async (configId, region = 'IN', count = 8) => {
    set({ isLoading: true, error: null, topics: [], selectedTopic: null });
    try {
      const res = await fetch(`${API_BASE}/topics/trending`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel_config_id: configId,
          region,
          count,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to generate trending topics');
      }
      const data = await res.json();
      set({
        topics: data.topics,
        trendsUsed: data.trends_used || [],
        mode: 'trending',
        isLoading: false,
      });
      return data;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  generateSpecific: async (configId, seed, count = 8) => {
    set({ isLoading: true, error: null, topics: [], selectedTopic: null, seed });
    try {
      const res = await fetch(`${API_BASE}/topics/specific`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel_config_id: configId,
          seed,
          count,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to generate topics');
      }
      const data = await res.json();
      set({
        topics: data.topics,
        mode: 'specific',
        isLoading: false,
      });
      return data;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  selectTopic: async (configId, topic) => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch(`${API_BASE}/topics/select`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel_config_id: configId,
          topic,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to select topic');
      }
      const data = await res.json();
      set({ selectedTopic: { ...topic, project_id: data.project_id }, isLoading: false });
      return data;
    } catch (err) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  clearTopics: () => set({ topics: [], selectedTopic: null, mode: null, seed: '', trendsUsed: [] }),
  clearError: () => set({ error: null }),
}));

export default useTopicStore;
