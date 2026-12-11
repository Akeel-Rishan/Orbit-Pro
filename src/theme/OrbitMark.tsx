import { StyleSheet, View } from 'react-native';
import { useTheme } from './useTheme';

export function OrbitMark({ color }: { color?: string } = {}) {
  const { colors } = useTheme();
  const ink = color ?? colors.accent;
  return (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.mark}
    >
      <View style={[styles.core, { backgroundColor: ink }]} />
      <View style={[styles.orbit, { borderColor: ink }]} />
      <View style={[styles.satellite, { backgroundColor: ink }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: { width: 12, height: 12, borderRadius: 6 },
  orbit: {
    position: 'absolute',
    width: 30,
    height: 15,
    borderRadius: 16,
    borderWidth: 1.3,
    transform: [{ rotate: '-34deg' }],
  },
  satellite: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    top: 6,
    end: 4,
  },
});
