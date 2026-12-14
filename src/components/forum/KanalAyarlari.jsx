import SecimModali from '../SecimModali';
import { useKanalStore } from '../../store/kanalStore';
import { FORUM_KATEGORILERI } from '../../constants/forum';

const ACILIP_KAPANAN = FORUM_KATEGORILERI.filter((k) => k.key !== 'vip');

/** Üye hangi kanalları göreceğini tikler. */
export default function KanalAyarlari({ acik, onKapat }) {
  const gizli = useKanalStore((s) => s.gizli);
  const degistir = useKanalStore((s) => s.degistir);
  return (
    <SecimModali
      acik={acik}
      baslik="Kanallarım"
      aciklama="Tikini kaldırdığın kanal sekmelerde, Tümü akışında ve ana sayfada görünmez. Kadro kanalı ana sayfada zaten gösterilmez."
      secenekler={ACILIP_KAPANAN}
      secili={ACILIP_KAPANAN.map((k) => k.key).filter((k) => !gizli.includes(k))}
      onSec={degistir}
      onKapat={onKapat}
      kapatMetni="Tamam"
    />
  );
}
