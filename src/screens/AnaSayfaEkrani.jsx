import { useCallback, useRef, useState } from 'react';
import { View, Text, FlatList, Pressable, ScrollView, ActivityIndicator, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useModerationStore } from '../store/moderationStore';
import { useBildirimStore } from '../store/bildirimStore';
import { useKanalStore } from '../store/kanalStore';
import { useBaslikIslemleri } from '../hooks/useBaslikIslemleri';
import BaslikKarti from '../components/forum/BaslikKarti';
import HaberSatiri from '../components/forum/HaberSatiri';
import MansetBandi from '../components/forum/MansetBandi';
import YanMenu from '../components/nav/YanMenu';
import MarkaLogo from '../components/MarkaLogo';
import NeonParilti from '../components/NeonParilti';
import { AraIkonu, BildirimIkonu } from '../components/nav/TabIkonlari';
import { KANAL_IKONLARI, MenuIkonu, TacIkonu, AlevIkonu, YildizIkonu } from '../components/nav/KanalIkonlari';
import { api } from '../services/api';
import { useRenkler, useOrtakStil, FONT } from '../constants/theme';
import { FORUM_KATEGORILERI, kategoriAdi } from '../constants/forum';

const SAYFA_BOYUTU = 20;
const LEAK_SAYISI = 1;
const GUNCEL_SAYISI = 3;
const ONE_CIKAN_SAYISI = 6;
const KISAYOLLAR = ['leak', 'market', 'taktik', 'rehber', 'sbc-evo'];
// Kadro paylaşımları çok sık geldiği için ana sayfada hiç görünmez; Forum sekmesinde durur.
const ANA_SAYFADA_YOK = ['kadro'];
// Leakler kendi bölümünde, VIP konuları kendi kanalında görünür; akışta tekrar etmez.
const AKISTA_YOK = [...ANA_SAYFADA_YOK, 'leak', 'vip'];

export default function AnaSayfaEkrani() {
  const RENKLER = useRenkler();
  const ORTAK_STIL = useOrtakStil();
  const styles = olusturStyles(RENKLER);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const blockedIds = useModerationStore((s) => s.blockedIds);
  const okunmamis = useBildirimStore((s) => s.okunmamis);
  const gizli = useKanalStore((s) => s.gizli);
  const [akis, setAkis] = useState([]);
  const [leakler, setLeakler] = useState([]);
  const [guncel, setGuncel] = useState([]);
  const [manset, setManset] = useState([]);
  const [oneCikan, setOneCikan] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [dahaVar, setDahaVar] = useState(false);
  const [hata, setHata] = useState(null);
  const [ayarAcik, setAyarAcik] = useState(false);
  const istekNo = useRef(0);
  const islemler = useBaslikIslemleri(setAkis);

  const haric = [...new Set([...AKISTA_YOK, ...gizli])].join(',');
  const leakAcik = !gizli.includes('leak');

  const yukle = useCallback(async () => {
    const no = ++istekNo.current;
    const guncelMi = () => no === istekNo.current;
    // Yan bölümlerden biri gelmezse sayfanın kalanı yine açılır.
    api.banner().then((d) => guncelMi() && setManset(d.items || [])).catch(() => {});
    api.contentCenter().then((d) => guncelMi() && setOneCikan([...(d.totw || []).slice(0, 1), ...(d.promos || [])].slice(0, ONE_CIKAN_SAYISI))).catch(() => {});
    api.forumThreads({ sort: 'hot', limit: 10, exclude: haric }).then((d) => guncelMi() && setGuncel(d.items || [])).catch(() => {});
    if (leakAcik) api.forumThreads({ sort: 'new', limit: 3, category: 'leak' }).then((d) => guncelMi() && setLeakler(d.items || [])).catch(() => {});
    try {
      const data = await api.forumThreads({ sort: 'new', limit: SAYFA_BOYUTU, exclude: haric });
      if (!guncelMi()) return;
      setAkis(data.items || []);
      setDahaVar((data.items || []).length === SAYFA_BOYUTU);
      setHata(null);
    } catch (err) {
      if (guncelMi()) setHata(err.message || 'Ana sayfa yüklenemedi');
    } finally {
      if (guncelMi()) setYukleniyor(false);
    }
  }, [haric, leakAcik]);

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
      const yeniler = (await api.forumThreads({ sort: 'new', limit: SAYFA_BOYUTU, offset: akis.length, exclude: haric })).items || [];
      if (no !== istekNo.current) return;
      setAkis((prev) => [...prev, ...yeniler.filter((y) => !prev.some((p) => p.id === y.id))]);
      setDahaVar(yeniler.length === SAYFA_BOYUTU);
    } catch { /* sonraki kaydırmada tekrar denenir */ }
  };

  const engelsiz = (liste) => liste.filter((b) => !blockedIds.includes(b.userId));
  const kanalAc = (key) => router.navigate({ pathname: '/forum', params: { kategori: key, an: String(Date.now()) } });
  const guncelListe = engelsiz(guncel).slice(0, GUNCEL_SAYISI);
  const leakListe = leakAcik ? engelsiz(leakler).slice(0, LEAK_SAYISI) : [];
  // Sabit konular "Güncel Konular"da zaten en üstte; akış en yeni konuyla başlasın.
  const akisListe = engelsiz(akis).filter((b) => !(b.isPinned && guncelListe.some((g) => g.id === b.id)));

  const bolumBasligi = (Ikon, ad, onTumu) => (
    <View style={styles.bolumSatir}>
      <Ikon renk={RENKLER.vurgu} boyut={23} />
      <Text style={styles.bolumAd}>{ad}</Text>
      {onTumu ? (
        <Pressable onPress={onTumu} hitSlop={12} accessibilityRole="button" accessibilityLabel={`${ad}: tümünü gör`}>
          <Text style={styles.tumu}>Tümünü Gör ›</Text>
        </Pressable>
      ) : null}
    </View>
  );

  const ust = (
    <View style={{ gap: 14 }}>
      <MansetBandi slaytlar={manset} />

      <View style={styles.kisayollar}>
        {KISAYOLLAR.filter((k) => !gizli.includes(k)).map((key) => {
          const Ikon = KANAL_IKONLARI[key];
          return (
            <Pressable key={key} onPress={() => kanalAc(key)} style={styles.kisayol} accessibilityRole="button" accessibilityLabel={kategoriAdi(key)}>
              <Ikon renk={RENKLER.vurgu} boyut={27} />
              <Text style={styles.kisayolAd} numberOfLines={1}>{FORUM_KATEGORILERI.find((k) => k.key === key).kisa || kategoriAdi(key)}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable onPress={() => kanalAc('vip')} accessibilityRole="button" accessibilityLabel="VIP kanalı">
        <LinearGradient colors={[RENKLER.bg2, `${RENKLER.vurgu}55`]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.vip}>
          <TacIkonu renk={RENKLER.vurgu} boyut={38} />
          <View style={{ flex: 1 }}>
            <Text style={styles.vipAd}>VIP Kanalı</Text>
            <Text style={styles.vipAlt}>VIP üyelere özel analiz ve içerikler</Text>
          </View>
          <Text style={styles.ok}>›</Text>
        </LinearGradient>
      </Pressable>

      {leakListe.length > 0 ? (
        <View style={{ gap: 9 }}>
          {bolumBasligi(KANAL_IKONLARI.leak, 'Leakler', () => kanalAc('leak'))}
          {leakListe.map((b) => <HaberSatiri key={b.id} baslik={b} />)}
        </View>
      ) : null}

      {guncelListe.length > 0 ? (
        <View style={{ gap: 9 }}>
          {bolumBasligi(AlevIkonu, 'Güncel Konular', () => kanalAc(''))}
          <View style={styles.liste}>
            {guncelListe.map((b, i) => {
              const Ikon = KANAL_IKONLARI[b.category] || KANAL_IKONLARI.genel;
              return (
                <Pressable key={b.id} onPress={() => router.push(`/forum/${b.id}`, { withAnchor: true })} style={[styles.listeSatir, i > 0 && styles.ayrac]} accessibilityRole="button">
                  {b.isPinned ? <Text style={styles.igne}>📌</Text> : <Ikon renk={RENKLER.metinIkincil} boyut={20} />}
                  <Text style={styles.listeMetin} numberOfLines={1}>{b.title}</Text>
                  <Text style={styles.listeSayi}>💬 {b.commentCount}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {oneCikan.length > 0 ? (
        <View style={{ gap: 9 }}>
          {bolumBasligi(YildizIkonu, 'Öne Çıkan İçerikler', () => router.navigate('/content'))}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16 }} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
            {oneCikan.map((g) => (
              <Pressable key={g.key} onPress={() => router.push(`/content/${g.key}`, { withAnchor: true })} accessibilityRole="button" accessibilityLabel={g.title}>
                <LinearGradient colors={[`${RENKLER.vurgu}66`, RENKLER.bg2]} start={{ x: 1, y: 0 }} end={{ x: 0.2, y: 1 }} style={styles.icerik}>
                  <Text style={styles.icerikPuan}>{g.topRating}</Text>
                  <View>
                    <Text style={styles.icerikAd} numberOfLines={2}>{g.title}</Text>
                    <Text style={styles.icerikAlt}>{g.count} kart</Text>
                  </View>
                </LinearGradient>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={[styles.bolumSatir, { marginBottom: 2 }]}>
        <KANAL_IKONLARI.genel renk={RENKLER.vurgu} boyut={23} />
        <Text style={styles.bolumAd}>Topluluk Akışı</Text>
        <Pressable onPress={() => router.push('/forum/yeni', { withAnchor: true })} style={styles.yeni} accessibilityRole="button">
          <Text style={styles.yeniMetin}>+ Yeni Konu Aç</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={ORTAK_STIL.ekran}>
      <NeonParilti />
      <View style={[styles.ustBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => setAyarAcik(true)} style={styles.ikonButon} accessibilityRole="button" accessibilityLabel="Menü">
          <MenuIkonu renk={RENKLER.metin} boyut={27} />
        </Pressable>
        <View style={{ flex: 1 }}><MarkaLogo /></View>
        <Pressable onPress={() => router.push('/forum/ara', { withAnchor: true })} style={styles.ikonButon} accessibilityRole="button" accessibilityLabel="Ara">
          <AraIkonu renk={RENKLER.metin} boyut={25} />
        </Pressable>
        <Pressable onPress={() => router.navigate('/bildirimler')} style={styles.ikonButon} accessibilityRole="button" accessibilityLabel="Bildirimler">
          <BildirimIkonu renk={RENKLER.metin} boyut={25} />
          {okunmamis > 0 ? <View style={styles.nokta} /> : null}
        </Pressable>
      </View>
      {yukleniyor ? <ActivityIndicator style={{ marginTop: 40 }} color={RENKLER.vurgu} /> : (
        <FlatList
          data={akisListe}
          keyExtractor={(b) => String(b.id)}
          contentContainerStyle={{ padding: 16, paddingTop: 6, gap: 10, paddingBottom: 32 }}
          refreshControl={<RefreshControl refreshing={yenileniyor} onRefresh={yenile} tintColor={RENKLER.vurgu} />}
          onEndReached={dahaYukle}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={ust}
          ListEmptyComponent={<Text style={styles.bos}>{hata || 'Henüz konu yok. İlk konuyu sen aç!'}</Text>}
          renderItem={({ item }) => <BaslikKarti baslik={item} islemler={islemler} />}
        />
      )}
      <YanMenu acik={ayarAcik} onKapat={() => setAyarAcik(false)} />
    </View>
  );
}

function olusturStyles(RENKLER) {
  return StyleSheet.create({
    ustBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 8 },
    ikonButon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    nokta: { position: 'absolute', top: 8, right: 8, width: 9, height: 9, borderRadius: 5, backgroundColor: RENKLER.vurgu },
    kisayollar: { flexDirection: 'row', gap: 8 },
    kisayol: { flex: 1, height: 74, borderRadius: 12, borderWidth: 1, borderColor: RENKLER.ayrici, backgroundColor: RENKLER.bg2, alignItems: 'center', justifyContent: 'center', gap: 5 },
    kisayolAd: { fontFamily: FONT.etiketItalik, fontSize: 15.5, color: RENKLER.metin },
    vip: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 14, borderWidth: 1, borderColor: RENKLER.vurgu, paddingHorizontal: 16, paddingVertical: 12 },
    vipAd: { fontFamily: FONT.baslik, fontSize: 21, color: RENKLER.metin },
    vipAlt: { fontSize: 13, color: RENKLER.metinIkincil, marginTop: 1 },
    ok: { fontSize: 30, lineHeight: 32, color: RENKLER.metin },
    bolumSatir: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 4 },
    bolumAd: { flex: 1, fontFamily: FONT.etiket, fontSize: 22, color: RENKLER.metin },
    tumu: { fontSize: 13, fontWeight: '600', color: RENKLER.metinIkincil },
    liste: { borderRadius: 14, borderWidth: 1, borderColor: RENKLER.ayrici, backgroundColor: RENKLER.bg2, paddingHorizontal: 14 },
    listeSatir: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
    ayrac: { borderTopWidth: 1, borderTopColor: RENKLER.ayrici },
    igne: { fontSize: 16, width: 20, textAlign: 'center' },
    listeMetin: { flex: 1, fontSize: 14.5, fontWeight: '600', color: RENKLER.metin },
    listeSayi: { fontSize: 13, fontWeight: '700', color: RENKLER.metinIkincil },
    icerik: { width: 150, height: 112, borderRadius: 14, borderWidth: 1, borderColor: RENKLER.ayrici, padding: 12, justifyContent: 'space-between', overflow: 'hidden' },
    icerikPuan: { fontFamily: FONT.dev, fontSize: 30, lineHeight: 32, color: RENKLER.vurgu, textAlign: 'right' },
    icerikAd: { fontFamily: FONT.baslik, fontSize: 18, lineHeight: 19, color: RENKLER.metin },
    icerikAlt: { fontSize: 12, color: RENKLER.metinIkincil, marginTop: 2 },
    yeni: { backgroundColor: RENKLER.vurgu, borderRadius: 10, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
    yeniMetin: { fontFamily: FONT.etiket, fontSize: 16, color: RENKLER.vurguUstu },
    bos: { color: RENKLER.metinIkincil, textAlign: 'center', marginTop: 30 },
  });
}
