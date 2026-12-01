import { useState, useCallback, useRef, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Alert,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import MapView, { Marker } from 'react-native-maps';

import Buton from '../components/Buton';
import { bildirimleriGetir } from '../utils/storage';
import {
  RENKLER,
  KATEGORILER,
  KATEGORI_BILGI,
  kategoriBilgisiAl,
} from '../utils/tema';

export default function KampusHaritasi() {
  const router = useRouter();
  const mapRef = useRef(null);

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

  // Tüm işaretçiler ekrana sığacak şekilde haritayı ayarla
  useEffect(() => {
    if (bildirimler.length === 0) return;

    const zamanlayici = setTimeout(() => {
      mapRef.current?.fitToCoordinates(
        bildirimler.map(item => item.konum),
        {
          edgePadding: { top: 90, right: 70, bottom: 230, left: 70 },
          animated: true,
        }
      );
    }, 500);

    return () => clearTimeout(zamanlayici);
  }, [bildirimler]);

  const kullanilanKategoriler = KATEGORILER.filter(
    kategori => KATEGORI_BILGI[kategori]
  );

  if (yukleniyor) {
    return (
      <View style={styles.orta}>
        <ActivityIndicator size="large" color={RENKLER.ana} />
      </View>
    );
  }

  if (bildirimler.length === 0) {
    return (
      <View style={styles.orta}>
        <View style={styles.bosIkon}>
          <Ionicons name="map-outline" size={34} color={RENKLER.ana} />
        </View>

        <Text style={styles.bosBaslik}>Haritada kayıt yok</Text>

        <Text style={styles.bosYazi}>
          Tüm bildirimlerin konumları bu sayfada gösterilir.
          Başlamak için yeni bir bildirim oluştur.
        </Text>

        <View style={{ width: '100%', marginTop: 8 }}>
          <Buton
            baslik="Yeni Bildirim Oluştur"
            ikon="add-circle-outline"
            onPress={() => router.push('/yeni-bildirim')}
          />
        </View>
      </View>
    );
  }

  const ilk = bildirimler[0].konum;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={{
          latitude: ilk.latitude,
          longitude: ilk.longitude,
          latitudeDelta: 0.03,
          longitudeDelta: 0.03,
        }}
      >
        {bildirimler.map(item => {
          const kategori = kategoriBilgisiAl(item.kategori);

          return (
            <Marker
              key={item.id}
              coordinate={item.konum}
              title={item.baslik}
              description={`${item.kategori} • ${item.durum}`}
              pinColor={kategori.renk}
              onCalloutPress={() =>
                router.push({
                  pathname: '/bildirim/[id]',
                  params: { id: item.id },
                })
              }
            />
          );
        })}
      </MapView>

      {/* Üst bilgi kutusu */}
      <View style={styles.ustKart}>
        <View style={styles.ustSol}>
          <View style={styles.ustIkon}>
            <Ionicons
              name="location"
              size={16}
              color={RENKLER.ana}
            />
          </View>

          <View>
            <Text style={styles.ustSayi}>{bildirimler.length} bildirim</Text>
            <Text style={styles.ustAlt}>
              İşaretçiye dokunarak detayı aç
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/bildirimler')}
          style={styles.listeButon}
        >
          <Ionicons
            name="list-outline"
            size={15}
            color="#FFFFFF"
          />
        </Pressable>
      </View>

      {/* Alt gösterge kartı */}
      <View style={styles.altKart}>
        <Text style={styles.altBaslik}>Kategori renkleri</Text>

        <View style={styles.efsane}>
          {kullanilanKategoriler.map(kategori => (
            <View key={kategori} style={styles.efsaneSatir}>
              <View
                style={[
                  styles.efsaneNokta,
                  { backgroundColor: KATEGORI_BILGI[kategori].renk },
                ]}
              />

              <Text style={styles.efsaneYazi}>{kategori}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    padding: 24,
  },
  bosIkon: {
    width: 76,
    height: 76,
    borderRadius: 999,
    backgroundColor: RENKLER.anaAcik,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  bosBaslik: {
    fontSize: 16,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  bosYazi: {
    fontSize: 12.5,
    color: RENKLER.yaziIkincil,
    textAlign: 'center',
    lineHeight: 18,
    maxWidth: 280,
  },
  ustKart: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: RENKLER.kart,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  ustSol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ustIkon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: RENKLER.anaAcik,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ustSayi: {
    fontSize: 13.5,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  ustAlt: {
    fontSize: 10.5,
    color: RENKLER.yaziSilik,
    marginTop: 1,
  },
  listeButon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: RENKLER.ana,
    alignItems: 'center',
    justifyContent: 'center',
  },
  altKart: {
    position: 'absolute',
    bottom: 16,
    left: 14,
    right: 14,
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  altBaslik: {
    fontSize: 12.5,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  efsane: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: 8,
  },
  efsaneSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  efsaneNokta: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  efsaneYazi: {
    fontSize: 11,
    color: RENKLER.yaziIkincil,
    fontWeight: '600',
  },
});
