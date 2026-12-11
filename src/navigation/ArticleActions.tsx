import { useContext, useState } from 'react';
import { Platform, Share, StyleSheet, View } from 'react-native';
import { useAppSelector } from '../app/hooks';
import { safeArticleUrl, type Article } from '../features/discovery';
import {
  LikesContext,
  selectFavouriteOperation,
  selectSaved,
} from '../features/favourites';
import { spacing } from '../theme/tokens';
import { AppButton } from '../theme/ui/Actions';
import { minimumTouchTarget } from '../theme/ui/controlMetrics';
import { ErrorState } from '../theme/ui/StatusViews';
import { FavouriteControl } from './FavouriteControls';
import { RouteNotice } from './RouteFrame';

export function LikesLibraryStatus() {
  const actions = useContext(LikesContext)?.actions();
  const status = useAppSelector(state => state.likes.status);
  if (!actions || status !== 'recovery') return null;
  return (
    <ErrorState
      title="Couldn’t load likes"
      retry={{ label: 'Retry likes', onPress: actions.retryRead }}
    />
  );
}

export function ArticleActions({
  article,
  rememberPosition,
}: {
  article: Article;
  rememberPosition?: () => (() => void) | undefined;
}) {
  const { id, title } = article;
  const likes = useContext(LikesContext)?.actions();
  const liked = useAppSelector(state => selectSaved(state.likes, id));
  const likeStatus = useAppSelector(state => state.likes.status);
  const likeOperation = useAppSelector(state =>
    selectFavouriteOperation(state.likes, id),
  );
  const url = safeArticleUrl(article.sourceUrl);
  const [shareFailed, setShareFailed] = useState(false);

  async function share() {
    if (!url) return;
    const forget = rememberPosition?.();
    setShareFailed(false);
    try {
      await Share.share(
        Platform.OS === 'ios'
          ? { message: title, url }
          : { title, message: `${title}\n${url}` },
      );
    } catch {
      forget?.();
      setShareFailed(true);
    }
  }

  return (
    <>
      <FavouriteControl
        articleId={id}
        articleTitle={title}
        renderActions={save => (
          <View style={styles.row}>
            <View style={styles.item}>
              <AppButton
                label={liked ? 'Liked' : 'Like'}
                accessibilityLabel={liked ? 'Unlike article' : 'Like article'}
                accessibilityHint={title}
                selected={liked}
                icon="heart"
                tone="quiet"
                disabled={!likes || likeStatus !== 'ready'}
                busy={likeOperation?.status === 'pending'}
                onPress={() => {
                  if (likeOperation?.status === 'failed')
                    likes?.retryWrite(id, likeOperation.sequence);
                  else likes?.setSaved(id, !liked);
                }}
              />
            </View>
            <View style={styles.item}>
              <AppButton
                label="Share"
                accessibilityLabel="Share article"
                accessibilityHint={url ? title : 'Publisher link unavailable'}
                icon="share-2"
                tone="quiet"
                disabled={!url}
                onPress={share}
              />
            </View>
            {save && <View style={styles.item}>{save}</View>}
          </View>
        )}
      />
      {likeOperation?.status === 'failed' && (
        <RouteNotice message="Couldn’t update this like. Tap the heart to retry." />
      )}
      {shareFailed && (
        <RouteNotice message="Couldn’t open sharing. Try Share again." />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  item: { flex: 1, minWidth: minimumTouchTarget },
});
