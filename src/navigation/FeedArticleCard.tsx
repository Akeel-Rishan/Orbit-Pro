import { useState, type ComponentRef } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Article } from '../features/discovery';
import { FeatherIcon } from '../theme/FeatherIcon';
import { radius, spacing, typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';

const articleDate = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function FeedArticleCard({
  article,
  permittedImageUrl,
  onOpen,
  cardRef,
}: {
  article: Article;
  permittedImageUrl?: string;
  onOpen: () => void;
  cardRef?: (view: ComponentRef<typeof Pressable> | null) => void;
}) {
  const { colors } = useTheme();
  const [failedUrl, setFailedUrl] = useState<string>();
  const [focused, setFocused] = useState(false);
  const showImage = Boolean(
    permittedImageUrl && permittedImageUrl !== failedUrl,
  );
  const metadata = [
    article.publisher,
    article.publishedAt && articleDate.format(new Date(article.publishedAt)),
  ].filter(Boolean);
  const summary = article.summary ?? 'Summary unavailable';

  return (
    <Pressable
      ref={cardRef}
      accessibilityRole="button"
      accessibilityLabel={[
        `Open article ${article.title}`,
        ...metadata,
        summary,
      ].join('. ')}
      onPress={onOpen}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: focused || pressed ? colors.focus : colors.border,
        },
      ]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.visual, { backgroundColor: colors.background }]}
      >
        {showImage ? (
          <Image
            testID="feed-article-image"
            source={{ uri: permittedImageUrl }}
            style={styles.image}
            onError={() => setFailedUrl(permittedImageUrl)}
          />
        ) : (
          <View testID="feed-article-image-fallback">
            <FeatherIcon name="image" size="lg" color="secondaryText" />
          </View>
        )}
      </View>
      {metadata.length > 0 && (
        <Text style={[typography.caption, { color: colors.secondaryText }]}>
          {metadata.join(' · ')}
        </Text>
      )}
      <Text style={[typography.heading, { color: colors.primaryText }]}>
        {article.title}
      </Text>
      <Text style={[typography.body, { color: colors.secondaryText }]}>
        {summary}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderWidth: 1,
    borderRadius: radius.lg,
    gap: spacing.sm,
  },
  visual: {
    height: 96,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
});
