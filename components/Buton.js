import { Pressable, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { RENKLER } from '../utils/tema';

/**
 * Uygulama genelinde kullanılan buton bileşeni.
 *
 * varyant:
 *  - 'dolu'     : renkli zemin, beyaz yazı (varsayılan)
 *  - 'yumusak'  : açık zemin, renkli yazı
 *  - 'cizgili'  : beyaz zemin, renkli kenarlık
 */
export default function Buton({
  baslik,
  onPress,
  renk = RENKLER.ana,
  ikon,
  varyant = 'dolu',
  disabled = false,
  kucuk = false,
}) {
  const dolu = varyant === 'dolu';
  const yumusak = varyant === 'yumusak';

  const arkaPlan = dolu ? renk : yumusak ? RENKLER.anaAcik : RENKLER.kart;
  const yaziRengi = dolu ? '#FFFFFF' : renk;
  const kenarlikRengi = dolu ? 'transparent' : yumusak ? 'transparent' : renk;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.buton,
        kucuk && styles.kucukButon,
        {
          backgroundColor: arkaPlan,
          borderColor: kenarlikRengi,
          opacity: disabled ? 0.45 : pressed ? 0.75 : 1,
        },
      ]}
    >
      <View style={styles.icerik}>
        {ikon ? (
          <Ionicons
            name={ikon}
            size={kucuk ? 16 : 19}
            color={yaziRengi}
            style={styles.ikon}
          />
        ) : null}

        <Text
          style={[
            styles.yazi,
            kucuk && styles.kucukYazi,
            { color: yaziRengi },
          ]}
        >
          {baslik}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  kucukButon: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  icerik: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ikon: {
    marginRight: 8,
  },
  yazi: {
    fontSize: 16,
    fontWeight: '700',
  },
  kucukYazi: {
    fontSize: 13,
  },
});
