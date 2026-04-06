import { create } from 'zustand';

interface User {
  user_id: string;
  email: string;
}

interface Org {
  id: string;
  name: string;
  role: string;
}

interface AuthStore {
  user: User | null;
  currentOrg: Org | null;
  orgs: Org[];
  setUser: (user: User | null) => void;
  setCurrentOrg: (org: Org) => void;
  setOrgs: (orgs: Org[]) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  currentOrg: null,
  orgs: [],
  setUser: (user) => set({ user }),
  setCurrentOrg: (org) => set({ currentOrg: org }),
  setOrgs: (orgs) => set({ orgs }),
  logout: () => {
    if (typeof window !== 'undefined') localStorage.clear();
    set({ user: null, currentOrg: null, orgs: [] });
  },
}));
