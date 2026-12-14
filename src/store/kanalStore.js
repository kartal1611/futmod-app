import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { FORUM_KATEGORILERI } from '../constants/forum';

const GIZLI_KEY = 'futchat_gizli_kanallar';

/** Üyenin kapattığı kanallar: sekmelerde, "Tümü" akışında ve ana sayfada görünmez. Telefonda saklanır. */
export const useKanalStore = create((set, get) => ({
  gizli: [],

  init: async () => {
    try {
      const kayit = JSON.parse((await SecureStore.getItemAsync(GIZLI_KEY)) || '[]');
      set({ gizli: kayit.filter((k) => FORUM_KATEGORILERI.some((f) => f.key === k)) });
    } catch { /* bozuk kayıt: hepsi açık kalır */ }
  },

  degistir: async (key) => {
    const { gizli } = get();
    const yeni = gizli.includes(key) ? gizli.filter((k) => k !== key) : [...gizli, key];
    set({ gizli: yeni });
    try { await SecureStore.setItemAsync(GIZLI_KEY, JSON.stringify(yeni)); } catch { /* en iyi çaba */ }
  },
}));
