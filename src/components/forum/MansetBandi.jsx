import { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, ScrollView, Linking, StyleSheet, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { useRenkler, FONT } from '../../constants/theme';
import { tamGorselUrl } from '../../constants/forum';

const SURE_MS = 5000;
const YUKSEKLIK = 186;
const KARSILAMA = { id: 'karsilama', title: 'FutChat topluluğuna hoş geldin!', subtitle: 'Leak, taktik, SBC ve daha fazlası tek yerde.' };

/** Ana sayfanın kendi kendine dönen manşeti. Slaytlar yönetim panelinden gelir; hiç yoksa karşılama görünür. */
export default function MansetBandi({ slaytlar }) {
  const RENKLER = useRenkler();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const genislik = width - 32;
  const liste = slaytlar.length > 0 ? slaytlar : [KARSILAMA];
  const imza = liste.map((s) => s.id).join('|');
  const ref = useRef(null);
  const sayfaRef = useRef(0);
  const suruklenir = useRef(false);
  const [sayfa, setSayfa] = useState(0);

  useEffect(() => { sayfaRef.current = 0; setSayfa(0); }, [imza]);
  useEffect(() => {
    if (liste.length < 2) return undefined;
    const z = setInterval(() => {
      if (suruklenir.current) return;
      sayfaRef.current = (sayfaRef.current + 1) % liste.length;
      setSayfa(sayfaRef.current);
      ref.current?.scrollTo({ x: sayfaRef.current * genislik, animated: true });
    }, SURE_MS);
    return () => clearInterval(z);
  }, [imza, genislik, liste.length]);

  const ac = (s) => {
    if (s.threadId) router.push(`/forum/${s.threadId}`, { withAnchor: true });
    else if (s.linkUrl) Linking.openURL(s.linkUrl).catch(() => {});
  };

  return (
    <View style={[styles.kap, { borderColor: RENKLER.ayrici }]}>
      <ScrollView
        key={imza}
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollBeginDrag={() => { suruklenir.current = true; }}
        onScrollEndDrag={() => { suruklenir.current = false; }}
        onMomentumScrollEnd={(e) => {
          suruklenir.current = false;
          sayfaRef.current = Math.round(e.nativeEvent.contentOffset.x / genislik);
          setSayfa(sayfaRef.current);
        }}
      >
        {liste.map((s) => (
          <Pressable key={s.id} onPress={() => ac(s)} style={{ width: genislik, height: YUKSEKLIK, backgroundColor: '#0c0d10' }} accessibilityRole="button" accessibilityLabel={s.title}>
            {s.imageUrl ? (
              <Image source={{ uri: tamGorselUrl(s.imageUrl) }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            ) : (
              <Svg width={genislik} height={YUKSEKLIK} viewBox="0 0 360 186" preserveAspectRatio="xMaxYMid slice" style={StyleSheet.absoluteFill}>
                <Path d="M300 0h60v70L250 186h-70Z" fill={RENKLER.vurgu} opacity={0.16} />
                <Path d="M352 0h8v28L210 186h-34Z" fill={RENKLER.vurgu} opacity={0.5} />
                <Path d="M232 46h112l-24 27h-38l-6 14h41l-72 62 18-42h-28l18-30h-37z" fill={RENKLER.vurgu} />
              </Svg>
            )}
            {/* Yazı her fotoğrafın üstünde okunsun diye soldan ve alttan koyulaşır. */}
            <LinearGradient colors={s.imageUrl ? ['rgba(8,9,11,0.9)', 'rgba(8,9,11,0.5)', 'rgba(8,9,11,0.05)'] : ['rgba(8,9,11,0.85)', 'rgba(8,9,11,0)']} start={{ x: 0, y: 0.6 }} end={{ x: 1, y: 0.3 }} style={StyleSheet.absoluteFill} />
            <View style={styles.yazi}>
              <Text style={styles.baslik} numberOfLines={3}>{s.title.toLocaleUpperCase('tr-TR')}</Text>
              {s.subtitle ? <Text style={styles.alt} numberOfLines={2}>{s.subtitle}</Text> : null}
            </View>
          </Pressable>
        ))}
      </ScrollView>
      {liste.length > 1 ? (
        <View style={styles.noktalar} pointerEvents="none">
          {liste.map((s, i) => <View key={s.id} style={[styles.nokta, { backgroundColor: i === sayfa ? RENKLER.vurgu : 'rgba(255,255,255,0.45)' }]} />)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  kap: { borderRadius: 16, borderWidth: 1, overflow: 'hidden', height: YUKSEKLIK + 2 },
  yazi: { flex: 1, width: '68%', justifyContent: 'center', paddingLeft: 18, paddingBottom: 8 },
  baslik: { fontFamily: FONT.dev, fontSize: 30, lineHeight: 31, color: '#fff' },
  alt: { fontSize: 13.5, lineHeight: 18, color: 'rgba(255,255,255,0.85)', marginTop: 6 },
  noktalar: { position: 'absolute', bottom: 10, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 7 },
  nokta: { width: 7, height: 7, borderRadius: 4 },
});
