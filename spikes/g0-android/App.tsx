import { zodResolver } from '@hookform/resolvers/zod';
import { createAsyncStorage } from '@react-native-async-storage/async-storage';
import { Feather } from '@react-native-vector-icons/feather/static';
import {
  createBottomTabNavigator,
  type BottomTabScreenProps,
} from '@react-navigation/bottom-tabs';
import {
  NavigationContainer,
  type CompositeScreenProps,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { useState, type ReactNode } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Keychain from 'react-native-keychain';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider, useDispatch } from 'react-redux';
import { z } from 'zod';

type RootRoutes = {
  Diagnostics: undefined;
  Details: { id: string };
};

type TabRoutes = {
  Home: undefined;
  Storage: undefined;
};

type DiagnosticTabProps<Route extends keyof TabRoutes> = CompositeScreenProps<
  BottomTabScreenProps<TabRoutes, Route>,
  NativeStackScreenProps<RootRoutes, 'Diagnostics'>
>;

const Stack = createNativeStackNavigator<RootRoutes>();
const Tabs = createBottomTabNavigator<TabRoutes>();

const controlSlice = createSlice({
  name: 'probeControl',
  initialState: { failNext: false },
  reducers: {
    armFailure: state => {
      state.failNext = true;
    },
    consumeFailure: state => {
      state.failNext = false;
    },
  },
});

export const diagnosticApi = createApi({
  reducerPath: 'diagnosticApi',
  baseQuery: fakeBaseQuery<{ message: string }>(),
  endpoints: builder => ({
    probe: builder.query<{ message: string }, void>({
      queryFn: (_argument, { getState, dispatch }) => {
        const { probeControl } = getState() as {
          probeControl: ReturnType<typeof controlSlice.reducer>;
        };
        if (probeControl.failNext) {
          dispatch(controlSlice.actions.consumeFailure());
          return { error: { message: 'Mock query failed' } };
        }
        return { data: { message: 'Mock query passed' } };
      },
    }),
  }),
});

export function createDiagnosticStore() {
  return configureStore({
    reducer: {
      probeControl: controlSlice.reducer,
      [diagnosticApi.reducerPath]: diagnosticApi.reducer,
    },
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware().concat(diagnosticApi.middleware),
  });
}

function Action({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, disabled && styles.disabled]}
    >
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

function Status({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityLiveRegion="polite" style={styles.body}>
      {children}
    </Text>
  );
}

const formSchema = z.object({
  label: z.string().trim().min(1, 'Enter a diagnostic label'),
});

export function FormProbe() {
  const [accepted, setAccepted] = useState(false);
  const { control, formState, handleSubmit } = useForm<
    z.infer<typeof formSchema>
  >({
    resolver: zodResolver(formSchema),
    defaultValues: { label: '' },
  });

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        Form validation
      </Text>
      <Controller
        control={control}
        name="label"
        render={({ field }) => (
          <TextInput
            accessibilityLabel="Diagnostic label"
            onBlur={field.onBlur}
            onChangeText={value => {
              field.onChange(value);
              setAccepted(false);
            }}
            placeholder="Diagnostic label"
            placeholderTextColor="#4b5563"
            ref={field.ref}
            style={styles.input}
            value={field.value}
          />
        )}
      />
      <Action
        label="Validate label"
        onPress={handleSubmit(() => setAccepted(true))}
      />
      {formState.errors.label?.message && (
        <Status>{formState.errors.label.message}</Status>
      )}
      {accepted && <Status>Valid submission passed</Status>}
    </View>
  );
}

export function QueryProbe() {
  const dispatch = useDispatch();
  const [run, { data, isError, isFetching }] =
    diagnosticApi.useLazyProbeQuery();

  function runFailure() {
    dispatch(controlSlice.actions.armFailure());
    run();
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        Mock query
      </Text>
      <Action
        label="Run mock success"
        onPress={() => run()}
        disabled={isFetching}
      />
      <Action
        label="Run mock failure"
        onPress={runFailure}
        disabled={isFetching}
      />
      {isFetching ? (
        <Status>Mock query running</Status>
      ) : isError ? (
        <>
          <Status>Mock query failed</Status>
          <Action label="Retry mock query" onPress={() => run()} />
        </>
      ) : (
        <Status>{data?.message ?? 'Mock query has not run'}</Status>
      )}
    </View>
  );
}

const keychainService = 'com.orbitpro.g0.credential';
const secureMarker = 'synthetic-g0-marker';
const preferences = createAsyncStorage('orbit_g0');
const preferenceKey = 'g0-preference';

type StorageChecks = {
  write: () => Promise<boolean>;
  read: () => Promise<boolean>;
  clear: () => Promise<boolean>;
};

const secureChecks: StorageChecks = {
  async write() {
    return Boolean(
      await Keychain.setGenericPassword('g0', secureMarker, {
        service: keychainService,
      }),
    );
  },
  async read() {
    const saved = await Keychain.getGenericPassword({
      service: keychainService,
    });
    return saved !== false && saved.password === secureMarker;
  },
  async clear() {
    await Keychain.resetGenericPassword({ service: keychainService });
    return (
      (await Keychain.getGenericPassword({ service: keychainService })) ===
      false
    );
  },
};

const preferenceChecks: StorageChecks = {
  async write() {
    await preferences.setItem(preferenceKey, 'dark');
    return true;
  },
  async read() {
    return (await preferences.getItem(preferenceKey)) === 'dark';
  },
  async clear() {
    await preferences.removeItem(preferenceKey);
    return (await preferences.getItem(preferenceKey)) === null;
  },
};

function StorageProbe({
  name,
  checks,
}: {
  name: string;
  checks: StorageChecks;
}) {
  const [status, setStatus] = useState('Ready');
  const [running, setRunning] = useState(false);

  async function check(action: keyof StorageChecks) {
    setRunning(true);
    try {
      const passed = await checks[action]();
      setStatus(`${action}: ${passed ? 'PASS' : 'FAIL'}`);
    } catch {
      setStatus(`${action}: FAIL`);
    } finally {
      setRunning(false);
    }
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.heading}>
        {name}
      </Text>
      <Action
        label={`Write ${name}`}
        onPress={() => check('write')}
        disabled={running}
      />
      <Action
        label={`Read ${name}`}
        onPress={() => check('read')}
        disabled={running}
      />
      <Action
        label={`Clear ${name}`}
        onPress={() => check('clear')}
        disabled={running}
      />
      <Status>{`${name} ${status}`}</Status>
    </View>
  );
}

function Page({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.page}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

function HomeScreen({ navigation }: DiagnosticTabProps<'Home'>) {
  return (
    <Page>
      <View style={styles.iconRow}>
        <Feather
          name="check-circle"
          color="#065f46"
          size={26}
          accessible={false}
        />
        <Text style={styles.body}>Feather glyph check</Text>
      </View>
      <Action
        label="Open Details from Home"
        onPress={() => navigation.navigate('Details', { id: 'home-check' })}
      />
      <FormProbe />
      <QueryProbe />
    </Page>
  );
}

function StorageScreen({ navigation }: DiagnosticTabProps<'Storage'>) {
  return (
    <Page>
      <Action
        label="Open Details from Storage"
        onPress={() => navigation.navigate('Details', { id: 'storage-check' })}
      />
      <Text style={styles.body}>
        Write each value, stop and relaunch the app, then read and clear each
        value.
      </Text>
      <StorageProbe name="Keychain" checks={secureChecks} />
      <StorageProbe name="AsyncStorage" checks={preferenceChecks} />
    </Page>
  );
}

function DetailsScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootRoutes, 'Details'>) {
  return (
    <Page>
      <Text accessibilityRole="header" style={styles.heading}>
        Details route
      </Text>
      <Status>{`Received ID: ${route.params.id}`}</Status>
      <Action label="Return to originating tab" onPress={navigation.goBack} />
    </Page>
  );
}

type TabIconProps = { color: string; size: number };

function HomeTabIcon({ color, size }: TabIconProps) {
  return <Feather name="home" color={color} size={size} accessible={false} />;
}

function StorageTabIcon({ color, size }: TabIconProps) {
  return (
    <Feather name="database" color={color} size={size} accessible={false} />
  );
}

function DiagnosticTabs() {
  return (
    <Tabs.Navigator>
      <Tabs.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: HomeTabIcon, tabBarAccessibilityLabel: 'Home' }}
      />
      <Tabs.Screen
        name="Storage"
        component={StorageScreen}
        options={{
          tabBarIcon: StorageTabIcon,
          tabBarAccessibilityLabel: 'Storage',
        }}
      />
    </Tabs.Navigator>
  );
}

export default function App() {
  const [store] = useState(createDiagnosticStore);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <Provider store={store}>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen
              name="Diagnostics"
              component={DiagnosticTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen name="Details" component={DetailsScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </Provider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#ffffff' },
  content: { padding: 16, gap: 16 },
  body: { color: '#172033', fontSize: 16 },
  heading: { color: '#172033', fontSize: 20, fontWeight: '600' },
  section: { gap: 10, paddingTop: 8 },
  iconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    color: '#172033',
    minHeight: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: '#4b5563',
  },
  action: {
    backgroundColor: '#174274',
    borderRadius: 8,
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  actionLabel: { color: '#ffffff', fontSize: 16 },
  disabled: { opacity: 0.55 },
});
