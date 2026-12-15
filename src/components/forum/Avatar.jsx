import { View, Text } from 'react-native';
import Svg from 'react-native-svg';
import { useRenkler } from '../../constants/theme';
import { avatarBul } from '../../constants/avatarlar';

const ALTIN = '#E8B931';

/** Üyenin seçtiği hazır avatar (altın çizgi simge); seçmediyse isminin baş harfi. Yetkililerde vurgu halkası. */
export default function Avatar({ ad, avatar, boyut = 36, yetkili = false, soluk = false }) {
  const RENKLER = useRenkler();
  const secili = avatarBul(avatar);
  const kutu = {
    width: boyut, height: boyut, borderRadius: boyut / 2, alignItems: 'center', justifyContent: 'center',
    backgroundColor: secili ? '#121418' : RENKLER.bg3, borderWidth: 1.5,
    borderColor: yetkili || secili ? ALTIN : RENKLER.ayrici, opacity: soluk ? 0.35 : 1,
  };
  if (secili) {
    const ic = boyut * 0.6;
    return (
      <View style={kutu}>
        <Svg width={ic} height={ic} viewBox="0 0 24 24" fill="none" stroke={ALTIN} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          {secili.ciz(ALTIN)}
        </Svg>
      </View>
    );
  }
  return (
    <View style={kutu}>
      <Text style={{ fontSize: boyut * 0.42, fontWeight: '900', color: yetkili ? RENKLER.vurgu : RENKLER.metin }}>
        {String(ad || '?').charAt(0).toLocaleUpperCase('tr')}
      </Text>
    </View>
  );
}
