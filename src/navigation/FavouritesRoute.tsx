import { useIsFocused } from '@react-navigation/native';
import { skipToken } from '@reduxjs/toolkit/query';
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
import { discoveryApi, type DiscoveryScope } from '../features/discovery';
import type { ContentId } from '../shared/contracts/contentId';
import { FeatherIcon } from '../theme/FeatherIcon';
import { contentWidth, radius, spacing, typography } from '../theme/tokens';
import { AppButton } from '../theme/ui/Actions';
import { EmptyState } from '../theme/ui/StatusViews';
import { useTheme } from '../theme/useTheme';
import { articleByline } from './ArticleVisual';
import { FavouriteControl, FavouriteLibraryStatus } from './FavouriteControls';

export function FavouritesRoute({
  scope,
  open,
  onReturn,
  goHome,
}: {
  scope?: DiscoveryScope;
  open: (id: ContentId) => void;
  onReturn: (restoreFocus: () => void) => () => void;
  goHome: () => void;
}) {
  const { entries, status } = useAppSelector(state => state.favourites);
  const browse = useMemo(
    () =>
      discoveryApi.endpoints.listArticles.select(
        scope ? { scope, search: '' } : skipToken,
      ),
    [scope],
  );
  const page = useAppSelector(state => browse(state).data);
  const titles = useMemo(
    () => new Map(page?.items.map(article => [article.id, article.title])),
    [page],
  );
  const { colors } = useTheme();
  const focused = useIsFocused();
  const opening = useRef(false);
  const origin = useRef<ContentId | undefined>(undefined);
  const heading = useRef<ComponentRef<typeof Text>>(null);
  const buttons = useRef(new Map<ContentId, ComponentRef<typeof Pressable>>());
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
          const target = buttons.current.get(id) ?? heading.current;
          if (enabled && target)
            AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
        });
      }),
    [onReturn],
  );

  return (
    <SafeAreaView
      edges={['left', 'right']}
      style={[styles.frame, { backgroundColor: colors.background }]}
    >
      <FlatList
        testID="favourites-list"
        data={entries}
        keyExtractor={entry => entry.articleId}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={[styles.header, { borderBottomColor: colors.divider }]}>
            <Text
              ref={heading}
              accessibilityRole="header"
              style={[typography.screenTitle, { color: colors.primaryText }]}
            >
              Saved articles
            </Text>
            <FavouriteLibraryStatus />
          </View>
        }
        ListEmptyComponent={
          status === 'ready' ? (
            <EmptyState
              title="No saved articles"
              icon="bookmark"
              description="Save an article to find it here later."
              action={{ label: 'Explore articles', onPress: goHome }}
            />
          ) : undefined
        }
        renderItem={({ item }) => (
          <SavedArticleRow
            scope={scope}
            articleId={item.articleId}
            savedAt={item.savedAt}
            feedTitle={titles.get(item.articleId)}
            openRef={button => {
              if (button) buttons.current.set(item.articleId, button);
              else buttons.current.delete(item.articleId);
            }}
            onOpen={() => {
              if (!focused || opening.current) return;
              opening.current = true;
              origin.current = item.articleId;
              open(item.articleId);
            }}
          />
        )}
        ItemSeparatorComponent={Separator}
      />
    </SafeAreaView>
  );
}

function SavedArticleRow({
  articleId,
  savedAt,
  feedTitle,
  scope,
  onOpen,
  openRef,
}: {
  articleId: ContentId;
  savedAt: string;
  feedTitle?: string;
  scope?: DiscoveryScope;
  onOpen: () => void;
  openRef: (button: ComponentRef<typeof Pressable> | null) => void;
}) {
  const detail = useMemo(
    () =>
      discoveryApi.endpoints.articleDetail.select(
        scope ? { scope, id: articleId } : skipToken,
      ),
    [articleId, scope],
  );
  const cachedTitle = useAppSelector(state => detail(state).data?.title);
  const unavailable = useAppSelector(
    state => state.favourites.unavailable[articleId],
  );
  const { colors } = useTheme();
  const label = unavailable ? articleId : cachedTitle ?? feedTitle ?? articleId;
  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.divider },
      ]}
    >
      <View style={styles.rowDate}>
        <FeatherIcon name="bookmark" size="sm" color="secondaryText" />
        <Text style={[typography.label, { color: colors.secondaryText }]}>
          {`Saved ${articleByline(undefined, savedAt)}`}
        </Text>
      </View>
      <Text
        accessibilityRole="header"
        style={[typography.articleTitle, { color: colors.primaryText }]}
      >
        {unavailable ? 'Article unavailable' : label}
      </Text>
      {unavailable && (
        <Text style={[typography.body, { color: colors.secondaryText }]}>
          {articleId}
        </Text>
      )}
      <AppButton
        ref={openRef}
        label="Open article"
        accessibilityLabel={`Open saved article ${label}`}
        icon="arrow-up-right"
        onPress={onOpen}
      />
      <FavouriteControl articleId={articleId} removeOnlyName={label} />
    </View>
  );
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    marginBottom: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowDate: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  row: {
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.lg,
  },
  separator: { height: spacing.md },
});
