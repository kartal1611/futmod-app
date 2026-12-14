import { useState } from 'react';
import { Modal, View, Text, Image, Pressable, ScrollView, ActivityIndicator, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MAKS_YAKINLIK = 4;

function Sayfa({ url, genislik, yukseklik, onYakinlik }) {
  const [yukleniyor, setYukleniyor] = useState(true);
  return (
    <ScrollView
      style={{ width: genislik, height: yukseklik }}
      contentContainerStyle={{ width: genislik, height: yukseklik }}
      maximumZoomScale={MAKS_YAKINLIK}
      minimumZoomScale={1}
      bouncesZoom
      centerContent
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={32}
      onScroll={(e) => onYakinlik((e.nativeEvent.zoomScale ?? 1) > 1.01)}
    >
      <Image source={{ uri: url }} style={{ width: genislik, height: yukseklik }} resizeMode="contain" onLoadEnd={() => setYukleniyor(false)} />
      {yukleniyor ? <ActivityIndicator size="large" color="#ffffff" style={StyleSheet.absoluteFill} /> : null}
    </ScrollView>
  );
}

/** Tam ekran görseller: iki parmakla yaklaşır, yana kaydırınca sıradaki açılır. `ilk` null ise kapalıdır. */
export default function GorselGoruntuleyici({ urller, ilk, onKapat }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [sayfa, setSayfa] = useState(null);
  const [yakin, setYakin] = useState(false);
  const simdiki = sayfa ?? ilk ?? 0;

  const kapat = () => { setSayfa(null); setYakin(false); onKapat(); };

  return (
    <Modal visible={ilk !== null} transparent animationType="fade" onRequestClose={kapat}>
      <View style={styles.zemin}>
        <ScrollView
          horizontal
          pagingEnabled
          // Yaklaştırılmışken yana sürüklemek fotoğrafı gezdirir, sayfayı değiştirmez.
          scrollEnabled={!yakin}
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: (ilk ?? 0) * width, y: 0 }}
          onMomentumScrollEnd={(e) => setSayfa(Math.round(e.nativeEvent.contentOffset.x / width))}
        >
          {urller.map((u) => <Sayfa key={u} url={u} genislik={width} yukseklik={height} onYakinlik={setYakin} />)}
        </ScrollView>
        {urller.length > 1 ? <Text style={[styles.sayac, { top: insets.top + 18 }]}>{simdiki + 1} / {urller.length}</Text> : null}
        <Pressable onPress={kapat} style={[styles.kapat, { top: insets.top + 8 }]} accessibilityRole="button" accessibilityLabel="Görseli kapat">
          <Text style={styles.kapatMetin}>✕</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  zemin: { flex: 1, backgroundColor: '#000' },
  sayac: { position: 'absolute', alignSelf: 'center', color: '#fff', fontSize: 14, fontWeight: '700' },
  kapat: { position: 'absolute', right: 12, width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  kapatMetin: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
