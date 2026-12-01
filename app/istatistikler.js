import { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Buton from '../components/Buton';
import { bildirimleriGetir } from '../utils/storage';
import {
  RENKLER,
  KATEGORILER,
  KATEGORI_BILGI,
  DURUMLAR,
  durumBilgisiAl,
} from '../utils/tema';

export default function Istatistikler() {
  const router = useRouter();

  const [bildirimler, setBildirimler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;

      bildirimleriGetir()
        .then(veri => {
          if (aktif) setBildirimler(veri);
        })
        .catch(() => {
          if (aktif) Alert.alert('Kayıtlar okunamadı.');
        })
        .finally(() => {
          if (aktif) setYukleniyor(false);
        });

      return () => {
        aktif = false;
      };
    }, [])
  );

  if (yukleniyor) {
    return (
      <View style={styles.orta}>
        <ActivityIndicator size="large" color={RENKLER.ana} />
      </View>
    );
  }

  const toplam = bildirimler.length;

  const kategoriSayilari = KATEGORILER.map(kategori => ({
    kategori,
    sayi: bildirimler.filter(item => item.kategori === kategori).length,
    ...KATEGORI_BILGI[kategori],
  }));

  const enBuyukKategori = Math.max(
    1,
    ...kategoriSayilari.map(item => item.sayi)
  );

  const durumSayilari = DURUMLAR.map(durum => ({
    durum,
    sayi: bildirimler.filter(item => item.durum === durum).length,
    ...durumBilgisiAl(durum),
  }));

  const enCokKategori = [...kategoriSayilari].sort(
    (a, b) => b.sayi - a.sayi
  )[0];

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Özet */}
      <View style={styles.ozet}>
        <View>
          <Text style={styles.ozetEtiket}>TOPLAM BİLDİRİM</Text>
          <Text style={styles.ozetSayi}>{toplam}</Text>
        </View>

        <View style={styles.ozetSag}>
          <Ionicons
            name="stats-chart-outline"
            size={30}
            color="#C7D2FE"
          />
        </View>
      </View>

      {toplam === 0 ? (
        <View style={styles.bos}>
          <Ionicons
            name="bar-chart-outline"
            size={30}
            color={RENKLER.ana}
          />
          <Text style={styles.bosBaslik}>Henüz veri yok</Text>
          <Text style={styles.bosYazi}>
            Bildirim oluşturdukça kategori ve durum dağılımı
            burada görünecek.
          </Text>

          <View style={{ width: '100%', marginTop: 8 }}>
            <Buton
              baslik="Yeni Bildirim Oluştur"
              ikon="add-circle-outline"
              onPress={() => router.push('/yeni-bildirim')}
            />
          </View>
        </View>
      ) : (
        <>
          {/* Kategori dağılımı */}
          <View style={styles.kart}>
            <Text style={styles.kartBaslik}>
              Bildirimlerin kategorilere göre dağılımı
            </Text>

            {kategoriSayilari.map(item => {
              const oran =
                toplam === 0 ? 0 : (item.sayi / toplam) * 100;

              return (
                <View key={item.kategori} style={styles.satir}>
                  <View style={styles.satirUst}>
                    <View style={styles.satirSol}>
                      <View
                        style={[
                          styles.satirIkon,
                          { backgroundColor: item.zemin },
                        ]}
                      >
                        <Ionicons
                          name={item.ikon}
                          size={12}
                          color={item.renk}
                        />
                      </View>

                      <Text style={styles.satirEtiket}>
                        {item.kategori}
                      </Text>
                    </View>

                    <Text style={styles.satirSayi}>{item.sayi}</Text>
                  </View>

                  <View style={styles.cubukZemin}>
                    <View
                      style={[
                        styles.cubuk,
                        {
                          width: `${(item.sayi / enBuyukKategori) * 100}%`,
                          backgroundColor: item.renk,
                        },
                      ]}
                    />
                  </View>

                  <Text style={styles.oranYazi}>
                    %{oran.toFixed(0)}
                  </Text>
                </View>
              );
            })}
          </View>

          {/* Durum dağılımı */}
          <View style={styles.kart}>
            <Text style={styles.kartBaslik}>Bildirim durumları</Text>

            <View style={styles.durumSatiri}>
              {durumSayilari.map(item => (
                <View
                  key={item.durum}
                  style={[
                    styles.durumKutu,
                    {
                      backgroundColor: item.zemin,
                      borderColor: item.renk + '44',
                    },
                  ]}
                >
                  <Ionicons
                    name={item.ikon}
                    size={17}
                    color={item.renk}
                  />

                  <Text style={[styles.durumSayi, { color: item.renk }]}>
                    {item.sayi}
                  </Text>

                  <Text style={styles.durumYazi}>{item.durum}</Text>
                </View>
              ))}
            </View>

            <View style={styles.yanYanaCubuk}>
              {durumSayilari.map(item => (
                <View
                  key={item.durum}
                  style={[
                    styles.payCubuk,
                    {
                      flex: item.sayi === 0 ? 0 : item.sayi,
                      backgroundColor: item.renk,
                    },
                  ]}
                />
              ))}
            </View>

            <Text style={styles.kucukNot}>
              Çözülme oranı:{' '}
              {(
                ((durumSayilari[2].sayi || 0) / toplam) *
                100
              ).toFixed(0)}
              %
            </Text>
          </View>

          {/* Öne çıkan bilgi */}
          <View style={styles.vurguKart}>
            <Ionicons
              name="trophy-outline"
              size={20}
              color={RENKLER.vurgu}
            />

            <Text style={styles.vurguYazi}>
              En çok bildirilen kategori:{' '}
              <Text style={styles.vurguKalin}>
                {enCokKategori.kategori}
              </Text>{' '}
              ({enCokKategori.sayi} bildirim)
            </Text>
          </View>
        </>
      )}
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
  },
  ozet: {
    backgroundColor: RENKLER.ana,
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ozetEtiket: {
    color: '#C7D2FE',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  ozetSayi: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    marginTop: 2,
  },
  ozetSag: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kart: {
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  kartBaslik: {
    fontSize: 13.5,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  satir: {
    gap: 4,
  },
  satirUst: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  satirSol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  satirIkon: {
    width: 22,
    height: 22,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  satirEtiket: {
    fontSize: 12,
    fontWeight: '600',
    color: RENKLER.yaziIkincil,
  },
  satirSayi: {
    fontSize: 12,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  cubukZemin: {
    height: 8,
    borderRadius: 999,
    backgroundColor: RENKLER.arkaPlan,
    overflow: 'hidden',
  },
  cubuk: {
    height: 8,
    borderRadius: 999,
  },
  oranYazi: {
    fontSize: 9.5,
    color: RENKLER.yaziSilik,
    textAlign: 'right',
  },
  durumSatiri: {
    flexDirection: 'row',
    gap: 8,
  },
  durumKutu: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
    gap: 3,
  },
  durumSayi: {
    fontSize: 19,
    fontWeight: '800',
  },
  durumYazi: {
    fontSize: 10,
    fontWeight: '700',
    color: RENKLER.yaziIkincil,
  },
  yanYanaCubuk: {
    flexDirection: 'row',
    height: 10,
    borderRadius: 999,
    overflow: 'hidden',
    gap: 2,
    backgroundColor: RENKLER.arkaPlan,
  },
  payCubuk: {
    height: 10,
  },
  kucukNot: {
    fontSize: 10.5,
    color: RENKLER.yaziSilik,
    textAlign: 'right',
  },
  vurguKart: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: RENKLER.vurguAcik,
    borderRadius: 14,
    padding: 14,
  },
  vurguYazi: {
    flex: 1,
    fontSize: 11.5,
    color: '#92400E',
    lineHeight: 17,
  },
  vurguKalin: {
    fontWeight: '800',
  },
  bos: {
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  bosBaslik: {
    fontSize: 14,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  bosYazi: {
    fontSize: 12,
    color: RENKLER.yaziIkincil,
    textAlign: 'center',
    lineHeight: 17,
    maxWidth: 260,
  },
});
