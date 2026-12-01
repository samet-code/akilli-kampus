import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

const ANAHTAR = 'kampus_bildirimleri';

/**
 * Tüm bildirimleri getirir.
 * AsyncStorage yalnızca metin sakladığı için JSON.parse kullanılır.
 */
export async function bildirimleriGetir() {
  const veri = await AsyncStorage.getItem(ANAHTAR);
  return veri ? JSON.parse(veri) : [];
}

/** Yeni bildirimi listenin başına ekler. */
export async function bildirimKaydet(bildirim) {
  const mevcutBildirimler = await bildirimleriGetir();

  const yeniListe = [bildirim, ...mevcutBildirimler];

  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(yeniListe));
}

/** ID değerine göre tek bir bildirim getirir. */
export async function bildirimGetir(id) {
  const liste = await bildirimleriGetir();
  return liste.find(item => item.id === id);
}

/**
 * Var olan bildirimin belirtilen alanlarını günceller.
 * Durum değiştirme ve düzenleme özelliklerinde kullanılır.
 */
export async function bildirimGuncelle(id, degisiklikler) {
  const liste = await bildirimleriGetir();

  let guncellenen = null;

  const yeniListe = liste.map(item => {
    if (item.id !== id) return item;

    guncellenen = {
      ...item,
      ...degisiklikler,
      guncellemeTarihi: new Date().toISOString(),
    };

    return guncellenen;
  });

  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(yeniListe));

  return guncellenen;
}

/** Bildirimi ve ona ait fotoğraf dosyasını siler. */
export async function bildirimSil(id) {
  const liste = await bildirimleriGetir();

  const silinecek = liste.find(item => item.id === id);
  const yeniListe = liste.filter(item => item.id !== id);

  await AsyncStorage.setItem(ANAHTAR, JSON.stringify(yeniListe));

  if (silinecek?.fotograf) {
    try {
      await FileSystem.deleteAsync(silinecek.fotograf, {
        idempotent: true,
      });
    } catch (hata) {
      console.log('Fotoğraf silinemedi:', hata);
    }
  }
}

/**
 * Kameradan/galeriden gelen geçici URI'deki fotoğrafı
 * uygulamanın kalıcı belge klasörüne kopyalar.
 */
export async function fotografKaydet(uri, id) {
  const klasor = FileSystem.documentDirectory + 'bildirimler/';

  await FileSystem.makeDirectoryAsync(klasor, {
    intermediates: true,
  });

  const uzanti =
    uri.split('?')[0].match(/\.[a-zA-Z0-9]+$/)?.[0] || '.jpg';

  const yeniYol = klasor + id + uzanti;

  await FileSystem.copyAsync({
    from: uri,
    to: yeniYol,
  });

  return yeniYol;
}
