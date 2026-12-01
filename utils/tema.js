/**
 * Uygulama genelinde kullanılan renk paleti, kategori ve durum tanımları.
 * Bu sürümde arayüz mor/indigo ağırlıklı bir tema ile tasarlanmıştır.
 */

export const RENKLER = {
  ana: '#4338CA',
  anaKoyu: '#312E81',
  anaAcik: '#EEF2FF',
  vurgu: '#F59E0B',
  vurguAcik: '#FEF3C7',
  arkaPlan: '#F4F5FB',
  kart: '#FFFFFF',
  kenarlik: '#E2E8F0',
  yaziAna: '#111827',
  yaziIkincil: '#4B5563',
  yaziSilik: '#9CA3AF',
  tehlike: '#DC2626',
  tehlikeAcik: '#FEE2E2',
  uyari: '#B45309',
  uyariAcik: '#FEF3C7',
  bilgi: '#1D4ED8',
  bilgiAcik: '#DBEAFE',
  basari: '#047857',
  basariAcik: '#D1FAE5',
};

export const KATEGORILER = [
  'Altyapı',
  'Elektrik',
  'İnternet',
  'Temizlik',
  'Donanım',
  'Diğer',
];

export const KATEGORI_BILGI = {
  Altyapı: { ikon: 'construct-outline', renk: '#0F766E', zemin: '#CCFBF1' },
  Elektrik: { ikon: 'flash-outline', renk: '#B45309', zemin: '#FEF3C7' },
  İnternet: { ikon: 'wifi-outline', renk: '#1D4ED8', zemin: '#DBEAFE' },
  Temizlik: { ikon: 'sparkles-outline', renk: '#047857', zemin: '#D1FAE5' },
  Donanım: { ikon: 'hardware-chip-outline', renk: '#7C3AED', zemin: '#EDE9FE' },
  Diğer: {
    ikon: 'ellipsis-horizontal-circle-outline',
    renk: '#475569',
    zemin: '#E2E8F0',
  },
};

export const DURUMLAR = ['Beklemede', 'İşlemde', 'Çözüldü'];

export const DURUM_BILGI = {
  Beklemede: { ikon: 'time-outline', renk: '#B45309', zemin: '#FEF3C7' },
  İşlemde: { ikon: 'build-outline', renk: '#1D4ED8', zemin: '#DBEAFE' },
  Çözüldü: { ikon: 'checkmark-circle-outline', renk: '#047857', zemin: '#D1FAE5' },
};

export function kategoriBilgisiAl(kategori) {
  return KATEGORI_BILGI[kategori] || KATEGORI_BILGI.Diğer;
}

export function durumBilgisiAl(durum) {
  return DURUM_BILGI[durum] || DURUM_BILGI.Beklemede;
}

/** Tarihi "1 Aralık 2026, 14:30" biçiminde döndürür. */
export function tarihBicimle(tarih) {
  try {
    return new Date(tarih).toLocaleString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (hata) {
    return '';
  }
}

/** Liste kartlarında kullanılan kısa tarih: "01 Ara". */
export function kisaTarih(tarih) {
  try {
    return new Date(tarih).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'short',
    });
  } catch (hata) {
    return '';
  }
}

/** Koordinatları paylaşılabilir Google Maps bağlantısına çevirir. */
export function haritaBaglantisi(konum) {
  if (!konum) return '';
  return (
    'https://www.google.com/maps/search/?api=1' +
    `&query=${konum.latitude},${konum.longitude}`
  );
}
