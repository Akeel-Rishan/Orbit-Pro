import { useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Article } from '../features/discovery';
import { FeatherIcon } from '../theme/FeatherIcon';
import { ArticleVisual, articleByline } from './ArticleVisual';
import { radius, spacing, typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

export function FeedArticleCard({
  article,
  onOpen,
  cardRef,
  actions,
}: {
  article: Article;
  onOpen: () => void;
  cardRef?: (view: ComponentRef<typeof Pressable> | null) => void;
  actions?: ReactNode;
}) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const metadata = articleByline(article.publisher, article.publishedAt);
  const summary = article.summary ?? 'Summary unavailable';

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: focused ? colors.focus : colors.divider,
        },
      ]}
    >
      <Pressable
        ref={cardRef}
        accessibilityRole="button"
        accessibilityLabel={[`Open article ${article.title}`, metadata, summary]
          .filter(Boolean)
          .join('. ')}
        onPress={onOpen}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={({ pressed }) => [
          styles.content,
          pressed && { backgroundColor: colors.pressed },
        ]}
      >
        <ArticleVisual article={article} />
        {metadata.length > 0 && (
          <Text style={[typography.label, { color: colors.secondaryText }]}>
            {metadata}
          </Text>
        )}
        <View style={styles.headline}>
          <Text style={[styles.title, { color: colors.primaryText }]}>
            {article.title}
          </Text>
          <FeatherIcon name="chevron-right" size="md" color="secondaryText" />
        </View>
        <Text
          numberOfLines={4}
          style={[typography.body, { color: colors.secondaryText }]}
        >
          {summary}
        </Text>
      </Pressable>
      {actions && (
        <View style={[styles.action, { borderTopColor: colors.divider }]}>
          {actions}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  content: {
    padding: spacing.md,
    gap: spacing.ms,
  },
  headline: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.ms },
  title: { ...typography.articleTitle, flex: 1 },
  action: {
    paddingHorizontal: spacing.ms,
    paddingVertical: spacing.xs,
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
