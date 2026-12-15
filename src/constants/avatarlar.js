/** Profilde seçilebilen hazır avatarlar. Anahtarlar sunucudaki listeyle (routes/auth.js AVATARS) aynı olmalı. */
export const AVATARLAR = [
  { key: 'top', emoji: '⚽', renkler: ['#1f8a4c', '#0d4a28'] },
  { key: 'aslan', emoji: '🦁', renkler: ['#f2b233', '#b86a0c'] },
  { key: 'kartal', emoji: '🦅', renkler: ['#2b2b2b', '#000000'] },
  { key: 'kurt', emoji: '🐺', renkler: ['#5c6b7a', '#2a333d'] },
  { key: 'tac', emoji: '👑', renkler: ['#7a4fd1', '#3d2370'] },
  { key: 'simsek', emoji: '⚡', renkler: ['#f5d742', '#c78a00'] },
  { key: 'alev', emoji: '🔥', renkler: ['#e5482d', '#8f1d0c'] },
  { key: 'eldiven', emoji: '🧤', renkler: ['#2d7fe5', '#123e7a'] },
  { key: 'kupa', emoji: '🏆', renkler: ['#d4a017', '#6e4f00'] },
  { key: 'ejder', emoji: '🐉', renkler: ['#1fb5a0', '#0b5c50'] },
];

export function avatarBul(key) {
  return AVATARLAR.find((a) => a.key === key) || null;
}
