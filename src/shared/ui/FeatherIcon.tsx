import { Feather } from '@react-native-vector-icons/feather/static';
import type { ComponentProps } from 'react';
import { iconSize, type ColorRole } from '../../theme/tokens';
import { useTheme } from '../../theme/useTheme';

type FeatherIconProps = {
  name: ComponentProps<typeof Feather>['name'];
  size?: keyof typeof iconSize;
  color?: ColorRole;
};

// An icon-only action gets its accessible name on the enclosing Pressable.
export function FeatherIcon({
  name,
  size = 'md',
  color = 'primaryText',
}: FeatherIconProps) {
  const { colors } = useTheme();

  return (
    <Feather
      name={name}
      color={colors[color]}
      size={iconSize[size]}
      allowFontScaling={false}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
