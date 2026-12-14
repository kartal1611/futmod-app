import Svg, { Path, Circle } from 'react-native-svg';

const ikon = (cizim) => function KanalIkonu({ renk, boyut = 26 }) {
  return (
    <Svg width={boyut} height={boyut} viewBox="0 0 24 24" fill="none" stroke={renk} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      {cizim(renk)}
    </Svg>
  );
};

export const EvIkonu = ikon(() => <Path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5M10 20v-5.5h4V20" />);
export const MenuIkonu = ikon(() => <Path d="M4 6.5h16M4 12h16M4 17.5h16" />);
export const TacIkonu = ikon((r) => <Path d="M3 7.5l4.6 4L12 5l4.4 6.5 4.6-4L19 18.5H5L3 7.5Z" fill={r} />);
export const AlevIkonu = ikon((r) => <Path d="M12 3c1 3.5 5.5 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2.200-4.600.3 1.500 1 2.100 1.600 2.300C10 8.500 10.500 5.500 12 3Z" fill={r} />);
export const YildizIkonu = ikon((r) => <Path d="M12 3.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L12 17.100 6.700 20l1.100-6L3.400 9.800l6-.8L12 3.500Z" fill={r} />);

export const KANAL_IKONLARI = {
  leak: ikon(() => <><Path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z" /><Circle cx="12" cy="12" r="3" /></>),
  market: ikon(() => <Path d="M3.500 17l5.500-5.500 3.500 3.500L20.500 7M15 7h5.500v5.500M4 20.500h16" />),
  taktik: ikon(() => <Path d="M4 5l4 4M8 5L4 9M15.500 15.500l4 4M19.500 15.500l-4 4M5 19c6 0 4-11 12.500-13M14 4.500l4 1.300-1.800 3.700" />),
  rehber: ikon(() => <Path d="M12 6.500C10 5 7 4.500 3.500 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500ZM12 6.500V20" />),
  'sbc-evo': ikon((r) => <Path d="M13.500 2.500L5 13.500h5.500l-1 8 9-11.500h-6l1-7.500Z" fill={r} />),
  oyuncu: ikon(() => <><Circle cx="12" cy="8" r="3.800" /><Path d="M4.500 20.500c.8-4.500 3.800-6.500 7.500-6.500s6.700 2 7.500 6.500" /></>),
  kadro: ikon(() => <><Circle cx="12" cy="8" r="3" /><Circle cx="5" cy="10" r="2" /><Circle cx="19" cy="10" r="2" /><Path d="M6.500 19c.4-3.500 2.500-5 5.500-5s5.100 1.500 5.500 5M2 17c.2-1.800 1.200-3 3-3M22 17c-.2-1.800-1.200-3-3-3" /></>),
  genel: ikon(() => <Path d="M4 5h16v11h-8.500L7 20v-4H4V5Z" />),
  yardim: ikon(() => <><Circle cx="12" cy="12" r="8.500" /><Path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.3-1 .8-1 1.700M12 16.800v.1" /></>),
  vip: TacIkonu,
};
