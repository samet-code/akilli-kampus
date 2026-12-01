# Akıllı Kampüs — Fotoğraflı ve Konum Tabanlı Sorun Bildirim Uygulaması

Mobil Programlama dersi laboratuvar föyü kapsamında geliştirilmiş React Native (Expo) uygulaması.
Kampüste karşılaşılan sorunlar fotoğraflanır, konum bilgisiyle birlikte cihazda kalıcı olarak saklanır
ve harita üzerinde görüntülenir.

> Bu sürüm, föydeki temel uygulamanın yeniden tasarlanmış arayüzü (mor/indigo tema, kart tabanlı
> düzen, ikonlu butonlar) ve ek özellikleriyle hazırlanmış **v2** klasörüdür.

## Kullanılan teknolojiler

| Teknoloji | Kullanım amacı |
| --- | --- |
| React Native | Mobil uygulama geliştirme |
| Expo (SDK 58) | Geliştirme ve test ortamı |
| Expo Router | Dosya tabanlı sayfa geçişleri |
| expo-image-picker | Kamera ve galeri erişimi |
| expo-location | GPS ve adres (reverse geocoding) |
| expo-file-system (legacy) | Fotoğraf dosyalarını kalıcı saklama |
| react-native-maps | Harita ve konum işaretçileri |
| AsyncStorage | Kalıcı veri saklama |
| expo-haptics | Dokunsal geri bildirim |
| Linking / Share | Harici harita ve paylaşım |
| @expo/vector-icons | Arayüz ikonları |

## Proje yapısı

```
akilli-kampus-v2/
├── app/
│   ├── _layout.js            # Navigator ve ekran başlıkları
│   ├── index.js              # Ana sayfa (özet, hızlı işlemler, son bildirimler)
│   ├── yeni-bildirim.js      # Fotoğraf + konum + form
│   ├── bildirimler.js        # Arama, filtreleme ve liste
│   ├── bildirim/[id].js      # Detay, durum güncelleme, paylaşma, silme
│   ├── kampus-haritasi.js    # Tüm bildirimler tek haritada
│   └── istatistikler.js      # Kategori/durum grafikleri
├── components/
│   ├── Buton.js              # Dolu / yumuşak / çizgili varyantlı buton
│   └── Rozet.js              # Kategori ve durum etiketleri
├── utils/
│   ├── storage.js            # AsyncStorage + dosya işlemleri
│   └── tema.js               # Renk paleti, kategori, durum tanımları
└── assets/                   # İkon ve splash görselleri
```

## Özellikler

**Temel (föy kapsamı)**

- Kamera ile fotoğraf çekme, galeriden fotoğraf seçme ve izin yönetimi
- GPS ile konum alma, koordinatları adrese çevirme (reverse geocoding)
- Fotoğrafı uygulamanın kalıcı klasörüne kopyalayıp yolunu AsyncStorage'da saklama
- Ana sayfada toplam / bekleyen / çözülen bildirim sayıları
- Listeleme, kategori filtresi ve metin araması
- Detay sayfasında harita işaretçisi ve harici harita uygulamasında açma
- Kayıt sonrası titreşim (haptics) geri bildirimi
- Onaylı silme (kayıt + fotoğraf dosyası birlikte silinir)

**Ek özellikler (föyün "en az iki görev" şartı)**

1. **Durum güncelleme:** Detay sayfasından Beklemede / İşlemde / Çözüldü seçimi,
   AsyncStorage güncellemesi ve ana sayfa istatistiklerine yansıması.
2. **Kampüs haritası:** Tüm bildirimlerin tek haritada, kategoriye göre renklendirilmiş
   işaretçilerle gösterilmesi (`app/kampus-haritasi.js`).
3. **Paylaşma:** Bildirimin başlık, kategori, açıklama, tarih ve Google Maps bağlantısıyla
   birlikte React Native `Share` API'si üzerinden paylaşılması.
4. **İstatistik sayfası:** Kategori ve durum dağılımlarını çubuk grafiklerle gösteren sayfa.

## Çalıştırma

```bash
npm install          # bağımlılıkları kur
npx expo start --go --clear
```

Telefona **Expo Go** uygulamasını kurup terminaldeki QR kodu okutun.
Bilgisayar ve telefon aynı ağda olmalıdır. Ağ cihazlar arası bağlantıyı engelliyorsa:

```bash
npx expo start --go --tunnel
```

Sürüm uyumsuzluğu görülürse:

```bash
npx expo-doctor
npx expo install --fix
```

## Test notları

- Kamera, galeri ve konum izinleri reddedildiğinde uygulama kapanmaz; uyarı gösterir.
- Fotoğraf seçimi iptal edilirse hata oluşmaz.
- Başlık, açıklama, fotoğraf veya konum eksikse kayıt yapılmaz.
- Uygulama kapatılıp açıldığında kayıtlar ve fotoğraflar korunur.
- Harita işaretçisine basıldığında başlık ve kategori görünür; çağrı balonuna
  dokununca bildirim detayı açılır.

## Notlar

- `react-native-maps` Expo Go içinde ek bir API anahtarı gerektirmeden çalışır.
  Bağımsız (standalone) Android derlemelerinde Google Maps anahtarı gerekebilir.
- Gerçek kişisel fotoğraf ve konum bilgilerini herkese açık depolarda paylaşmayınız.
- Uygulama, gerçek bir kurumsal arıza takip sistemi değil; yerel kayıt tabanlı bir eğitim
  prototipidir.
