import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useRenkler, FONT } from '../../constants/theme';
import { KANAL_IKONLARI } from '../nav/KanalIkonlari';
import { tamGorselUrl, zamanFormatla } from '../../constants/forum';

/** Haber sitesi düzeninde konu: solda kare görsel, sağda başlık, altta zaman ve yorum sayısı. */
export default function HaberSatiri({ baslik: b }) {
  const RENKLER = useRenkler();
  const router = useRouter();
  const Ikon = KANAL_IKONLARI[b.category] || KANAL_IKONLARI.genel;
  const gorsel = tamGorselUrl(b.imageUrls[0]);
  return (
    <Pressable onPress={() => router.push(`/forum/${b.id}`, { withAnchor: true })} style={[styles.kart, { backgroundColor: RENKLER.bg2, borderColor: RENKLER.ayrici }]} accessibilityRole="button">
      {gorsel ? <Image source={{ uri: gorsel }} style={[styles.gorsel, { backgroundColor: RENKLER.bg3 }]} resizeMode="cover" /> : (
        <View style={[styles.gorsel, styles.bosGorsel, { backgroundColor: RENKLER.bg3 }]}><Ikon renk={RENKLER.vurgu} boyut={36} /></View>
      )}
      <View style={styles.yazi}>
        <Text style={[styles.baslik, { color: RENKLER.metin }]} numberOfLines={3}>{b.title}</Text>
        <Text style={[styles.alt, { color: RENKLER.metinIkincil }]} numberOfLines={1}>{zamanFormatla(b.createdAt)}   💬 {b.commentCount}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kart: { flexDirection: 'row', gap: 13, padding: 9, borderRadius: 14, borderWidth: 1 },
  gorsel: { width: 98, height: 98, borderRadius: 10 },
  bosGorsel: { alignItems: 'center', justifyContent: 'center' },
  yazi: { flex: 1, justifyContent: 'space-between', paddingVertical: 4 },
  baslik: { fontFamily: FONT.baslik, fontSize: 20, lineHeight: 22 },
  alt: { fontSize: 12.5, fontWeight: '600' },
});
