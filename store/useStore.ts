import { create } from 'zustand';

interface State {
  isAuthenticated: boolean;
  masterKey: string | null;
  hasMasterPassword: boolean | null;
  setAuthenticated: (key: string) => void;
  setHasMasterPassword: (val: boolean) => void;
  logout: () => void;
}

export const useStore = create<State>((set) => ({
  isAuthenticated: false,
  masterKey: null,
  hasMasterPassword: null,
  setAuthenticated: (key) => set({ isAuthenticated: true, masterKey: key }),
  setHasMasterPassword: (val) => set({ hasMasterPassword: val }),
  logout: () => set({ isAuthenticated: false, masterKey: null }),
}));
