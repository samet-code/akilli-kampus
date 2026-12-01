import { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
  Share,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import MapView, { Marker } from 'react-native-maps';
import * as Haptics from 'expo-haptics';

import Buton from '../../components/Buton';
import Rozet from '../../components/Rozet';
import {
  bildirimGetir,
  bildirimSil,
  bildirimGuncelle,
} from '../../utils/storage';
import {
  RENKLER,
  DURUMLAR,
  durumBilgisiAl,
  kategoriBilgisiAl,
  tarihBicimle,
  haritaBaglantisi,
} from '../../utils/tema';

export default function BildirimDetay() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [bildirim, setBildirim] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [durumKaydediliyor, setDurumKaydediliyor] = useState(false);

  const veriGetir = useCallback(async () => {
    try {
      const sonuc = await bildirimGetir(id);
      setBildirim(sonuc);
    } catch (hata) {
      Alert.alert('Bildirim okunamadı.');
    } finally {
      setYukleniyor(false);
    }
  }, [id]);

  useEffect(() => {
    veriGetir();
  }, [veriGetir]);

  // Harici harita uygulamasını aç
  async function haritadaAc() {
    try {
      await Linking.openURL(haritaBaglantisi(bildirim.konum));
    } catch (hata) {
      Alert.alert('Hata', 'Harita açılamadı.');
    }
  }

  // Bildirimi metin olarak paylaş
  async function paylas() {
    try {
      await Share.share({
        title: bildirim.baslik,
        message:
          `Akıllı Kampüs bildirimi\n\n` +
          `${bildirim.baslik}\n` +
          `Kategori: ${bildirim.kategori}\n` +
          `${bildirim.aciklama}\n\n` +
          `Tarih: ${tarihBicimle(bildirim.tarih)}\n` +
          `Durum: ${bildirim.durum}\n` +
          `Konum: ${haritaBaglantisi(bildirim.konum)}`,
      });
    } catch (hata) {
      Alert.alert('Hata', 'Bildirim paylaşılamadı.');
    }
  }

  // Durum değiştirme (Beklemede / İşlemde / Çözüldü)
  async function durumDegistir(yeniDurum) {
    if (durumKaydediliyor || bildirim.durum === yeniDurum) return;

    setDurumKaydediliyor(true);

    try {
      const guncellenen = await bildirimGuncelle(id, {
        durum: yeniDurum,
      });

      if (guncellenen) setBildirim(guncellenen);

      try {
        await Haptics.selectionAsync();
      } catch (hata) {
        console.log('Haptics kullanılamadı.');
      }
    } catch (hata) {
      Alert.alert('Hata', 'Durum güncellenemedi.');
    } finally {
      setDurumKaydediliyor(false);
    }
  }

  // Silme işlemi
  function sil() {
    Alert.alert(
      'Bildirimi Sil',
      'Bu bildirimi silmek istediğinize emin misiniz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await bildirimSil(id);
              router.back();
            } catch (hata) {
              Alert.alert('Hata', 'Bildirim silinemedi.');
            }
          },
        },
      ]
    );
  }

  if (yukleniyor) {
    return (
      <View style={styles.orta}>
        <ActivityIndicator size="large" color={RENKLER.ana} />
      </View>
    );
  }

  if (!bildirim) {
    return (
      <View style={styles.orta}>
        <Ionicons
          name="alert-circle-outline"
          size={34}
          color={RENKLER.yaziSilik}
        />
        <Text style={styles.bulunamadi}>Bildirim bulunamadı.</Text>

        <Buton
          baslik="Geri Dön"
          ikon="arrow-back"
          varyant="cizgili"
          onPress={() => router.back()}
        />
      </View>
    );
  }

  const kategori = kategoriBilgisiAl(bildirim.kategori);
  const durum = durumBilgisiAl(bildirim.durum);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Fotoğraf ve üzerindeki etiketler */}
      <View style={styles.fotografKutu}>
        <Image
          source={{ uri: bildirim.fotograf }}
          style={styles.fotograf}
        />

        <View style={styles.fotografEtiketler}>
          <Rozet
            etiket={bildirim.kategori}
            ikon={kategori.ikon}
            renk={kategori.renk}
            zemin={kategori.zemin}
          />
        </View>
      </View>

      {/* Başlık ve açıklama */}
      <View style={styles.kart}>
        <View style={styles.baslikSatiri}>
          <Text style={styles.baslik}>{bildirim.baslik}</Text>

          <Rozet
            etiket={bildirim.durum}
            ikon={durum.ikon}
            renk={durum.renk}
            zemin={durum.zemin}
          />
        </View>

        <Text style={styles.aciklama}>{bildirim.aciklama}</Text>

        <View style={styles.ayrac} />

        <View style={styles.bilgiSatiri}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={RENKLER.yaziSilik}
          />
          <Text style={styles.bilgiYazi}>
            {tarihBicimle(bildirim.tarih)}
          </Text>
        </View>

        {bildirim.guncellemeTarihi ? (
          <View style={styles.bilgiSatiri}>
            <Ionicons
              name="refresh-outline"
              size={14}
              color={RENKLER.yaziSilik}
            />
            <Text style={styles.bilgiYazi}>
              Son güncelleme: {tarihBicimle(bildirim.guncellemeTarihi)}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Durum güncelleme */}
      <View style={styles.kart}>
        <Text style={styles.altBaslik}>Bildirim durumu</Text>

        <Text style={styles.kucukAciklama}>
          Sorunun son durumunu seçerek kaydı güncelleyebilirsin.
        </Text>

        <View style={styles.durumlar}>
          {DURUMLAR.map(item => {
            const bilgi = durumBilgisiAl(item);
            const secili = bildirim.durum === item;

            return (
              <Pressable
                key={item}
                disabled={durumKaydediliyor}
                onPress={() => durumDegistir(item)}
                style={[
                  styles.durumButon,
                  secili && {
                    backgroundColor: bilgi.zemin,
                    borderColor: bilgi.renk,
                  },
                ]}
              >
                <Ionicons
                  name={bilgi.ikon}
                  size={15}
                  color={secili ? bilgi.renk : RENKLER.yaziSilik}
                />

                <Text
                  style={[
                    styles.durumYazi,
                    secili && { color: bilgi.renk },
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Konum bilgisi */}
      <View style={styles.kart}>
        <Text style={styles.altBaslik}>📍 Konum bilgisi</Text>

        <Text style={styles.adres}>
          {bildirim.adres || 'Adres bulunamadı.'}
        </Text>

        <View style={styles.koordinatKutu}>
          <View style={styles.koordinat}>
            <Text style={styles.koordinatEtiket}>Enlem</Text>
            <Text style={styles.koordinatDeger}>
              {bildirim.konum.latitude.toFixed(6)}
            </Text>
          </View>

          <View style={styles.koordinatAyrac} />

          <View style={styles.koordinat}>
            <Text style={styles.koordinatEtiket}>Boylam</Text>
            <Text style={styles.koordinatDeger}>
              {bildirim.konum.longitude.toFixed(6)}
            </Text>
          </View>
        </View>

        <MapView
          style={styles.harita}
          initialRegion={{
            latitude: bildirim.konum.latitude,
            longitude: bildirim.konum.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }}
        >
          <Marker
            coordinate={bildirim.konum}
            title={bildirim.baslik}
            description={bildirim.kategori}
          />
        </MapView>
      </View>

      {/* İşlemler */}
      <Buton
        baslik="Haritada Aç"
        ikon="navigate-outline"
        onPress={haritadaAc}
      />

      <Buton
        baslik="Bildirimi Paylaş"
        ikon="share-social-outline"
        varyant="yumusak"
        onPress={paylas}
      />

      <Buton
        baslik="Bildirimi Sil"
        ikon="trash-outline"
        renk={RENKLER.tehlike}
        varyant="cizgili"
        onPress={sil}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 12,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    padding: 30,
  },
  bulunamadi: {
    fontSize: 14,
    color: RENKLER.yaziIkincil,
  },
  fotografKutu: {
    position: 'relative',
  },
  fotograf: {
    width: '100%',
    height: 235,
    borderRadius: 18,
    backgroundColor: RENKLER.kenarlik,
  },
  fotografEtiketler: {
    position: 'absolute',
    left: 12,
    bottom: 12,
  },
  kart: {
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  baslikSatiri: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  baslik: {
    flex: 1,
    fontSize: 21,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  aciklama: {
    fontSize: 14,
    lineHeight: 21,
    color: RENKLER.yaziIkincil,
  },
  ayrac: {
    height: 1,
    backgroundColor: RENKLER.kenarlik,
    marginVertical: 2,
  },
  bilgiSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bilgiYazi: {
    fontSize: 12,
    color: RENKLER.yaziIkincil,
  },
  altBaslik: {
    fontSize: 15,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  kucukAciklama: {
    fontSize: 11.5,
    color: RENKLER.yaziSilik,
    lineHeight: 16,
    marginTop: -4,
  },
  durumlar: {
    flexDirection: 'row',
    gap: 8,
  },
  durumButon: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: RENKLER.kenarlik,
    backgroundColor: RENKLER.kart,
  },
  durumYazi: {
    fontSize: 11.5,
    fontWeight: '700',
    color: RENKLER.yaziIkincil,
  },
  adres: {
    fontSize: 13,
    color: RENKLER.yaziIkincil,
    lineHeight: 19,
  },
  koordinatKutu: {
    flexDirection: 'row',
    backgroundColor: RENKLER.arkaPlan,
    borderRadius: 12,
    paddingVertical: 10,
  },
  koordinat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  koordinatAyrac: {
    width: 1,
    backgroundColor: RENKLER.kenarlik,
  },
  koordinatEtiket: {
    fontSize: 10,
    color: RENKLER.yaziSilik,
    fontWeight: '600',
  },
  koordinatDeger: {
    fontSize: 13,
    fontWeight: '700',
    color: RENKLER.yaziAna,
    fontVariant: ['tabular-nums'],
  },
  harita: {
    width: '100%',
    height: 210,
    borderRadius: 12,
    marginTop: 2,
  },
});
