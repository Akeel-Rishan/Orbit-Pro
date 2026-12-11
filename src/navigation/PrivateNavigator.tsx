import {
  createBottomTabNavigator,
  type BottomTabBarButtonProps,
  type BottomTabNavigationOptions,
  type BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { useIsFocused } from '@react-navigation/native';
import { useState, type ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { DiscoveryScope } from '../features/discovery';
import { FeatherIcon } from '../theme/FeatherIcon';
import { OrbitMark } from '../theme/OrbitMark';
import { radius, spacing, typography } from '../theme/tokens';
import { IconButton } from '../theme/ui/Actions';
import { minimumTouchTarget } from '../theme/ui/controlMetrics';
import { useTheme } from '../theme/useTheme';
import { FixtureFavouritesRoute, FixtureHomeRoute } from './ArticleRoutes';
import { DetailsRoute } from './DetailsRoute';
import { FavouritesRoute } from './FavouritesRoute';
import { HomeRoute } from './HomeRoute';
import { ProfileRoute } from './ProfileRoute';
import type { NavigationContent } from './content';
import type { FavouritesParams, HomeParams, TabParams } from './routes';

const Tabs = createBottomTabNavigator<TabParams>();
const Home = createNativeStackNavigator<HomeParams>();
const Favourites = createNativeStackNavigator<FavouritesParams>();

function FocusedDetails(props: ComponentProps<typeof DetailsRoute>) {
  const focused = useIsFocused();
  return <DetailsRoute {...props} focused={focused} />;
}

const stackHeader: NativeStackNavigationOptions = {
  headerShadowVisible: false,
  headerTitleStyle: { fontSize: typography.action.fontSize, fontWeight: '600' },
};

function HomeMasthead() {
  const { colors } = useTheme();
  return (
    <View style={styles.masthead}>
      <OrbitMark />
      <Text style={[typography.action, { color: colors.primaryText }]}>
        Orbit Pro
      </Text>
    </View>
  );
}

function TabGlyph({
  name,
  focused,
}: {
  name: ComponentProps<typeof FeatherIcon>['name'];
  focused: boolean;
}) {
  const { colors } = useTheme();
  return (
    <View
      style={[styles.tabGlyph, focused && { backgroundColor: colors.accent }]}
    >
      <FeatherIcon name={name} color={focused ? 'onAccent' : 'secondaryText'} />
    </View>
  );
}

function TabLabel({
  color,
  position,
  children,
}: {
  color: string;
  position: 'beside-icon' | 'below-icon';
  children: string;
}) {
  return (
    <Text
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.tabLabel,
        position === 'beside-icon' && styles.tabLabelBeside,
        { color },
      ]}
    >
      {children}
    </Text>
  );
}

function TabButton({
  children,
  style,
  onPress,
  onLongPress,
  testID,
  role,
  'aria-label': label,
  'aria-selected': selected,
  accessibilityLargeContentTitle,
  accessibilityShowsLargeContentViewer,
}: BottomTabBarButtonProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <Pressable
      role={role}
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      accessibilityLargeContentTitle={accessibilityLargeContentTitle}
      accessibilityShowsLargeContentViewer={
        accessibilityShowsLargeContentViewer
      }
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        style,
        styles.tabButton,
        {
          borderColor: focused ? colors.focus : 'transparent',
          backgroundColor: pressed ? colors.pressed : 'transparent',
        },
      ]}
    >
      {children}
    </Pressable>
  );
}

const renderTabButton: NonNullable<
  BottomTabNavigationOptions['tabBarButton']
> = props => <TabButton {...props} />;

type TabShellProps = {
  content: NavigationContent;
  discovery?: DiscoveryScope;
  fixtureHome?: boolean;
};

function backOptions({
  navigation,
}: {
  navigation: { goBack: () => void };
}): NativeStackNavigationOptions {
  return {
    headerBackVisible: false,
    headerLeft: () => (
      <IconButton label="Back" icon="arrow-left" onPress={navigation.goBack} />
    ),
  };
}

const homeTabOptions: BottomTabNavigationOptions = {
  title: 'Home',
  tabBarAccessibilityLabel: 'Home',
  tabBarIcon: ({ focused }) => <TabGlyph name="home" focused={focused} />,
};

const favouritesTabOptions: BottomTabNavigationOptions = {
  title: 'Favourites',
  tabBarAccessibilityLabel: 'Favourites',
  tabBarIcon: ({ focused }) => <TabGlyph name="bookmark" focused={focused} />,
};

const profileTabOptions: BottomTabNavigationOptions = {
  title: 'Profile',
  headerShown: true,
  headerShadowVisible: false,
  headerTitleStyle: typography.action,
  tabBarAccessibilityLabel: 'Profile',
  tabBarIcon: ({ focused }) => <TabGlyph name="user" focused={focused} />,
};

function subscribeToReturn(navigation: {
  addListener: (
    type: 'transitionEnd',
    listener: (event: { data: { closing: boolean } }) => void,
  ) => () => void;
  isFocused: () => boolean;
}) {
  return (restoreFocus: () => void) =>
    navigation.addListener('transitionEnd', event => {
      if (!event.data.closing && navigation.isFocused()) {
        restoreFocus();
      }
    });
}

function HomeStack({ content, discovery, fixtureHome }: TabShellProps) {
  return (
    <Home.Navigator screenOptions={stackHeader}>
      <Home.Screen name="Home" options={{ headerTitle: HomeMasthead }}>
        {({ navigation }: NativeStackScreenProps<HomeParams, 'Home'>) => {
          const open = (articleId: HomeParams['Details']['articleId']) =>
            navigation.push('Details', { articleId });
          const onReturn = subscribeToReturn(navigation);
          return fixtureHome ? (
            <FixtureHomeRoute
              articles={content.articles}
              open={open}
              onReturn={onReturn}
            />
          ) : (
            <HomeRoute scope={discovery} open={open} onReturn={onReturn} />
          );
        }}
      </Home.Screen>
      <Home.Screen name="Details" options={backOptions}>
        {({ route }) => (
          <FocusedDetails params={route.params} scope={discovery} />
        )}
      </Home.Screen>
    </Home.Navigator>
  );
}

function FavouritesStack({ content, discovery, fixtureHome }: TabShellProps) {
  return (
    <Favourites.Navigator screenOptions={stackHeader}>
      <Favourites.Screen name="Favourites">
        {({
          navigation,
        }: NativeStackScreenProps<FavouritesParams, 'Favourites'>) => {
          const links = {
            open: (articleId: FavouritesParams['Details']['articleId']) =>
              navigation.push('Details', { articleId }),
            onReturn: subscribeToReturn(navigation),
            goHome: () =>
              navigation
                .getParent<BottomTabNavigationProp<TabParams> | undefined>()
                ?.navigate('HomeTab', { screen: 'Home', pop: true }),
          };
          return fixtureHome ? (
            <FixtureFavouritesRoute items={content.saved} {...links} />
          ) : (
            <FavouritesRoute scope={discovery} {...links} />
          );
        }}
      </Favourites.Screen>
      <Favourites.Screen name="Details" options={backOptions}>
        {({ route }) => (
          <FocusedDetails params={route.params} scope={discovery} />
        )}
      </Favourites.Screen>
    </Favourites.Navigator>
  );
}

export function PrivateNavigator({
  content,
  name,
  signOut,
  discovery,
  fixtureHome,
}: TabShellProps & {
  name: string;
  signOut: () => Promise<void>;
}) {
  const { colors } = useTheme();
  const { width, height, fontScale } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const landscape = width > height;
  const labelLines = !landscape && width < 420 && fontScale >= 1.35 ? 2 : 1;
  const tabBarHeight = Math.max(
    minimumTouchTarget + (landscape ? spacing.md : spacing.xl),
    Math.ceil(typography.caption.lineHeight * fontScale * labelLines) +
      (landscape ? spacing.md : 28 + spacing.ms),
  );
  return (
    <Tabs.Navigator
      initialRouteName="HomeTab"
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.secondaryText,
        tabBarHideOnKeyboard: true,
        tabBarButton: renderTabButton,
        tabBarLabelPosition: landscape ? 'beside-icon' : 'below-icon',
        tabBarLabel: TabLabel,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.divider,
          height: tabBarHeight + bottom + StyleSheet.hairlineWidth,
        },
      }}
    >
      <Tabs.Screen name="HomeTab" options={homeTabOptions}>
        {() => (
          <HomeStack
            content={content}
            discovery={discovery}
            fixtureHome={fixtureHome}
          />
        )}
      </Tabs.Screen>
      <Tabs.Screen name="FavouritesTab" options={favouritesTabOptions}>
        {() => (
          <FavouritesStack
            content={content}
            discovery={discovery}
            fixtureHome={fixtureHome}
          />
        )}
      </Tabs.Screen>
      <Tabs.Screen name="ProfileTab" options={profileTabOptions}>
        {() => <ProfileRoute name={name} signOut={signOut} />}
      </Tabs.Screen>
    </Tabs.Navigator>
  );
}

const styles = StyleSheet.create({
  masthead: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  tabButton: {
    minHeight: minimumTouchTarget,
    minWidth: minimumTouchTarget,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  tabGlyph: {
    width: 36,
    height: 28,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: { ...typography.caption, flexShrink: 1, textAlign: 'center' },
  tabLabelBeside: { marginStart: spacing.xs },
});
