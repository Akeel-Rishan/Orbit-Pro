import {
  createBottomTabNavigator,
  type BottomTabNavigationOptions,
  type BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { createContext, useContext } from 'react';
import { FeatherIcon } from '../theme/FeatherIcon';
import { AppButton, IconButton } from '../theme/ui/Actions';
import { DetailsRoute, FavouritesRoute, HomeRoute } from './ArticleRoutes';
import { RouteFrame, RouteTitle } from './RouteFrame';
import type { NavigationContent } from './content';
import type {
  FavouritesParams,
  HomeParams,
  PrivateParams,
  SettingsParams,
  TabParams,
} from './routes';

const Private = createNativeStackNavigator<PrivateParams>();
const Tabs = createBottomTabNavigator<TabParams>();
const Home = createNativeStackNavigator<HomeParams>();
const Favourites = createNativeStackNavigator<FavouritesParams>();
const Settings = createNativeStackNavigator<SettingsParams>();

type TabShellProps = { content: NavigationContent };
const ProfileAction = createContext<(() => void) | undefined>(undefined);

function ProfileHeaderAction() {
  const openProfile = useContext(ProfileAction);
  return openProfile ? (
    <AppButton label="Profile" onPress={openProfile} />
  ) : null;
}

const articleStackOptions: NativeStackNavigationOptions = {
  headerRight: () => <ProfileHeaderAction />,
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
  tabBarIcon: ({ focused }) => (
    <FeatherIcon name="home" color={focused ? 'accent' : 'secondaryText'} />
  ),
};

const favouritesTabOptions: BottomTabNavigationOptions = {
  title: 'Favourites',
  tabBarAccessibilityLabel: 'Favourites',
  tabBarIcon: ({ focused }) => (
    <FeatherIcon name="bookmark" color={focused ? 'accent' : 'secondaryText'} />
  ),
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

function HomeStack({ content }: TabShellProps) {
  return (
    <Home.Navigator screenOptions={articleStackOptions}>
      <Home.Screen name="Home">
        {({ navigation }: NativeStackScreenProps<HomeParams, 'Home'>) => (
          <HomeRoute
            articles={content.articles}
            open={articleId => navigation.push('Details', { articleId })}
            onReturn={subscribeToReturn(navigation)}
          />
        )}
      </Home.Screen>
      <Home.Screen name="Details" options={backOptions}>
        {({ route }) => (
          <DetailsRoute params={route.params} content={content} />
        )}
      </Home.Screen>
    </Home.Navigator>
  );
}

function FavouritesStack({ content }: TabShellProps) {
  return (
    <Favourites.Navigator screenOptions={articleStackOptions}>
      <Favourites.Screen name="Favourites">
        {({
          navigation,
        }: NativeStackScreenProps<FavouritesParams, 'Favourites'>) => (
          <FavouritesRoute
            items={content.saved}
            open={articleId => navigation.push('Details', { articleId })}
            onReturn={subscribeToReturn(navigation)}
            goHome={() =>
              navigation
                .getParent<BottomTabNavigationProp<TabParams> | undefined>()
                ?.navigate('HomeTab', { screen: 'Home', pop: true })
            }
          />
        )}
      </Favourites.Screen>
      <Favourites.Screen name="Details" options={backOptions}>
        {({ route }) => (
          <DetailsRoute params={route.params} content={content} />
        )}
      </Favourites.Screen>
    </Favourites.Navigator>
  );
}

function PrivateTabs({ content }: TabShellProps) {
  return (
    <Tabs.Navigator
      initialRouteName="HomeTab"
      backBehavior="initialRoute"
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="HomeTab" options={homeTabOptions}>
        {() => <HomeStack content={content} />}
      </Tabs.Screen>
      <Tabs.Screen name="FavouritesTab" options={favouritesTabOptions}>
        {() => <FavouritesStack content={content} />}
      </Tabs.Screen>
    </Tabs.Navigator>
  );
}

export function PrivateNavigator({
  content,
  name,
  signOut,
}: {
  content: NavigationContent;
  name: string;
  signOut: () => Promise<void>;
}) {
  return (
    <Private.Navigator screenOptions={{ headerShown: false }}>
      <Private.Screen name="Tabs">
        {({ navigation }: NativeStackScreenProps<PrivateParams, 'Tabs'>) => (
          <ProfileAction.Provider
            value={() => navigation.navigate('Settings', { screen: 'Profile' })}
          >
            <PrivateTabs content={content} />
          </ProfileAction.Provider>
        )}
      </Private.Screen>
      <Private.Screen name="Settings">
        {() => (
          <Settings.Navigator>
            <Settings.Screen name="Profile" options={backOptions}>
              {() => (
                <RouteFrame>
                  <RouteTitle>{name}</RouteTitle>
                  <AppButton
                    label="Sign out"
                    busyLabel="Signing out…"
                    onPress={signOut}
                  />
                </RouteFrame>
              )}
            </Settings.Screen>
          </Settings.Navigator>
        )}
      </Private.Screen>
    </Private.Navigator>
  );
}
