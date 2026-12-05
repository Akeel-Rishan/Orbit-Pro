import { useIsFocused } from '@react-navigation/native';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  StyleSheet,
  View,
  type Pressable,
} from 'react-native';
import type { NavigationContent } from '../app/bootstrap/useSessionGate';
import type { ContentId } from '../shared/contracts/contentId';
import { spacing } from '../theme/tokens';
import { AppButton, FilterChip } from '../theme/ui/Actions';
import { AppInput } from '../theme/ui/AppInput';
import { EmptyState, ErrorState } from '../theme/ui/StatusViews';
import { RouteFrame, RouteText, RouteTitle } from './RouteFrame';
import { parseDetailsParams } from './routes';

type ArticleLinksProps = {
  items: NavigationContent['saved'];
  open: (articleId: ContentId) => void;
  onReturn: (restoreFocus: () => void) => () => void;
};

function ArticleLinks({ items, open, onReturn }: ArticleLinksProps) {
  const origin = useRef<ContentId | undefined>(undefined);
  const heading = useRef<ComponentRef<typeof View>>(null);
  const buttons = useRef(new Map<ContentId, ComponentRef<typeof Pressable>>());
  const focused = useIsFocused();

  useEffect(
    () =>
      onReturn(() => {
        const id = origin.current;
        if (!id) {
          return;
        }
        origin.current = undefined;
        AccessibilityInfo.isScreenReaderEnabled().then(enabled => {
          const target = buttons.current.get(id) ?? heading.current;
          if (enabled && target) {
            AccessibilityInfo.sendAccessibilityEvent(target, 'focus');
          }
        });
      }),
    [onReturn],
  );

  return (
    <>
      <View
        ref={heading}
        accessible
        accessibilityRole="header"
        accessibilityLabel="Articles"
        collapsable={false}
      >
        <RouteText>Articles</RouteText>
      </View>
      {items.map(({ articleId, title }) => (
        <AppButton
          key={articleId}
          ref={button => {
            if (button) {
              buttons.current.set(articleId, button);
            } else {
              buttons.current.delete(articleId);
            }
          }}
          label={title}
          onPress={() => {
            if (focused) {
              origin.current = articleId;
              open(articleId);
            }
          }}
        />
      ))}
    </>
  );
}

export function HomeRoute({
  articles,
  ...links
}: Omit<ArticleLinksProps, 'items'> & {
  articles: NavigationContent['articles'];
}) {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [publisher, setPublisher] = useState<string>();
  const focused = useIsFocused();

  useEffect(() => {
    if (focused && input.trim() !== query) {
      const timer = setTimeout(() => setQuery(input.trim()), 500);
      return () => clearTimeout(timer);
    }
  }, [focused, input, query]);

  const publishers = [...new Set(articles.map(article => article.publisher))];
  const items = articles.filter(
    article =>
      (!publisher || article.publisher === publisher) &&
      article.title.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <RouteFrame insideTabs>
      <AppInput
        label="Search articles"
        value={input}
        onChangeText={setInput}
        returnKeyType="search"
      />
      <View style={styles.publishers}>
        <FilterChip
          label="All"
          selected={!publisher}
          onPress={() => setPublisher(undefined)}
        />
        {publishers.map(name => (
          <FilterChip
            key={name}
            label={name}
            selected={publisher === name}
            onPress={() => setPublisher(name)}
          />
        ))}
      </View>
      {input.trim() !== query && <RouteText>Searching…</RouteText>}
      {items.length === 0 && (
        <EmptyState
          title={query ? 'No matching articles' : 'No articles available'}
          announce={false}
        />
      )}
      <ArticleLinks {...links} items={items} />
    </RouteFrame>
  );
}

export function FavouritesRoute({
  items,
  goHome,
  ...links
}: ArticleLinksProps & { goHome: () => void }) {
  return (
    <RouteFrame insideTabs>
      {items.length === 0 && (
        <EmptyState
          title="No saved articles"
          description="Save an article to find it here later."
          action={{ label: 'Go to Home', onPress: goHome }}
          announce={false}
        />
      )}
      <ArticleLinks {...links} items={items} />
    </RouteFrame>
  );
}

export function DetailsRoute({
  params,
  content,
}: {
  params: unknown;
  content: NavigationContent;
}) {
  const id = parseDetailsParams(params);
  const article =
    id &&
    (content.articles.find(item => item.articleId === id) ??
      content.saved.find(item => item.articleId === id));

  return (
    <RouteFrame insideTabs>
      {id ? (
        <RouteTitle>{article ? article.title : id}</RouteTitle>
      ) : (
        <ErrorState title="Article unavailable" />
      )}
    </RouteFrame>
  );
}

const styles = StyleSheet.create({
  publishers: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
