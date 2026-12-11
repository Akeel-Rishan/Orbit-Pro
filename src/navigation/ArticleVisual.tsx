import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Article } from '../features/discovery';
import { FeatherIcon } from '../theme/FeatherIcon';
import { radius, spacing, typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { approvedArticleImage } from './approvedArticleImages';

const articleDate = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function articleByline(publisher?: string, date?: string) {
  return [publisher, date && articleDate.format(new Date(date))]
    .filter(Boolean)
    .join(' · ');
}

export function ArticleVisual({
  article,
  standalone = false,
}: {
  article: Article;
  standalone?: boolean;
}) {
  const { colors } = useTheme();
  const [failedUrl, setFailedUrl] = useState<string>();
  const image = approvedArticleImage(article);
  if (image && image.url !== failedUrl) {
    return (
      <View style={styles.photoGroup}>
        <View
          style={[
            styles.visual,
            styles.photo,
            {
              backgroundColor: colors.background,
              aspectRatio: image.aspectRatio,
            },
          ]}
        >
          <Image
            key={image.url}
            testID="feed-article-image"
            source={{ uri: image.url }}
            style={styles.image}
            resizeMode="contain"
            accessible={standalone}
            accessibilityRole="image"
            accessibilityLabel={image.description}
            onError={() => setFailedUrl(image.url)}
          />
        </View>
        <Text style={[typography.caption, { color: colors.secondaryText }]}>
          {image.credit}
        </Text>
      </View>
    );
  }
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.visual,
        standalone ? styles.detailPlaceholder : styles.placeholder,
        { backgroundColor: colors.field, borderColor: colors.divider },
      ]}
    >
      <View testID="feed-article-image-fallback">
        <FeatherIcon
          name="image"
          size={standalone ? 'md' : 'sm'}
          color="secondaryText"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  visual: {
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  placeholder: {
    height: 48,
    alignItems: 'flex-start',
    paddingStart: spacing.ms,
    borderWidth: StyleSheet.hairlineWidth,
  },
  detailPlaceholder: { height: 80, borderWidth: StyleSheet.hairlineWidth },
  photo: { maxHeight: 320 },
  photoGroup: { gap: spacing.xs },
  image: { width: '100%', height: '100%' },
});
