import { skipToken } from '@reduxjs/toolkit/query';
import { useIsFocused } from '@react-navigation/native';
import {
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import {
  AccessibilityInfo,
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppSelector } from '../app/hooks';
import {
  discoveryApi,
  normalizeDiscoveryError,
  type Article,
  type DiscoveryScope,
} from '../features/discovery';
import type { ContentId } from '../shared/contracts/contentId';
import { contentWidth, spacing, typography } from '../theme/tokens';
import { AppButton, FilterChip } from '../theme/ui/Actions';
import { AppInput } from '../theme/ui/AppInput';
import { ErrorState, EmptyState, LoadingState } from '../theme/ui/StatusViews';
import { useTheme } from '../theme/useTheme';
import { FeedArticleCard } from './FeedArticleCard';
import { ArticleActions, LikesLibraryStatus } from './ArticleActions';
import { FavouriteLibraryStatus } from './FavouriteControls';
import { BrowserReturnContext } from './browserReturn';
import { lastUpdated, useDiscoveryRecovery } from './discoveryRecovery';
import { KeyboardViewport, RouteText } from './RouteFrame';

const keywordDelayMs = 500;

export function HomeRoute({
  scope,
  open,
  onReturn,
}: {
  scope?: DiscoveryScope;
  open: (id: ContentId) => void;
  onReturn: (restoreFocus: () => void) => () => void;
}) {
  const name = useAppSelector(({ auth }) =>
    auth.session.status === 'signedIn' ? auth.session.identity.name : undefined,
  );
  const { colors } = useTheme();
  const focused = useIsFocused();
  const browserReturn = useContext(BrowserReturnContext);
  const initialView = browserReturn?.resume?.homeView;
  const homeView = browserReturn?.homeView;
  const [input, setInput] = useState(initialView?.input ?? '');
  const [search, setSearch] = useState(initialView?.search ?? '');
  const [selectedPublisher, setPublisher] = useState(initialView?.publisher);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const normalized = input.trim();
  const pendingSearch = normalized !== search;

  useEffect(() => {
    if (!normalized || normalized === search) return;
    const pending = setTimeout(() => setSearch(normalized), keywordDelayMs);
    timer.current = pending;
    return () => clearTimeout(pending);
  }, [normalized, search]);

  const catalogue = discoveryApi.endpoints.publishers.useQuery(
    scope && name ? scope : skipToken,
  );
  const publishers = catalogue.currentData;
  const catalogueFailure = normalizeDiscoveryError(catalogue.error);
  const { waiting: catalogueWaiting, refresh: retryPublishers } =
    useDiscoveryRecovery(
      catalogue,
      focused && Boolean(catalogueFailure),
      catalogueFailure?.retryAt,
    );
  const publisher =
    selectedPublisher && publishers?.includes(selectedPublisher)
      ? selectedPublisher
      : undefined;

  useEffect(() => {
    if (selectedPublisher && publishers && !publisher) setPublisher(undefined);
  }, [selectedPublisher, publishers, publisher]);

  const request = discoveryApi.endpoints.listArticles.useQuery(
    scope && name ? { scope, search, publisher } : skipToken,
  );
  // The hook's data can carry a previous argument's result. currentData,
  // error and fulfilledTimeStamp are scoped to the active cache entry.
  const data = request.currentData;
  const failure = normalizeDiscoveryError(request.error);
  const {
    offline,
    waiting,
    refresh: refreshFirstPage,
  } = useDiscoveryRecovery(request, focused, failure?.retryAt);
  const freshness = lastUpdated(request.fulfilledTimeStamp);
  const refreshing = request.isFetching && data !== undefined;
  const constrained = Boolean(search || publisher);
  const hasDraft = Boolean(input || search);
  const searching =
    pendingSearch || (constrained && request.isFetching && !data);
  const showSearching = searching && (!offline || pendingSearch);
  useEffect(() => {
    if (focused && pendingSearch)
      AccessibilityInfo.announceForAccessibility('Searching…');
  }, [focused, pendingSearch]);
  const queryDescription =
    (search ? ` for “${search}”` : '') +
    (publisher ? ` from ${publisher}` : '');
  const items = useMemo(() => {
    const seen = new Set<ContentId>();
    return (
      data?.items.filter(({ id }) => {
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      }) ?? []
    );
  }, [data]);
  const restoredOffset = useRef(initialView?.offset);
  const origin = useRef(browserReturn?.resume?.homeCard);
  const list = useRef<FlatList<Article>>(null);
  const scrollOffset = useRef(initialView?.offset ?? 0);
  const opening = useRef(false);
  const heading = useRef<ComponentRef<typeof Text>>(null);
  const cards = useRef(new Map<ContentId, ComponentRef<typeof Pressable>>());

  useEffect(() => {
    if (homeView)
      homeView.current = {
        input,
        search,
        publisher: selectedPublisher,
        offset: scrollOffset.current,
      };
  }, [homeView, input, search, selectedPublisher]);

  useEffect(() => {
    if (!focused) opening.current = false;
  }, [focused]);

  useEffect(
    () =>
      onReturn(() => {
        const id = origin.current;
        origin.current = undefined;
        if (!id) return;
        AccessibilityInfo.isScreenReaderEnabled().then(enabled => {
          const target = cards.current.get(id) ?? heading.current;
          if (enabled && target)
            AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
        });
      }),
    [onReturn],
  );

  function updateInput(value: string) {
    setInput(value);
    if (!value.trim()) {
      clearTimeout(timer.current);
      setSearch('');
    }
  }

  function status() {
    if (!scope)
      return (
        <ErrorState
          title="Couldn’t load articles"
          description="The news service is unavailable in this build."
        />
      );
    if (offline) {
      const description = data
        ? [
            items.length
              ? 'Showing the last successful results for this view.'
              : 'The last successful request returned no articles.',
            freshness,
          ]
            .join(' ')
            .trim()
        : 'Reconnect and retry to load articles for this view.';
      return (
        <ErrorState
          title={
            data
              ? 'You’re offline'
              : constrained
              ? 'Search unavailable offline'
              : 'Articles unavailable offline'
          }
          description={
            waiting
              ? `${description} Please wait before trying again.`
              : description
          }
          retry={{
            label: 'Retry',
            busy: request.isFetching,
            disabled: request.isUninitialized || waiting,
            onPress: refreshFirstPage,
          }}
        />
      );
    }
    if (request.isFetching || request.isUninitialized) {
      if (searching) return null;
      return (
        <>
          <LoadingState
            message={refreshing ? 'Refreshing articles…' : 'Loading articles…'}
          />
          {refreshing && freshness && <RouteText>{freshness}</RouteText>}
        </>
      );
    }
    if (failure && failure.kind !== 'cancelled') {
      const description = [
        items.length ? 'Showing the last successful results.' : undefined,
        freshness,
        waiting
          ? 'Please wait before trying again.'
          : items.length
          ? undefined
          : failure.kind === 'transport'
          ? 'Check your connection and try again.'
          : `Try loading articles${queryDescription} again.`,
      ]
        .filter(Boolean)
        .join(' ');
      return (
        <ErrorState
          title={
            failure.kind === 'rateLimited'
              ? 'Too many requests'
              : items.length
              ? 'Couldn’t refresh articles'
              : constrained
              ? 'Couldn’t search articles'
              : 'Couldn’t load articles'
          }
          description={description}
          retry={{
            label: 'Retry',
            disabled: waiting,
            onPress: refreshFirstPage,
          }}
        />
      );
    }
    if (!pendingSearch && request.isSuccess && data && !items.length) {
      return (
        <EmptyState
          title={constrained ? 'No discoveries found' : 'No articles available'}
          icon={constrained ? 'search' : 'globe'}
          description={
            constrained
              ? 'Try a broader search or select another publisher.'
              : undefined
          }
        />
      );
    }
    return null;
  }

  const feed = (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.frame, { backgroundColor: colors.background }]}
    >
      <FlatList
        ref={list}
        scrollEventThrottle={16}
        onScroll={event => {
          scrollOffset.current = event.nativeEvent.contentOffset.y;
          if (homeView?.current) homeView.current.offset = scrollOffset.current;
        }}
        onContentSizeChange={() => {
          if (items.length && restoredOffset.current !== undefined) {
            list.current?.scrollToOffset({
              offset: restoredOffset.current,
              animated: false,
            });
            restoredOffset.current = undefined;
          }
        }}
        contentContainerStyle={styles.content}
        data={items}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            enabled={data !== undefined && !waiting}
            onRefresh={refreshFirstPage}
            colors={[colors.accent]}
            progressBackgroundColor={colors.surface}
            tintColor={colors.accent}
          />
        }
        keyExtractor={article => article.id}
        ListHeaderComponent={
          <View style={styles.header}>
            <View
              style={[styles.masthead, { borderBottomColor: colors.divider }]}
            >
              <Text
                ref={heading}
                accessibilityRole="header"
                style={[typography.screenTitle, { color: colors.primaryText }]}
              >
                Discoveries
              </Text>
              {name && (
                <Text
                  style={[typography.caption, { color: colors.secondaryText }]}
                >{`Signed in as ${name}`}</Text>
              )}
            </View>
            <AppInput
              label="Search articles"
              leadingIcon="search"
              placeholder="Search space news"
              value={input}
              onChangeText={updateInput}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <View style={styles.filters}>
              <Text style={[typography.label, { color: colors.primaryText }]}>
                {publisher ? `Publisher: ${publisher}` : 'Publisher'}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                testID="publisher-filters"
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.publisherChoices}
              >
                <FilterChip
                  label="All"
                  selected={!publisher}
                  onPress={() => setPublisher(undefined)}
                />
                {publishers?.map(value => (
                  <View key={value} style={styles.publisherChip}>
                    <FilterChip
                      label={value}
                      selected={publisher === value}
                      onPress={() => setPublisher(value)}
                    />
                  </View>
                ))}
              </ScrollView>
              {catalogue.isFetching && !publishers && (
                <LoadingState message="Loading publishers…" announce={false} />
              )}
              {!catalogue.isFetching &&
                catalogueFailure &&
                catalogueFailure.kind !== 'cancelled' && (
                  <ErrorState
                    title="Couldn’t load publishers"
                    description={
                      publishers
                        ? 'Showing previously verified publishers.'
                        : 'You can still search across all publishers.'
                    }
                    retry={{
                      label: 'Retry publishers',
                      disabled: catalogueWaiting,
                      onPress: retryPublishers,
                    }}
                  />
                )}
            </View>
            <Text style={[typography.caption, { color: colors.secondaryText }]}>
              Spaceflight News API / The Space Devs
            </Text>
            <FavouriteLibraryStatus />
            <LikesLibraryStatus />
            {showSearching && (
              <LoadingState message="Searching…" announce={false} />
            )}
            {pendingSearch && items.length > 0 && (
              <RouteText>{`Previous results${queryDescription}`}</RouteText>
            )}
            {status()}
            {(hasDraft || publisher) && (
              <View style={styles.clearActions}>
                {hasDraft && (
                  <AppButton
                    label="Clear search"
                    tone="secondary"
                    onPress={() => updateInput('')}
                  />
                )}
                {publisher && (
                  <AppButton
                    label="Reset publisher"
                    tone="secondary"
                    onPress={() => setPublisher(undefined)}
                  />
                )}
                {hasDraft && publisher && (
                  <AppButton
                    label="Clear all"
                    tone="secondary"
                    onPress={() => {
                      updateInput('');
                      setPublisher(undefined);
                    }}
                  />
                )}
              </View>
            )}
          </View>
        }
        renderItem={({ item }) => (
          <FeedArticleCard
            article={item}
            actions={
              <ArticleActions
                article={item}
                rememberPosition={browserReturn?.remember}
              />
            }
            cardRef={view => {
              if (view) cards.current.set(item.id, view);
              else cards.current.delete(item.id);
            }}
            onOpen={() => {
              if (!focused || opening.current) return;
              opening.current = true;
              origin.current = item.id;
              if (browserReturn) browserReturn.homeCard.current = item.id;
              open(item.id);
            }}
          />
        )}
        ItemSeparatorComponent={Separator}
      />
    </SafeAreaView>
  );
  return <KeyboardViewport>{feed}</KeyboardViewport>;
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  frame: { flex: 1 },
  content: {
    width: '100%',
    maxWidth: contentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: { marginBottom: spacing.lg, gap: spacing.ms },
  masthead: {
    gap: spacing.xs,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filters: { gap: spacing.xs },
  publisherChoices: { gap: spacing.sm, alignItems: 'center' },
  publisherChip: { maxWidth: 260 },
  clearActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  separator: { height: spacing.md },
});
