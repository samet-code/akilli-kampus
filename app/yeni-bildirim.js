import { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import MapView, { Marker } from 'react-native-maps';

import Buton from '../components/Buton';
import { fotografKaydet, bildirimKaydet } from '../utils/storage';
import { KATEGORILER, KATEGORI_BILGI, RENKLER } from '../utils/tema';

/** Bölüm başlığı: numaralı daire + başlık. */
function Bolum({ no, baslik, ikon }) {
  return (
    <View style={styles.bolum}>
      <View style={styles.bolumNo}>
        <Text style={styles.bolumNoYazi}>{no}</Text>
      </View>

      <Ionicons name={ikon} size={16} color={RENKLER.ana} />

      <Text style={styles.bolumBaslik}>{baslik}</Text>
    </View>
  );
}

export default function YeniBildirim() {
  const router = useRouter();

  const [baslik, setBaslik] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kategori, setKategori] = useState('Altyapı');
  const [fotograf, setFotograf] = useState(null);
  const [konum, setKonum] = useState(null);
  const [adres, setAdres] = useState('');
  const [konumYukleniyor, setKonumYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  // 1. Kamera ile fotoğraf çekme
  async function fotografCek() {
    try {
      const izin = await ImagePicker.requestCameraPermissionsAsync();

      if (!izin.granted) {
        Alert.alert(
          'İzin gerekli',
          'Kamera erişimine izin vermelisiniz.'
        );
        return;
      }

      const sonuc = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6,
      });

      if (!sonuc.canceled) {
        setFotograf(sonuc.assets[0].uri);
      }
    } catch (hata) {
      Alert.alert('Hata', 'Kamera açılamadı.');
    }
  }

  // 2. Galeriden fotoğraf seçme
  async function galeridenSec() {
    try {
      const sonuc = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6,
      });

      if (!sonuc.canceled) {
        setFotograf(sonuc.assets[0].uri);
      }
    } catch (hata) {
      Alert.alert('Hata', 'Galeri açılamadı.');
    }
  }

  // 3. Mevcut konumu alma
  async function konumAl() {
    setKonumYukleniyor(true);

    try {
      const izin =
        await Location.requestForegroundPermissionsAsync();

      if (!izin.granted) {
        Alert.alert(
          'İzin gerekli',
          'Konum erişimine izin vermelisiniz.'
        );
        return;
      }

      const servisAcik = await Location.hasServicesEnabledAsync();

      if (!servisAcik) {
        Alert.alert(
          'Konum kapalı',
          'Cihazın konum servisini açınız.'
        );
        return;
      }

      const sonuc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const koordinatlar = {
        latitude: sonuc.coords.latitude,
        longitude: sonuc.coords.longitude,
      };

      setKonum(koordinatlar);
      setAdres('');

      // Koordinatları adres bilgisine dönüştür
      try {
        const adresler =
          await Location.reverseGeocodeAsync(koordinatlar);

        if (adresler.length > 0) {
          const a = adresler[0];

          const adresMetni = [
            a.street,
            a.district,
            a.city || a.subregion,
            a.region,
            a.country,
          ]
            .filter(Boolean)
            .join(', ');

          setAdres(adresMetni);
        }
      } catch (hata) {
        // Adres bulunamasa da koordinatlar korunur.
        setAdres('Adres bilgisi alınamadı.');
      }
    } catch (hata) {
      Alert.alert('Hata', 'Konum alınamadı.');
    } finally {
      setKonumYukleniyor(false);
    }
  }

  // 4. Bildirimi kaydetme
  async function kaydet() {
    if (kaydediliyor) return;

    if (!baslik.trim() || !aciklama.trim()) {
      Alert.alert('Eksik bilgi', 'Başlık ve açıklama giriniz.');
      return;
    }

    if (!fotograf) {
      Alert.alert('Eksik bilgi', 'Fotoğraf ekleyiniz.');
      return;
    }

    if (!konum) {
      Alert.alert('Eksik bilgi', 'Konum bilgisi alınız.');
      return;
    }

    setKaydediliyor(true);

    try {
      const id = Date.now().toString();

      const kaliciFotograf = await fotografKaydet(fotograf, id);

      const yeniBildirim = {
        id: id,
        baslik: baslik.trim(),
        aciklama: aciklama.trim(),
        kategori: kategori,
        fotograf: kaliciFotograf,
        konum: konum,
        adres: adres,
        tarih: new Date().toISOString(),
        durum: 'Beklemede',
      };

      await bildirimKaydet(yeniBildirim);

      // Titreşim desteklenmese bile kayıt tamamlanır.
      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch (hata) {
        console.log('Haptics kullanılamadı.');
      }

      Alert.alert('Başarılı', 'Bildiriminiz kaydedildi.', [
        {
          text: 'Tamam',
          onPress: () => router.replace('/bildirimler'),
        },
      ]);
    } catch (hata) {
      Alert.alert('Hata', 'Bildirim kaydedilemedi.');
    } finally {
      setKaydediliyor(false);
    }
  }

  const seciliKategori = KATEGORI_BILGI[kategori];

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Fotoğraf */}
      <Bolum no="1" baslik="Sorunun fotoğrafı" ikon="image-outline" />

      {fotograf ? (
        <View style={styles.fotografKutu}>
          <Image source={{ uri: fotograf }} style={styles.fotograf} />

          <Pressable
            onPress={() => setFotograf(null)}
            style={styles.fotografKaldir}
          >
            <Ionicons name="close" size={16} color="#FFFFFF" />
          </Pressable>
        </View>
      ) : (
        <View style={styles.fotografBos}>
          <Ionicons
            name="camera-outline"
            size={34}
            color={RENKLER.yaziSilik}
          />
          <Text style={styles.fotografBosYazi}>
            Henüz fotoğraf eklenmedi
          </Text>
          <Text style={styles.fotografBosAlt}>
            Kameradan çekebilir veya galeriden seçebilirsin.
          </Text>
        </View>
      )}

      <View style={styles.satir}>
        <View style={{ flex: 1 }}>
          <Buton
            baslik="Kamera"
            ikon="camera-outline"
            onPress={fotografCek}
            disabled={kaydediliyor}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Buton
            baslik="Galeri"
            ikon="images-outline"
            varyant="cizgili"
            onPress={galeridenSec}
            disabled={kaydediliyor}
          />
        </View>
      </View>

      {/* 2. Sorun bilgileri */}
      <Bolum no="2" baslik="Sorun bilgileri" ikon="create-outline" />

      <Text style={styles.etiket}>Sorun başlığı</Text>

      <TextInput
        style={styles.input}
        placeholder="Örn: Kaldırım arızası"
        placeholderTextColor={RENKLER.yaziSilik}
        value={baslik}
        onChangeText={setBaslik}
        maxLength={80}
      />

      <Text style={styles.etiket}>Sorun kategorisi</Text>

      <View style={styles.kategoriler}>
        {KATEGORILER.map(item => {
          const bilgi = KATEGORI_BILGI[item];
          const secili = kategori === item;

          return (
            <Pressable
              key={item}
              onPress={() => setKategori(item)}
              style={[
                styles.kategori,
                secili && {
                  backgroundColor: RENKLER.ana,
                  borderColor: RENKLER.ana,
                },
              ]}
            >
              <Ionicons
                name={bilgi.ikon}
                size={14}
                color={secili ? '#FFFFFF' : bilgi.renk}
                style={{ marginRight: 6 }}
              />

              <Text
                style={[
                  styles.kategoriYazi,
                  secili && { color: '#FFFFFF' },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.etiket}>Açıklama</Text>

      <TextInput
        style={[styles.input, styles.aciklama]}
        placeholder="Sorunu ayrıntılı olarak açıklayınız."
        placeholderTextColor={RENKLER.yaziSilik}
        value={aciklama}
        onChangeText={setAciklama}
        multiline
      />

      {/* 3. Konum */}
      <Bolum no="3" baslik="Konum bilgisi" ikon="location-outline" />

      <Buton
        baslik={
          konumYukleniyor
            ? 'Konum alınıyor...'
            : konum
              ? 'Konumu Yenile'
              : 'Mevcut Konumumu Al'
        }
        ikon="locate-outline"
        varyant={konum ? 'yumusak' : 'dolu'}
        onPress={konumAl}
        disabled={konumYukleniyor || kaydediliyor}
      />

      {konumYukleniyor && (
        <ActivityIndicator size="small" color={RENKLER.ana} />
      )}

      {konum && (
        <View style={styles.konumKart}>
          <View style={styles.konumUst}>
            <Ionicons
              name="checkmark-circle"
              size={18}
              color={RENKLER.basari}
            />
            <Text style={styles.konumBaslik}>Konum alındı</Text>
          </View>

          <Text style={styles.konumSatir}>
            {adres || 'Adres bulunamadı.'}
          </Text>

          <Text style={styles.konumKoordinat}>
            {konum.latitude.toFixed(5)}, {konum.longitude.toFixed(5)}
          </Text>

          <MapView
            style={styles.miniHarita}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
            pointerEvents="none"
            initialRegion={{
              latitude: konum.latitude,
              longitude: konum.longitude,
              latitudeDelta: 0.004,
              longitudeDelta: 0.004,
            }}
          >
            <Marker coordinate={konum} />
          </MapView>
        </View>
      )}

      {/* Kaydet */}
      <View style={styles.ozetSatir}>
        <View
          style={[
            styles.ozetKategori,
            { backgroundColor: seciliKategori.zemin },
          ]}
        >
          <Ionicons
            name={seciliKategori.ikon}
            size={13}
            color={seciliKategori.renk}
          />
          <Text
            style={[
              styles.ozetKategoriYazi,
              { color: seciliKategori.renk },
            ]}
          >
            {kategori}
          </Text>
        </View>

        <Text style={styles.ozetYazi}>
          {fotograf ? '📷 ' : ''}
          {konum ? '📍 ' : ''}
          {baslik.trim() || 'Başlık bekleniyor'}
        </Text>
      </View>

      <Buton
        baslik={kaydediliyor ? 'Kaydediliyor...' : 'Bildirimi Kaydet'}
        ikon="checkmark-circle-outline"
        onPress={kaydet}
        disabled={kaydediliyor || konumYukleniyor}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 10,
  },
  bolum: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  bolumNo: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: RENKLER.anaAcik,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bolumNoYazi: {
    fontSize: 11,
    fontWeight: '800',
    color: RENKLER.ana,
  },
  bolumBaslik: {
    fontSize: 15,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  fotografKutu: {
    position: 'relative',
  },
  fotograf: {
    width: '100%',
    height: 215,
    borderRadius: 18,
  },
  fotografKaldir: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: 'rgba(17,24,39,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fotografBos: {
    height: 170,
    borderRadius: 18,
    backgroundColor: RENKLER.kart,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#C7D2FE',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    padding: 16,
  },
  fotografBosYazi: {
    fontSize: 13,
    fontWeight: '700',
    color: RENKLER.yaziIkincil,
    marginTop: 4,
  },
  fotografBosAlt: {
    fontSize: 11,
    color: RENKLER.yaziSilik,
    textAlign: 'center',
  },
  satir: {
    flexDirection: 'row',
    gap: 10,
  },
  etiket: {
    fontSize: 13,
    fontWeight: '700',
    color: RENKLER.yaziIkincil,
    marginTop: 4,
  },
  input: {
    backgroundColor: RENKLER.kart,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: RENKLER.yaziAna,
  },
  aciklama: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  kategoriler: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kategori: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: RENKLER.kart,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  kategoriYazi: {
    fontSize: 12.5,
    fontWeight: '600',
    color: RENKLER.yaziIkincil,
  },
  konumKart: {
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  konumUst: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  konumBaslik: {
    fontWeight: '800',
    color: RENKLER.yaziAna,
    fontSize: 13,
  },
  konumSatir: {
    fontSize: 12.5,
    color: RENKLER.yaziIkincil,
    lineHeight: 18,
  },
  konumKoordinat: {
    fontSize: 11,
    color: RENKLER.yaziSilik,
    fontVariant: ['tabular-nums'],
  },
  miniHarita: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginTop: 8,
  },
  ozetSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 2,
    marginTop: 8,
  },
  ozetKategori: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  ozetKategoriYazi: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  ozetYazi: {
    flex: 1,
    fontSize: 11.5,
    color: RENKLER.yaziSilik,
  },
});
