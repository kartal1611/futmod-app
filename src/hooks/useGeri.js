import { useNavigation, useRouter } from 'expo-router';

/**
 * Sekme içindeki detay ekranından geri: önce aynı sekmenin listesine döner.
 * router.back() sekme geçmişine bakıp önceki sekmeye atlıyordu; detay ekranı
 * sekmede açık kaldığı için o sekmeye tekrar dokununca yine detay açılıyordu.
 */
export function useGeri(yedekYol = '/anasayfa') {
  const navigation = useNavigation();
  const router = useRouter();
  return () => {
    const yigin = navigation.getState?.();
    if (yigin?.type === 'stack' && yigin.index > 0) navigation.goBack();
    else if (router.canGoBack()) router.back();
    else router.replace(yedekYol);
  };
}
