import { useContext, type ReactNode } from 'react';
import { Text } from 'react-native';
import { useAppSelector } from '../app/hooks';
import {
  FavouritesContext,
  selectFavouriteOperation,
  selectSaved,
} from '../features/favourites';
import type { ContentId } from '../shared/contracts/contentId';
import { typography } from '../theme/tokens';
import { AppButton } from '../theme/ui/Actions';
import { ErrorState, LoadingState } from '../theme/ui/StatusViews';
import { useTheme } from '../theme/useTheme';

export function FavouriteLibraryStatus() {
  const actions = useContext(FavouritesContext)?.actions();
  const status = useAppSelector(state => state.favourites.status);
  const problem = useAppSelector(state => state.favourites.problem);
  if (!actions) return null;
  if (status === 'inactive' || status === 'loading')
    return <LoadingState message="Loading saved articles…" />;
  if (status !== 'recovery') return null;
  return (
    <ErrorState
      title="Couldn’t load saved articles"
      description={
        problem === 'unsupportedVersion'
          ? 'Open your saved articles with a compatible version of Orbit Pro.'
          : 'Retry reading your library before changing saved articles.'
      }
      retry={{ label: 'Retry saved articles', onPress: actions.retryRead }}
    />
  );
}

export function FavouriteControl({
  articleId,
  articleTitle,
  removeOnlyName,
  renderActions,
}: {
  articleId: ContentId;
  articleTitle?: string;
  removeOnlyName?: string;
  renderActions?: (save: ReactNode) => ReactNode;
}) {
  const controller = useContext(FavouritesContext);
  const actions = controller?.actions();
  const status = useAppSelector(state => state.favourites.status);
  const saved = useAppSelector(state =>
    selectSaved(state.favourites, articleId),
  );
  const operation = useAppSelector(state =>
    selectFavouriteOperation(state.favourites, articleId),
  );
  const { colors } = useTheme();
  if (!controller) return renderActions?.(null) ?? null;
  const pending = operation?.status === 'pending';
  const desired = removeOnlyName
    ? false
    : !(pending ? operation.desired : saved);
  const label = desired ? 'Save to favourites' : 'Remove from favourites';
  const save = (
    <AppButton
      label={renderActions ? (saved ? 'Saved' : 'Save') : label}
      tone={renderActions ? 'quiet' : 'secondary'}
      selected={renderActions ? saved : undefined}
      icon={renderActions || desired ? 'bookmark' : 'minus-circle'}
      accessibilityLabel={
        removeOnlyName ? `Remove ${removeOnlyName} from favourites` : label
      }
      accessibilityHint={articleTitle}
      disabled={status !== 'ready'}
      busy={Boolean(removeOnlyName && pending)}
      onPress={() => actions?.setSaved(articleId, desired)}
    />
  );
  return (
    <>
      {renderActions?.(save)}
      {saved && (
        <Text style={[typography.caption, { color: colors.secondaryText }]}>
          {status === 'recovery'
            ? 'Last confirmed saved state'
            : 'Saved on this device'}
        </Text>
      )}
      {pending && (
        <Text
          accessibilityLiveRegion="polite"
          style={[typography.caption, { color: colors.secondaryText }]}
        >
          {operation.desired ? 'Saving…' : 'Removing…'}
        </Text>
      )}
      {!renderActions && save}
      {operation?.status === 'failed' && (
        <ErrorState
          title={
            operation.desired
              ? 'Couldn’t save this article'
              : 'Couldn’t remove this article'
          }
          retry={{
            label: operation.desired ? 'Retry save' : 'Retry removal',
            onPress: () => actions?.retryWrite(articleId, operation.sequence),
          }}
        />
      )}
    </>
  );
}
