import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { contentWidth, radius, spacing, typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export function KeyboardViewport({ children }: { children: ReactNode }) {
  return Platform.OS === 'android' ? (
    <AndroidKeyboardFrame>{children}</AndroidKeyboardFrame>
  ) : (
    children
  );
}

function AndroidKeyboardFrame({ children }: { children: ReactNode }) {
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [top, setTop] = useState(0);
  return (
    <View
      ref={frame}
      collapsable={false}
      style={styles.page}
      onLayout={() => frame.current?.measureInWindow((_x, y) => setTop(y))}
    >
      <KeyboardAvoidingView
        style={styles.page}
        behavior="padding"
        keyboardVerticalOffset={top}
      >
        {children}
      </KeyboardAvoidingView>
    </View>
  );
}

export function RouteFrame({
  children,
  fullScreen = false,
  insideTabs = false,
  formScrollRef,
  scrollProps,
}: {
  children: ReactNode;
  fullScreen?: boolean;
  insideTabs?: boolean;
  formScrollRef?: ComponentProps<typeof ScrollView>['ref'];
  scrollProps?: Pick<
    ComponentProps<typeof ScrollView>,
    'ref' | 'onScroll' | 'onContentSizeChange' | 'scrollEventThrottle'
  >;
}) {
  const { colors } = useTheme();
  const frame = (
    <SafeAreaView
      edges={
        fullScreen
          ? ['top', 'bottom', 'left', 'right']
          : insideTabs
          ? ['left', 'right']
          : ['bottom', 'left', 'right']
      }
      style={[styles.page, { backgroundColor: colors.background }]}
    >
      <ScrollView
        ref={formScrollRef}
        {...scrollProps}
        automaticallyAdjustKeyboardInsets={
          Platform.OS === 'ios' && Boolean(formScrollRef)
        }
        contentContainerStyle={[
          styles.body,
          fullScreen && !formScrollRef && styles.centered,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
  return formScrollRef ? <KeyboardViewport>{frame}</KeyboardViewport> : frame;
}

export function RouteTitle({
  children,
  requestFocus = false,
}: {
  children: string;
  requestFocus?: boolean;
}) {
  const { colors } = useTheme();
  const heading = useRef<ComponentRef<typeof Text>>(null);
  const focused = useRef(false);

  function focusOnEntry() {
    if (!requestFocus || focused.current) return;
    focused.current = true;
    AccessibilityInfo.isScreenReaderEnabled().then(enabled => {
      if (enabled && heading.current)
        AccessibilityInfo.sendAccessibilityEvent(heading.current, 'focus');
    });
  }

  return (
    <Text
      ref={heading}
      onLayout={requestFocus ? focusOnEntry : undefined}
      accessible
      accessibilityRole="header"
      style={[styles.title, { color: colors.primaryText }]}
    >
      {children}
    </Text>
  );
}

export function RouteText({ children }: { children: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.text, { color: colors.secondaryText }]}>
      {children}
    </Text>
  );
}

export function RouteNotice({ message }: { message: string }) {
  const { colors } = useTheme();
  const previous = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (previous.current !== message) {
      previous.current = message;
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [message]);
  return (
    <View
      style={[
        styles.notice,
        { backgroundColor: colors.surface, borderStartColor: colors.accent },
      ]}
    >
      <RouteText>{message}</RouteText>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  body: {
    flexGrow: 1,
    width: '100%',
    maxWidth: contentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  centered: { justifyContent: 'center' },
  title: typography.screenTitle,
  text: typography.body,
  notice: { padding: spacing.ms, borderStartWidth: 2, borderRadius: radius.sm },
});
