import { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';

import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { bildirimleriGetir } from '../utils/storage';
import {
  RENKLER,
  durumBilgisiAl,
  kategoriBilgisiAl,
} from '../utils/tema';

const KISAYOLLAR = [
  {
    baslik: 'Yeni Bildirim',
    aciklama: 'Fotoğraf çek, konum ekle',
    ikon: 'camera-outline',
    renk: '#4338CA',
    zemin: '#EEF2FF',
    yol: '/yeni-bildirim',
  },
  {
    baslik: 'Bildirimlerim',
    aciklama: 'Kayıtları listele ve ara',
    ikon: 'list-outline',
    renk: '#0F766E',
    zemin: '#CCFBF1',
    yol: '/bildirimler',
  },
  {
    baslik: 'Kampüs Haritası',
    aciklama: 'Tüm sorunları haritada gör',
    ikon: 'map-outline',
    renk: '#B45309',
    zemin: '#FEF3C7',
    yol: '/kampus-haritasi',
  },
  {
    baslik: 'İstatistikler',
    aciklama: 'Kategori ve durum dağılımı',
    ikon: 'stats-chart-outline',
    renk: '#7C3AED',
    zemin: '#EDE9FE',
    yol: '/istatistikler',
  },
];

export default function AnaSayfa() {
  const router = useRouter();

  const [bildirimler, setBildirimler] = useState([]);

  // Sayfa her odaklandığında kayıtlar yeniden okunur.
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

  const bekleyenSayisi = bildirimler.filter(
    item => item.durum === 'Beklemede'
  ).length;

  const cozulenSayisi = bildirimler.filter(
    item => item.durum === 'Çözüldü'
  ).length;

  const sonBildirimler = bildirimler.slice(0, 3);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Üst karşılama kartı */}
      <View style={styles.kahraman}>
        <View style={styles.kahramanDekor1} />
        <View style={styles.kahramanDekor2} />

        <View style={styles.kahramanUst}>
          <View style={styles.etiketKutu}>
            <Ionicons
              name="school-outline"
              size={13}
              color="#E0E7FF"
            />
            <Text style={styles.etiketYazi}>
              KAMPÜS SORUN BİLDİRİMİ
            </Text>
          </View>

          <Ionicons
            name="navigate-circle-outline"
            size={34}
            color="#C7D2FE"
          />
        </View>

        <Text style={styles.baslik}>Akıllı Kampüs</Text>

        <Text style={styles.altBaslik}>
          Kampüste gördüğün sorunu fotoğrafla, konumla
          bildir; biz de takip edelim.
        </Text>
      </View>

      {/* Özet kartları */}
      <View style={styles.istatistikSatiri}>
        <View style={[styles.istatistik, styles.istatistikMor]}>
          <View style={[styles.istatistikIkon, { backgroundColor: '#C7D2FE' }]}>
            <Ionicons name="albums-outline" size={16} color="#3730A3" />
          </View>
          <Text style={styles.istatistikSayi}>{bildirimler.length}</Text>
          <Text style={styles.istatistikYazi}>Toplam</Text>
        </View>

        <View style={[styles.istatistik, styles.istatistikSari]}>
          <View style={[styles.istatistikIkon, { backgroundColor: '#FDE68A' }]}>
            <Ionicons name="time-outline" size={16} color="#92400E" />
          </View>
          <Text style={styles.istatistikSayi}>{bekleyenSayisi}</Text>
          <Text style={styles.istatistikYazi}>Bekleyen</Text>
        </View>

        <View style={[styles.istatistik, styles.istatistikYesil]}>
          <View style={[styles.istatistikIkon, { backgroundColor: '#A7F3D0' }]}>
            <Ionicons
              name="checkmark-done-outline"
              size={16}
              color="#065F46"
            />
          </View>
          <Text style={styles.istatistikSayi}>{cozulenSayisi}</Text>
          <Text style={styles.istatistikYazi}>Çözülen</Text>
        </View>
      </View>

      {/* Hızlı işlem kutuları */}
      <Text style={styles.bolumBaslik}>Hızlı İşlemler</Text>

      <View style={styles.kutuAlani}>
        {KISAYOLLAR.map(k => (
          <Pressable
            key={k.baslik}
            onPress={() => router.push(k.yol)}
            style={({ pressed }) => [
              styles.kutu,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View style={[styles.kutuIkon, { backgroundColor: k.zemin }]}>
              <Ionicons name={k.ikon} size={22} color={k.renk} />
            </View>

            <Text style={styles.kutuBaslik}>{k.baslik}</Text>
            <Text style={styles.kutuAciklama} numberOfLines={2}>
              {k.aciklama}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Son bildirimler */}
      <View style={styles.sonBaslikSatiri}>
        <Text style={styles.bolumBaslik}>Son Bildirimler</Text>

        {bildirimler.length > 0 ? (
          <Pressable onPress={() => router.push('/bildirimler')}>
            <Text style={styles.tumunuGor}>Tümünü gör</Text>
          </Pressable>
        ) : null}
      </View>

      {sonBildirimler.length === 0 ? (
        <View style={styles.bosKart}>
          <Ionicons
            name="document-text-outline"
            size={26}
            color={RENKLER.yaziSilik}
          />
          <Text style={styles.bosYazi}>
            Henüz bildirim yok. İlk bildirimi sen oluştur!
          </Text>
        </View>
      ) : (
        sonBildirimler.map(item => {
          const kategori = kategoriBilgisiAl(item.kategori);
          const durum = durumBilgisiAl(item.durum);

          return (
            <Pressable
              key={item.id}
              onPress={() =>
                router.push({
                  pathname: '/bildirim/[id]',
                  params: { id: item.id },
                })
              }
              style={({ pressed }) => [
                styles.sonSatir,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <View
                style={[
                  styles.sonIkon,
                  { backgroundColor: kategori.zemin },
                ]}
              >
                <Ionicons
                  name={kategori.ikon}
                  size={18}
                  color={kategori.renk}
                />
              </View>

              <View style={styles.sonIcerik}>
                <Text style={styles.sonBaslik} numberOfLines={1}>
                  {item.baslik}
                </Text>
                <Text style={styles.sonDurum}>
                  {item.kategori} • {item.durum}
                </Text>
              </View>

              <View
                style={[
                  styles.sonNokta,
                  { backgroundColor: durum.renk },
                ]}
              />

              <Ionicons
                name="chevron-forward"
                size={18}
                color={RENKLER.yaziSilik}
              />
            </Pressable>
          );
        })
      )}

      <View style={styles.ipucu}>
        <Ionicons
          name="bulb-outline"
          size={16}
          color={RENKLER.uyari}
        />
        <Text style={styles.ipucuYazi}>
          İpucu: Konum ve fotoğraf olmadan bildirim
          kaydedilemez.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  kahraman: {
    backgroundColor: RENKLER.ana,
    borderRadius: 22,
    padding: 20,
    overflow: 'hidden',
  },
  kahramanDekor1: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: '#6366F1',
    top: -70,
    right: -50,
    opacity: 0.7,
  },
  kahramanDekor2: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 999,
    backgroundColor: '#312E81',
    bottom: -45,
    left: 30,
    opacity: 0.6,
  },
  kahramanUst: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etiketKutu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  etiketYazi: {
    color: '#E0E7FF',
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  baslik: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 14,
  },
  altBaslik: {
    color: '#DDD6FE',
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
  istatistikSatiri: {
    flexDirection: 'row',
    gap: 10,
  },
  istatistik: {
    flex: 1,
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  istatistikMor: {
    borderBottomWidth: 3,
    borderBottomColor: '#6366F1',
  },
  istatistikSari: {
    borderBottomWidth: 3,
    borderBottomColor: RENKLER.vurgu,
  },
  istatistikYesil: {
    borderBottomWidth: 3,
    borderBottomColor: '#10B981',
  },
  istatistikIkon: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  istatistikSayi: {
    fontSize: 24,
    fontWeight: '800',
    color: RENKLER.yaziAna,
  },
  istatistikYazi: {
    fontSize: 11,
    color: RENKLER.yaziIkincil,
    fontWeight: '600',
  },
  bolumBaslik: {
    fontSize: 16,
    fontWeight: '800',
    color: RENKLER.yaziAna,
    marginTop: 2,
  },
  kutuAlani: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  kutu: {
    width: '48.5%',
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  kutuIkon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  kutuBaslik: {
    fontSize: 13.5,
    fontWeight: '700',
    color: RENKLER.yaziAna,
  },
  kutuAciklama: {
    fontSize: 11,
    color: RENKLER.yaziIkincil,
    marginTop: 2,
    lineHeight: 15,
  },
  sonBaslikSatiri: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tumunuGor: {
    fontSize: 12.5,
    fontWeight: '700',
    color: RENKLER.ana,
  },
  sonSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: RENKLER.kart,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: RENKLER.kenarlik,
  },
  sonIkon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sonIcerik: {
    flex: 1,
  },
  sonBaslik: {
    fontSize: 13.5,
    fontWeight: '700',
    color: RENKLER.yaziAna,
  },
  sonDurum: {
    fontSize: 11,
    color: RENKLER.yaziIkincil,
    marginTop: 2,
  },
  sonNokta: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  bosKart: {
    backgroundColor: RENKLER.kart,
    borderRadius: 16,
    padding: 22,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: RENKLER.kenarlik,
  },
  bosYazi: {
    fontSize: 12.5,
    color: RENKLER.yaziIkincil,
    textAlign: 'center',
  },
  ipucu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: RENKLER.vurguAcik,
    borderRadius: 12,
    padding: 12,
    marginTop: 4,
  },
  ipucuYazi: {
    flex: 1,
    fontSize: 11.5,
    color: '#92400E',
    lineHeight: 16,
  },
});
