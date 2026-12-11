import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing, typography } from '../theme/tokens';
import { AppButton, FilterChip } from '../theme/ui/Actions';
import { ErrorState, LoadingState } from '../theme/ui/StatusViews';
import { useAppearanceSettings, useTheme } from '../theme/useTheme';
import { RouteFrame, RouteTitle } from './RouteFrame';

const choices = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
] as const;

function ProfileAppearance() {
  const settings = useAppearanceSettings();
  const { colors } = useTheme();
  if (!settings) return null;

  const { preference, operation, choose, retry } = settings;
  const error =
    operation.kind === 'writeError' || operation.kind === 'readError';

  return (
    <View style={[styles.section, { borderBottomColor: colors.divider }]}>
      <Text
        accessibilityRole="header"
        style={[typography.heading, { color: colors.primaryText }]}
      >
        Appearance
      </Text>
      <View style={styles.choices}>
        {choices.map(({ value, label }) => (
          <FilterChip
            key={value}
            label={label}
            selected={preference === value}
            disabled={operation.kind === 'loading'}
            onPress={() => choose(value)}
          />
        ))}
      </View>
      {operation.kind === 'loading' && (
        <LoadingState message="Loading theme preference" announce={false} />
      )}
      {operation.kind === 'saving' && (
        <LoadingState message="Saving theme preference" />
      )}
      {error && (
        <ErrorState
          title={
            operation.kind === 'readError'
              ? 'Couldn’t load your theme'
              : 'Couldn’t retain this theme'
          }
          description={
            operation.kind === 'readError'
              ? 'Orbit Pro is following the system appearance.'
              : 'Your last confirmed choice is still active.'
          }
          retry={{ label: 'Retry theme', onPress: retry }}
        />
      )}
    </View>
  );
}

export function ProfileRoute({
  name,
  signOut,
}: {
  name: string;
  signOut: () => Promise<void>;
}) {
  const { colors } = useTheme();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => Array.from(word)[0])
    .join('')
    .toUpperCase();
  return (
    <RouteFrame insideTabs>
      <View
        style={[
          styles.identity,
          { borderColor: colors.divider, backgroundColor: colors.surface },
        ]}
      >
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[styles.avatar, { backgroundColor: colors.accent }]}
        >
          <Text style={[typography.heading, { color: colors.onAccent }]}>
            {initials}
          </Text>
        </View>
        <View style={styles.identityCopy}>
          <Text style={[typography.label, { color: colors.secondaryText }]}>
            Signed in as
          </Text>
          <RouteTitle>{name}</RouteTitle>
        </View>
      </View>
      <ProfileAppearance />
      <AppButton
        label="Sign out"
        busyLabel="Signing out…"
        tone="secondary"
        icon="log-out"
        onPress={signOut}
      />
    </RouteFrame>
  );
}

const styles = StyleSheet.create({
  identity: {
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  avatar: {
    minWidth: 48,
    minHeight: 48,
    alignSelf: 'flex-start',
    borderRadius: radius.round,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  identityCopy: { gap: spacing.xs },
  section: {
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
