import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * Kategori ve durum etiketleri için tekrar kullanılabilir rozet bileşeni.
 */
export default function Rozet({
  etiket,
  ikon,
  renk,
  zemin,
  kucuk = false,
}) {
  return (
    <View
      style={[
        styles.rozet,
        kucuk && styles.kucuk,
        { backgroundColor: zemin, borderColor: renk + '33' },
      ]}
    >
      {ikon ? (
        <Ionicons
          name={ikon}
          size={kucuk ? 11 : 13}
          color={renk}
          style={styles.ikon}
        />
      ) : null}

      <Text
        style={[
          styles.yazi,
          kucuk && styles.kucukYazi,
          { color: renk },
        ]}
        numberOfLines={1}
      >
        {etiket}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  rozet: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  kucuk: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ikon: {
    marginRight: 4,
  },
  yazi: {
    fontSize: 12,
    fontWeight: '700',
  },
  kucukYazi: {
    fontSize: 10.5,
  },
});
