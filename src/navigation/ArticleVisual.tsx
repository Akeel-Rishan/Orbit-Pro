import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import type { Article } from '../features/discovery';
import { radius, spacing, themes, typography } from '../theme/tokens';
import { useTheme } from '../theme/useTheme';
import { approvedArticleImage } from './approvedArticleImages';

const fallbackPhoto = require('../theme/assets/apollo11-moon.jpg');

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
  const image = approvedArticleImage(article);
  return (
    <ArticlePhoto
      key={image?.url ?? article.id}
      image={image}
      standalone={standalone}
    />
  );
}

function ArticlePhoto({
  image,
  standalone,
}: {
  image: ReturnType<typeof approvedArticleImage>;
  standalone: boolean;
}) {
  const { colors } = useTheme();
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>(
    'loading',
  );
  const loaded = image !== undefined && status === 'loaded';
  return (
    <View style={styles.photoGroup}>
      <View
        style={[
          styles.visual,
          image
            ? { aspectRatio: image.aspectRatio }
            : standalone
            ? styles.detailPlaceholder
            : styles.placeholder,
          {
            backgroundColor: loaded
              ? colors.background
              : themes.dark.colors.background,
          },
        ]}
      >
        {!loaded && (
          <Image
            testID="feed-article-image-fallback"
            source={fallbackPhoto}
            style={styles.image}
            resizeMode="contain"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          />
        )}
        {image && status !== 'failed' && (
          <Image
            testID="feed-article-image"
            source={{ uri: image.url }}
            style={[styles.image, !loaded && styles.loading]}
            resizeMode="contain"
            accessible={standalone && loaded}
            accessibilityRole="image"
            accessibilityLabel={image.description}
            accessibilityElementsHidden={!loaded}
            importantForAccessibility={loaded ? 'auto' : 'no-hide-descendants'}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('failed')}
          />
        )}
      </View>
      <Text style={[typography.caption, { color: colors.secondaryText }]}>
        {loaded ? image.credit : 'Illustrative photo · NASA Apollo 11'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  visual: {
    borderRadius: radius.md,
    overflow: 'hidden',
    maxHeight: 320,
  },
  placeholder: { height: 112 },
  detailPlaceholder: { height: 160 },
  photoGroup: { gap: spacing.xs },
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  loading: { opacity: 0 },
});
