import { Path, Circle, Rect } from 'react-native-svg';

/**
 * Profilde seçilebilen hazır avatarlar; rütbe yükseldikçe yenileri açılır.
 * Anahtarlar ve kurallar sunucudaki listeyle (routes/auth.js AVATARS) aynı olmalı.
 * Çizimler 24x24 altın çizgi simgedir; tasarımcı görselleri gelince yalnızca `ciz` değişir.
 */
export const RUTBE_PUANI = { Bronz: 0, Silver: 15, Gold: 50, Hero: 150, İkon: 400 };

export const AVATARLAR = [
  {
    key: 'top', ad: 'Futbol topu', rutbe: 'Bronz',
    ciz: () => (<>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M12 8.2l3.2 2.3-1.2 3.8h-4l-1.2-3.8L12 8.2Z" />
      <Path d="M12 8.2V3.2M15.2 10.5l4.6-1.6M14 14.3l2.9 4M10 14.3l-2.9 4M8.8 10.5L4.2 8.9" />
    </>),
  },
  {
    key: 'krampon', ad: 'Krampon', rutbe: 'Silver',
    ciz: () => (<>
      <Path d="M4 6.5h4.5l1.5 4.5c3.5.3 7 1.2 9.2 3 .9.8.8 2.5-.6 2.5H4.6C3.7 16.5 3 15.8 3 14.9V7.5c0-.6.4-1 1-1Z" />
      <Path d="M5.5 19.5v-3M10 19.5v-3M15 19.5v-3M8.5 6.5v4.5h1.5" />
    </>),
  },
  {
    key: 'forma', ad: 'Futbol forması', rutbe: 'Gold',
    ciz: () => (<>
      <Path d="M9 3.5L4 6l-1.5 5 3 1 1-2.2V20.5h11V9.8l1 2.2 3-1L19.5 6 15 3.5c-.5 1.4-1.6 2.2-3 2.2S9.5 4.9 9 3.5Z" />
      <Path d="M10 11.5v5M12.5 11.5h2v5h-2z" />
    </>),
  },
  {
    key: 'arma', ad: 'Kulüp arması', rutbe: 'Gold',
    ciz: () => (<>
      <Path d="M12 3l7.5 2.6v6.2c0 4.4-3.1 7.6-7.5 9.2-4.4-1.6-7.5-4.8-7.5-9.2V5.6L12 3Z" />
      <Path d="M12 8.2l1.2 2.5 2.7.3-2 1.9.5 2.7L12 14.3l-2.4 1.3.5-2.7-2-1.9 2.7-.3L12 8.2Z" />
    </>),
  },
  {
    key: 'siluet', ad: 'Silüet', rutbe: 'Hero',
    ciz: () => (<>
      <Circle cx="12" cy="7.5" r="3.5" />
      <Path d="M4.5 20.5c.6-4.4 3.6-7 7.5-7s6.9 2.6 7.5 7" />
    </>),
  },
  {
    key: 'maskot', ad: 'Maskot', rutbe: 'Hero',
    ciz: () => (<>
      <Path d="M4 4l4.5 3.5h7L20 4l-.8 8.5L12 20l-7.2-7.5L4 4Z" />
      <Path d="M8.8 11.5l1.7 1M15.2 11.5l-1.7 1M11 16h2l-1 1-1-1Z" />
    </>),
  },
  {
    key: 'kart', ad: 'FUT kartı', rutbe: 'İkon',
    ciz: () => (<>
      <Path d="M6 3.5h12v13.2L12 20.5l-6-3.8V3.5Z" />
      <Circle cx="12" cy="9" r="2.2" />
      <Path d="M8.5 15c.6-1.8 1.9-2.8 3.5-2.8s2.9 1 3.5 2.8M8 6h1.5" />
    </>),
  },
  {
    key: 'kupa', ad: 'Kupa', rutbe: 'İkon',
    ciz: () => (<>
      <Path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0V4Z" />
      <Path d="M7.5 6H4.5c0 2.6 1.3 4 3.3 4.2M16.5 6h3c0 2.6-1.3 4-3.3 4.2M12 13.5V17M8.5 20.5h7M9.5 17h5v3.5h-5z" />
    </>),
  },
  {
    key: 'tac', ad: 'Altın taç', yetkili: true,
    ciz: (renk) => (<>
      <Path d="M3.5 8l4.5 4 4-6.5 4 6.5 4.5-4-1.8 10H5.3L3.5 8Z" />
      <Rect x="5.3" y="18" width="13.4" height="2.5" rx="1" fill={renk} />
    </>),
  },
];

export function avatarBul(key) {
  return AVATARLAR.find((a) => a.key === key) || null;
}

/** Bu üye avatarı seçebilir mi; seçemiyorsa kilidin nedeni. */
export function avatarKilidi(avatar, user) {
  const yetkili = !!(user?.isAdmin || user?.isModerator);
  if (avatar.yetkili) return yetkili ? null : 'Yönetici';
  if (yetkili) return null;
  return (user?.forumPoints ?? 0) >= RUTBE_PUANI[avatar.rutbe] ? null : avatar.rutbe;
}
