import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRenkler, FONT } from '../../constants/theme';
import { useKanalStore } from '../../store/kanalStore';
import { useAuthStore } from '../../store/authStore';
import { FORUM_KATEGORILERI, vipGorebilir } from '../../constants/forum';

const SAYFALAR = [
  { yol: '/anasayfa', label: 'Ana Sayfa', emoji: '🏠' },
  { yol: '/forum', label: 'Forum', emoji: '💬' },
  { yol: '/content', label: 'İçerik', emoji: '📅' },
  { yol: '/sbc', label: 'SBC', emoji: '🧩' },
  { yol: '/evrimler', label: 'Evrimler', emoji: '🧬' },
  { yol: '/forum/kaydedilenler', label: 'Kaydedilenler', emoji: '⭐' },
  { yol: '/bildirimler', label: 'Bildirimler', emoji: '🔔' },
  { yol: '/profil', label: 'Profil', emoji: '👤' },
];

/**
 * Ana sayfanın sol üstündeki menü: sayfalara kısayol ve kanallar.
 * Kanal adına dokunmak o kanalı açar; sağdaki tik kanalı gösterir/gizler.
 */
export default function YanMenu({ acik, onKapat }) {
  const RENKLER = useRenkler();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const gizli = useKanalStore((s) => s.gizli);
  const degistir = useKanalStore((s) => s.degistir);
  const kanallar = FORUM_KATEGORILERI.filter((k) => k.key !== 'vip' || vipGorebilir(user));

  const git = (yol, params) => {
    onKapat();
    router.navigate(params ? { pathname: yol, params } : yol);
  };
  const bolum = (metin) => <Text style={[styles.bolum, { color: RENKLER.vurgu }]}>{metin}</Text>;

  return (
    <Modal visible={acik} transparent animationType="fade" onRequestClose={onKapat}>
      <View style={styles.kap}>
        <View style={[styles.kutu, { backgroundColor: RENKLER.bg2, borderColor: RENKLER.ayrici, paddingTop: insets.top + 14, paddingBottom: insets.bottom + 10 }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {bolum('SAYFALAR')}
            {SAYFALAR.map((s) => (
              <Pressable key={s.yol} onPress={() => git(s.yol)} style={[styles.satir, { borderBottomColor: RENKLER.ayrici }]} accessibilityRole="button" accessibilityLabel={s.label}>
                <Text style={styles.emoji}>{s.emoji}</Text>
                <Text style={[styles.ad, { color: RENKLER.metin }]}>{s.label}</Text>
                <Text style={[styles.ok, { color: RENKLER.metinUcuncul }]}>›</Text>
              </Pressable>
            ))}
            {bolum('KANALLAR')}
            <Text style={[styles.ipucu, { color: RENKLER.metinIkincil }]}>Kanala dokun, açılsın. Tikini kaldırdığın kanal listelerde görünmez.</Text>
            {kanallar.map((k) => {
              const tikli = !gizli.includes(k.key);
              return (
                <View key={k.key} style={[styles.satir, { borderBottomColor: RENKLER.ayrici }]}>
                  <Pressable onPress={() => git('/forum', { kategori: k.key, an: String(Date.now()) })} style={styles.kanalAc} accessibilityRole="button" accessibilityLabel={`${k.label} kanalını aç`}>
                    <Text style={styles.emoji}>{k.emoji}</Text>
                    <Text style={[styles.ad, { color: RENKLER.metin }]}>{k.label}</Text>
                  </Pressable>
                  {k.key === 'vip' ? null : (
                    <Pressable
                      onPress={() => degistir(k.key)}
                      hitSlop={10}
                      style={[styles.tik, { borderColor: tikli ? RENKLER.vurgu : RENKLER.metinUcuncul, backgroundColor: tikli ? RENKLER.vurgu : 'transparent' }]}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: tikli }}
                      accessibilityLabel={k.label}
                    >
                      {tikli ? <Text style={{ color: RENKLER.vurguUstu, fontWeight: '900', fontSize: 14 }}>✓</Text> : null}
                    </Pressable>
                  )}
                </View>
              );
            })}
          </ScrollView>
        </View>
        <Pressable style={{ flex: 1 }} onPress={onKapat} accessibilityRole="button" accessibilityLabel="Menüyü kapat" />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  kap: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.6)' },
  kutu: { width: '82%', maxWidth: 340, borderRightWidth: 1, paddingHorizontal: 18 },
  bolum: { fontFamily: FONT.etiketItalik, fontSize: 15, letterSpacing: 1, marginTop: 14, marginBottom: 2 },
  ipucu: { fontSize: 12.5, lineHeight: 17, marginBottom: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderBottomWidth: 1 },
  kanalAc: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  emoji: { fontSize: 18, width: 26, textAlign: 'center' },
  ad: { flex: 1, fontSize: 15.5, fontWeight: '600' },
  ok: { fontSize: 22 },
  tik: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
