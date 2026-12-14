import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRenkler, FONT } from '../constants/theme';

/** Alttan açılan seçim listesi. `secili` dizisindekiler tikli görünür; kapanışı çağıran yönetir. */
export default function SecimModali({ acik, baslik, aciklama, secenekler, secili = [], onSec, onKapat, kapatMetni = 'Vazgeç' }) {
  const RENKLER = useRenkler();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={acik} transparent animationType="slide" onRequestClose={onKapat}>
      <View style={styles.kap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onKapat} accessibilityRole="button" accessibilityLabel="Kapat" />
        <View style={[styles.kutu, { backgroundColor: RENKLER.bg2, borderColor: RENKLER.ayrici, paddingBottom: insets.bottom + 14 }]}>
          <Text style={[styles.baslik, { color: RENKLER.metin }]}>{baslik}</Text>
          {aciklama ? <Text style={[styles.aciklama, { color: RENKLER.metinIkincil }]}>{aciklama}</Text> : null}
          <ScrollView style={{ flexShrink: 1, marginTop: 8 }}>
            {secenekler.map((s) => {
              const tikli = secili.includes(s.key);
              return (
                <Pressable
                  key={s.key}
                  onPress={() => onSec(s.key)}
                  style={[styles.satir, { borderBottomColor: RENKLER.ayrici }]}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: tikli }}
                  accessibilityLabel={s.label}
                >
                  <Text style={styles.emoji}>{s.emoji}</Text>
                  <Text style={[styles.ad, { color: RENKLER.metin }]}>{s.label}</Text>
                  <View style={[styles.tik, { borderColor: tikli ? RENKLER.vurgu : RENKLER.metinUcuncul, backgroundColor: tikli ? RENKLER.vurgu : 'transparent' }]}>
                    {tikli ? <Text style={{ color: RENKLER.vurguUstu, fontWeight: '900', fontSize: 14 }}>✓</Text> : null}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
          <Pressable onPress={onKapat} style={[styles.kapat, { backgroundColor: RENKLER.vurgu }]} accessibilityRole="button">
            <Text style={[styles.kapatMetin, { color: RENKLER.vurguUstu }]}>{kapatMetni}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  kap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  kutu: { maxHeight: '82%', borderTopLeftRadius: 18, borderTopRightRadius: 18, borderWidth: 1, paddingHorizontal: 18, paddingTop: 18 },
  baslik: { fontFamily: FONT.baslik, fontSize: 25 },
  aciklama: { fontSize: 13.5, lineHeight: 19, marginTop: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, borderBottomWidth: 1 },
  emoji: { fontSize: 18, width: 26, textAlign: 'center' },
  ad: { flex: 1, fontSize: 15.5, fontWeight: '600' },
  tik: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  kapat: { marginTop: 14, minHeight: 48, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kapatMetin: { fontFamily: FONT.etiketItalik, fontSize: 18, letterSpacing: 0.5 },
});
