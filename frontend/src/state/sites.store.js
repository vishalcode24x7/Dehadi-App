import { create } from 'zustand'

export const useSitesStore = create((set) => ({
  sites: [],
  summary: null,
  site: null,
  payments: [],
  loading: false,
  error: '',
  setSites: (sites) =>
    set((state) => ({
      sites: typeof sites === 'function' ? sites(state.sites) : sites,
    })),
  setSummary: (summary) => set({ summary }),
  setSite: (site) => set({ site }),
  setPayments: (payments) => set({ payments }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
}))
