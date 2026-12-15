import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, Pressable, ScrollView, ActivityIndicator, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useModerationStore } from '../store/moderationStore';
import { useBildirimStore } from '../store/bildirimStore';
import { useKanalStore } from '../store/kanalStore';
import { useAuthStore } from '../store/authStore';
import { useBaslikIslemleri } from '../hooks/useBaslikIslemleri';
import KanalAyarlari from '../components/forum/KanalAyarlari';
import BaslikKarti from '../components/forum/BaslikKarti';
import MarkaLogo from '../components/MarkaLogo';
import NeonParilti from '../components/NeonParilti';
import { AraIkonu, BildirimIkonu } from '../components/nav/TabIkonlari';
import { api } from '../services/api';
import { useRenkler, useOrtakStil } from '../constants/theme';
import { FORUM_KATEGORILERI, vipGorebilir } from '../constants/forum';

const SAYFA_BOYUTU = 30;
const TAKIP = 'takip';
const SIRALAMALAR = [
  { key: 'new', label: 'Yeni' },
  { key: 'hot', label: 'Sıcak' },
  { key: 'top', label: 'En İyi' },
];

export default function ForumEkrani() {
  const RENKLER = useRenkler();
  const ORTAK_STIL = useOrtakStil();
  const styles = olusturStyles(RENKLER);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const blockedIds = useModerationStore((s) => s.blockedIds);
  const okunmamis = useBildirimStore((s) => s.okunmamis);
  const params = useLocalSearchParams();
  const user = useAuthStore((s) => s.user);
  const gizli = useKanalStore((s) => s.gizli);
  const [ayarAcik, setAyarAcik] = useState(false);
  const [kategori, setKategori] = useState(params.kategori || null);
  const [siralama, setSiralama] = useState('new');
  const [basliklar, setBasliklar] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [hata, setHata] = useState(null);
  const [dahaVar, setDahaVar] = useState(false);
  // Hızlı filtre değişiminde geç gelen eski yanıt yeni listenin üstüne yazmasın.
  const istekNo = useRef(0);
  const sekmelerRef = useRef(null);
  const sekmeX = useRef({});
  const islemler = useBaslikIslemleri(setBasliklar);

  const parametreler = useCallback((offset) => ({
    sort: siralama,
    limit: SAYFA_BOYUTU,
    offset,
    ...(kategori === TAKIP ? { followed: 1 } : kategori ? { category: kategori } : gizli.length ? { exclude: gizli.join(',') } : {}),
  }), [kategori, siralama, gizli]);
  const vipKapali = kategori === 'vip' && !vipGorebilir(user);

  const yukle = useCallback(async () => {
    const no = ++istekNo.current;
    try {
      const data = await api.forumThreads(parametreler(0));
      if (no !== istekNo.current) return;
      setBasliklar(data.items || []);
      setDahaVar((data.items || []).length === SAYFA_BOYUTU);
      setHata(null);
    } catch (err) {
      if (no === istekNo.current) setHata(err.message || 'Başlıklar yüklenemedi');
    } finally {
      if (no === istekNo.current) setYukleniyor(false);
    }
  }, [parametreler]);

  // Yeni başlık açıp, oylayıp veya yorum yazıp dönünce liste güncel görünsün.
  useFocusEffect(useCallback(() => { yukle(); }, [yukle]));

  const yenile = async () => {
    setYenileniyor(true);
    await yukle();
    setYenileniyor(false);
  };

  const dahaYukle = async () => {
    if (!dahaVar) return;
    const no = istekNo.current;
    try {
      const data = await api.forumThreads(parametreler(basliklar.length));
      if (no !== istekNo.current) return;
      const yeniler = data.items || [];
      setBasliklar((prev) => [...prev, ...yeniler.filter((y) => !prev.some((p) => p.id === y.id))]);
      setDahaVar(yeniler.length === SAYFA_BOYUTU);
    } catch { /* sonraki kaydırmada tekrar denenir */ }
  };

  const secenekDegistir = (ayarla) => {
    setYukleniyor(true);
    setBasliklar([]);
    ayarla();
  };

  // Ana sayfadaki bir kısayol bu ekranı `?kategori=` ile açar; `an` aynı kanala ikinci dokunuşu da ayırt eder.
  useEffect(() => {
    if (params.an) secenekDegistir(() => setKategori(params.kategori || null));
  }, [params.an]);

  // Seçili sekme ekran dışında kalmasın.
  useEffect(() => {
    const z = setTimeout(() => sekmelerRef.current?.scrollTo({ x: Math.max(0, (sekmeX.current[kategori ?? ''] ?? 0) - 80), animated: true }), 100);
    return () => clearTimeout(z);
  }, [kategori]);

  // Açık duran kanal gizlenirse Tümü'ne dönülür.
  useEffect(() => {
    if (kategori && gizli.includes(kategori)) secenekDegistir(() => setKategori(null));
  }, [gizli]);

  const kategoriler = [{ key: null, label: 'Tümü', emoji: '📋' }, { key: TAKIP, label: 'Takip', emoji: '⭐' }, ...FORUM_KATEGORILERI.filter((k) => !gizli.includes(k.key))];
  const gorunenler = basliklar.filter((b) => !blockedIds.includes(b.userId));
  return (
    <View style={ORTAK_STIL.ekran}>
      <NeonParilti />
      <View style={[styles.ustBar, { paddingTop: insets.top + 10 }]}>
        <View style={styles.logoSatiri}>
          <MarkaLogo />
          <View style={styles.ikonlar}>
            <Pressable onPress={() => router.push('/forum/ara', { withAnchor: true })} style={styles.ikonButon} accessibilityRole="button" accessibilityLabel="Ara">
              <AraIkonu renk={RENKLER.metin} boyut={25} />
            </Pressable>
            <Pressable onPress={() => router.push('/bildirimler')} style={styles.ikonButon} accessibilityRole="button" accessibilityLabel="Bildirimler">
              <BildirimIkonu renk={RENKLER.metin} boyut={25} />
              {okunmamis > 0 ? <View style={styles.nokta} /> : null}
            </Pressable>
          </View>
        </View>
        <View style={styles.siralamaSatiri}>
          <Pressable onPress={() => setAyarAcik(true)} style={styles.kanalButon} accessibilityRole="button">
            <Text style={styles.siralamaMetin}>⚙ Kanallar</Text>
          </Pressable>
          <View style={styles.siralamaKutu}>
            {SIRALAMALAR.map((s) => (
              <Pressable
                key={s.key}
                onPress={() => { if (s.key !== siralama) secenekDegistir(() => setSiralama(s.key)); }}
                style={[styles.siralamaButon, siralama === s.key && { backgroundColor: RENKLER.vurgu }]}
              >
                <Text style={[styles.siralamaMetin, siralama === s.key && { color: RENKLER.vurguUstu }]}>{s.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <ScrollView ref={sekmelerRef} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={styles.kategoriSatiri}>
          {kategoriler.map((k) => (
            <Pressable
              key={k.label}
              onLayout={(e) => { sekmeX.current[k.key ?? ''] = e.nativeEvent.layout.x; }}
              onPress={() => { if (k.key !== kategori) secenekDegistir(() => setKategori(k.key)); }}
              style={[styles.kategoriButon, kategori === k.key && { borderColor: RENKLER.vurgu }]}
            >
              <Text style={[styles.kategoriMetin, kategori === k.key && { color: RENKLER.vurgu }]}>{k.emoji} {k.label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {yukleniyor ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={RENKLER.vurgu} />
      ) : (
        <FlatList
          data={gorunenler}
          keyExtractor={(b) => String(b.id)}
          contentContainerStyle={{ padding: 16, paddingTop: 12, gap: 10, paddingBottom: 96 }}
          refreshControl={<RefreshControl refreshing={yenileniyor} onRefresh={yenile} tintColor={RENKLER.vurgu} />}
          onEndReached={dahaYukle}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={<Text style={styles.bos}>{hata || (vipKapali ? '👑 Bu kanal VIP üyelere özel.' : kategori === TAKIP ? 'Takip ettiğin başlıklar ve kişilerin başlıkları burada görünür.' : 'Henüz başlık yok. İlk başlığı sen aç!')}</Text>}
          renderItem={({ item }) => <BaslikKarti baslik={item} islemler={islemler} />}
        />
      )}

      <KanalAyarlari acik={ayarAcik} onKapat={() => setAyarAcik(false)} />
      {vipKapali ? null : <Pressable
        onPress={() => router.push(kategori && kategori !== TAKIP ? `/forum/yeni?kategori=${kategori}` : '/forum/yeni')}
        style={[styles.yeniButon, { backgroundColor: RENKLER.vurgu }]}
        accessibilityRole="button"
        accessibilityLabel="Başlık aç"
      >
        <Text style={[styles.yeniButonMetin, { color: RENKLER.vurguUstu }]}>+</Text>
      </Pressable>}
    </View>
  );
}

function olusturStyles(RENKLER) {
  return StyleSheet.create({
    ustBar: { paddingBottom: 10 },
    logoSatiri: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14 },
    ikonlar: { flexDirection: 'row' },
    ikonButon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    nokta: { position: 'absolute', top: 8, right: 8, width: 9, height: 9, borderRadius: 5, backgroundColor: RENKLER.vurgu },
    kanalButon: { minHeight: 40, paddingHorizontal: 13, justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: RENKLER.ayrici, backgroundColor: RENKLER.bg2 },
    siralamaSatiri: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 4 },
    siralamaKutu: { flexDirection: 'row', backgroundColor: RENKLER.bg2, borderRadius: 10, borderWidth: 1, borderColor: RENKLER.ayrici, padding: 3 },
    siralamaButon: { paddingHorizontal: 15, paddingVertical: 7, borderRadius: 8 },
    siralamaMetin: { fontSize: 13, fontWeight: '700', color: RENKLER.metinIkincil },
    kategoriSatiri: { flexDirection: 'row', gap: 8, marginTop: 10, paddingHorizontal: 16 },
    kategoriButon: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 3, borderWidth: 1, borderColor: RENKLER.ayrici, backgroundColor: RENKLER.bg2, transform: [{ skewX: '-8deg' }] },
    kategoriMetin: { fontSize: 12.5, fontWeight: '700', color: RENKLER.metin },
    bos: { color: RENKLER.metinIkincil, textAlign: 'center', marginTop: 40 },
    yeniButon: { position: 'absolute', right: 18, bottom: 18, width: 58, height: 54, borderRadius: 4, alignItems: 'center', justifyContent: 'center', transform: [{ skewX: '-10deg' }] },
    yeniButonMetin: { fontWeight: '500', fontSize: 34, lineHeight: 38 },
  });
}
