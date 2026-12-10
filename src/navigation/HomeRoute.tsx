import { skipToken } from '@reduxjs/toolkit/query';
import { useIsFocused } from '@react-navigation/native';
import { useEffect, useMemo, useRef, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  FlatList,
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
  type DiscoveryScope,
} from '../features/discovery';
import type { ContentId } from '../shared/contracts/contentId';
import { spacing, typography } from '../theme/tokens';
import { ErrorState, EmptyState, LoadingState } from '../theme/ui/StatusViews';
import { useTheme } from '../theme/useTheme';
import { FeedArticleCard } from './FeedArticleCard';
import { RouteText } from './RouteFrame';
import { useRetryDeadline } from './useRetryWait';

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
  const request = discoveryApi.endpoints.listArticles.useQuery(
    scope && name ? { scope, search: '' } : skipToken,
  );
  const data = request.currentData;
  const failure = normalizeDiscoveryError(request.error);
  const waiting = useRetryDeadline(failure?.retryAt);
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
  const origin = useRef<ContentId | undefined>(undefined);
  const opening = useRef(false);
  const heading = useRef<ComponentRef<typeof Text>>(null);
  const cards = useRef(new Map<ContentId, ComponentRef<typeof Pressable>>());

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

  function status() {
    if (!scope)
      return (
        <ErrorState
          title="Couldn’t load articles"
          description="The news service is unavailable in this build."
        />
      );
    if (request.isFetching || request.isUninitialized) {
      return (
        <LoadingState
          message={items.length ? 'Refreshing articles…' : 'Loading articles…'}
        />
      );
    }
    if (failure && failure.kind !== 'cancelled') {
      const freshness =
        items.length && request.fulfilledTimeStamp
          ? `Last updated ${new Date(
              request.fulfilledTimeStamp,
            ).toLocaleString()}.`
          : undefined;
      const description = waiting
        ? 'Please wait before trying again.'
        : freshness
        ? 'Showing the last successful results.'
        : 'Try loading the feed again.';
      return (
        <ErrorState
          title={
            failure.kind === 'rateLimited'
              ? 'Too many requests'
              : items.length
              ? 'Couldn’t refresh articles'
              : 'Couldn’t load articles'
          }
          description={[description, freshness].filter(Boolean).join(' ')}
          retry={{
            label: 'Retry',
            disabled: waiting,
            onPress: async () => {
              if (!request.isFetching && Date.now() >= (failure.retryAt ?? 0))
                await request.refetch();
            },
          }}
        />
      );
    }
    if (request.isSuccess && data && !items.length) {
      return <EmptyState title="No articles available" />;
    }
    return null;
  }

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.frame, { backgroundColor: colors.background }]}
    >
      <FlatList
        contentContainerStyle={styles.content}
        data={items}
        keyExtractor={article => article.id}
        ListHeaderComponent={
          <View style={styles.header}>
            {name && <RouteText>{`Signed in as ${name}`}</RouteText>}
            <Text
              ref={heading}
              accessibilityRole="header"
              style={[typography.screenTitle, { color: colors.primaryText }]}
            >
              Discoveries
            </Text>
            <RouteText>Spaceflight News API / The Space Devs</RouteText>
            {status()}
          </View>
        }
        renderItem={({ item }) => (
          <FeedArticleCard
            article={item}
            // Provider image display is awaiting approval. The bundled Feather
            // placeholder is used for all academic feed cards in this step.
            cardRef={view => {
              if (view) cards.current.set(item.id, view);
              else cards.current.delete(item.id);
            }}
            onOpen={() => {
              if (!focused || opening.current) return;
              opening.current = true;
              origin.current = item.id;
              open(item.id);
            }}
          />
        )}
        ItemSeparatorComponent={Separator}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  frame: { flex: 1 },
  content: { padding: spacing.md },
  header: { marginBottom: spacing.md, gap: spacing.sm },
  separator: { height: spacing.md },
});
