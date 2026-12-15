import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRenkler } from '../../constants/theme';
import { avatarBul } from '../../constants/avatarlar';

/** Üyenin seçtiği hazır avatar; seçmediyse isminin baş harfi. Yetkililerde vurgu halkası. */
export default function Avatar({ ad, avatar, boyut = 36, yetkili = false }) {
  const RENKLER = useRenkler();
  const secili = avatarBul(avatar);
  const kutu = {
    width: boyut, height: boyut, borderRadius: boyut / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
    borderWidth: 1.5, borderColor: yetkili ? RENKLER.vurgu : RENKLER.ayrici,
  };
  if (secili) {
    return (
      <LinearGradient colors={secili.renkler} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={kutu}>
        <Text style={{ fontSize: boyut * 0.52 }}>{secili.emoji}</Text>
      </LinearGradient>
    );
  }
  return (
    <View style={[kutu, { backgroundColor: RENKLER.bg3 }]}>
      <Text style={{ fontSize: boyut * 0.42, fontWeight: '900', color: yetkili ? RENKLER.vurgu : RENKLER.metin }}>
        {String(ad || '?').charAt(0).toLocaleUpperCase('tr')}
      </Text>
    </View>
  );
}
