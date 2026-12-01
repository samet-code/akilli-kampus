import { useState, useCallback, useMemo } from 'react';

import {
  View,
  Text,
  TextInput,
  Image,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import Rozet from '../components/Rozet';
import { bildirimleriGetir } from '../utils/storage';
import {
  RENKLER,
  kategoriBilgisiAl,
  durumBilgisiAl,
  kisaTarih,
} from '../utils/tema';

const FILTRELER = [
  'Tümü',
  'Altyapı',
  'Elektrik',
  'İnternet',
  'Temizlik',
  'Donanım',
  'Diğer',
];

export default function Bildirimler() {
  const router = useRouter();

  const [bildirimler, setBildirimler] = useState([]);
  const [filtre, setFiltre] = useState('Tümü');
  const [arama, setArama] = useState('');

  useFocusEffect(
    useCallback(() => {
      let aktif = true;

      bildirimleriGetir()
        .then(veri => {
          if (aktif) setBildirimler(veri);
        })
        .catch(() => {
          if (aktif) Alert.alert('Kayıtlar okunamadı.');
        });

      return () => {
        aktif = false;
      };
    }, [])
  );

  // Kategori sayaçları (filtre çiplerinin yanında gösterilir)
  const sayilar = useMemo(() => {
    const sonuc = { Tümü: bildirimler.length };

    bildirimler.forEach(item => {
      sonuc[item.kategori] = (sonuc[item.kategori] || 0) + 1;
    });

    return sonuc;
  }, [bildirimler]);

  const filtreliListe = useMemo(() => {
    const aranan = arama.trim().toLocaleLowerCase('tr-TR');

    return bildirimler.filter(item => {
      const kategoriUygun =
        filtre === 'Tümü' || item.kategori === filtre;

      const metinUygun =
        aranan.length === 0 ||
        item.baslik.toLocaleLowerCase('tr-TR').includes(aranan) ||
        item.aciklama.toLocaleLowerCase('tr-TR').includes(aranan) ||
        (item.adres || '').toLocaleLowerCase('tr-TR').includes(aranan);

      return kategoriUygun && metinUygun;
    });
  }, [bildirimler, filtre, arama]);

  function kartOlustur({ item }) {
    const kategori = kategoriBilgisiAl(item.kategori);
    const durum = durumBilgisiAl(item.durum);

    return (
      <Pressable
        style={({ pressed }) => [
          styles.kart,
          { opacity: pressed ? 0.75 : 1 },
        ]}
        onPress={() =>
          router.push({
            pathname: '/bildirim/[id]',
            params: { id: item.id },
          })
        }
      >
        <Image
          source={{ uri: item.fotograf }}
          style={styles.fotograf}
        />

        <View style={styles.kartIcerik}>
          <View style={styles.kartUst}>
            <Text style={styles.baslik} numberOfLines={1}>
              {item.baslik}
            </Text>

            <Rozet
              etiket={item.durum}
              ikon={durum.ikon}
              renk={durum.renk}
              zemin={durum.zemin}
              kucuk
            />
          </View>

          <Text style={styles.aciklama} numberOfLines={2}>
            {item.aciklama}
          </Text>

          <View style={styles.kartAlt}>
            <Rozet
              etiket={item.kategori}
              ikon={kategori.ikon}
              renk={kategori.renk}
              zemin={kategori.zemin}
              kucuk
            />

            <View style={styles.tarihKutu}>
              <Ionicons
                name="time-outline"
                size={11}
                color={RENKLER.yaziSilik}
              />
              <Text style={styles.tarih}>
                {kisaTarih(item.tarih)}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      {/* Arama */}
      <View style={styles.aramaKutu}>
        <Ionicons
          name="search-outline"
          size={17}
          color={RENKLER.yaziSilik}
        />

        <TextInput
          style={styles.arama}
          value={arama}
          onChangeText={setArama}
          placeholder="Başlık, açıklama veya adres ara..."
          placeholderTextColor={RENKLER.yaziSilik}
        />

        {arama.length > 0 ? (
          <Pressable onPress={() => setArama('')}>
            <Ionicons
              name="close-circle"
              size={17}
              color={RENKLER.yaziSilik}
            />
          </Pressable>
        ) : null}
      </View>

      {/* Kategori filtreleri */}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtreler}
        >
          {FILTRELER.map(item => {
            const secili = filtre === item;

            return (
              <Pressable
                key={item}
                onPress={() => setFiltre(item)}
                style={[
                  styles.filtre,
                  secili && styles.seciliFiltre,
                ]}
              >
                <Text
                  style={[
                    styles.filtreYazi,
                    secili && { color: '#FFFFFF' },
                  ]}
                >
                  {item}
                </Text>

                <View
                  style={[
                    styles.filtreSayi,
                    secili && { backgroundColor: 'rgba(255,255,255,0.25)' },
                  ]}
                >
                  <Text
                    style={[
                      styles.filtreSayiYazi,
                      secili && { color: '#FFFFFF' },
                    ]}
                  >
                    {sayilar[item] || 0}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <Text style={styles.sonuc}>
        {filtreliListe.length} bildirim listeleniyor
      </Text>

      <FlatList
        data={filtreliListe}
        renderItem={kartOlustur}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={styles.bos}>
            <View style={styles.bosIkon}>
              <Ionicons
                name="file-tray-outline"
                size={30}
                color={RENKLER.ana}
              />
            </View>

            <Text style={styles.bosBaslik}>
              Gösterilecek bildirim bulunamadı
            </Text>

            <Text style={styles.bosYazi}>
              Filtreleri değiştirin veya yeni bir bildirim
              oluşturun.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  aramaKutu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: RENKLER.kart,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
    paddingHorizontal: 14,
  },
  arama: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 13.5,
    color: RENKLER.yaziAna,
  },
  filtreler: {
    gap: 8,
    paddingRight: 4,
  },
  filtre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 13,
    backgroundColor: RENKLER.kart,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  seciliFiltre: {
    backgroundColor: RENKLER.ana,
    borderColor: RENKLER.ana,
  },
  filtreYazi: {
    fontSize: 12,
    fontWeight: '700',
    color: RENKLER.yaziIkincil,
  },
  filtreSayi: {
    minWidth: 18,
    paddingHorizontal: 5,
    height: 18,
    borderRadius: 999,
    backgroundColor: RENKLER.arkaPlan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtreSayiYazi: {
    fontSize: 10,
    fontWeight: '800',
    color: RENKLER.yaziIkincil,
  },
  sonuc: {
    fontSize: 11.5,
    color: RENKLER.yaziSilik,
    fontWeight: '600',
  },
  kart: {
    flexDirection: 'row',
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  fotograf: {
    width: 104,
    alignSelf: 'stretch',
    minHeight: 118,
    backgroundColor: RENKLER.arkaPlan,
  },
  kartIcerik: {
    flex: 1,
    padding: 12,
    gap: 6,
  },
  kartUst: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  baslik: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  aciklama: {
    fontSize: 11.5,
    color: RENKLER.yaziIkincil,
    lineHeight: 16,
  },
  kartAlt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginTop: 2,
  },
  tarihKutu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  tarih: {
    fontSize: 10.5,
    color: RENKLER.yaziSilik,
  },
  bos: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 6,
  },
  bosIkon: {
    width: 62,
    height: 62,
    borderRadius: 999,
    backgroundColor: RENKLER.anaAcik,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  bosBaslik: {
    fontSize: 14,
    fontWeight: '700',
    color: RENKLER.yaziAna,
  },
  bosYazi: {
    fontSize: 12,
    color: RENKLER.yaziIkincil,
    textAlign: 'center',
    maxWidth: 240,
    lineHeight: 17,
  },
});
