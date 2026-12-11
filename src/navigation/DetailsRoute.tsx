import { useContext, useRef, useState, type ComponentRef } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../app/hooks';
import {
  discoveryApi,
  normalizeDiscoveryError,
  safeArticleUrl,
  type DiscoveryScope,
} from '../features/discovery';
import { selectSaved } from '../features/favourites';
import type { ContentId } from '../shared/contracts/contentId';
import { spacing, typography } from '../theme/tokens';
import { AppButton } from '../theme/ui/Actions';
import { ErrorState, LoadingState } from '../theme/ui/StatusViews';
import { useTheme } from '../theme/useTheme';
import { ArticleVisual, articleByline } from './ArticleVisual';
import { ArticleActions, LikesLibraryStatus } from './ArticleActions';
import { BrowserReturnContext } from './browserReturn';
import { lastUpdated, useDiscoveryRecovery } from './discoveryRecovery';
import { FavouriteControl, FavouriteLibraryStatus } from './FavouriteControls';
import { RouteFrame, RouteNotice, RouteText, RouteTitle } from './RouteFrame';
import { parseDetailsParams } from './routes';

export function DetailsRoute({
  params,
  scope,
  focused = false,
}: {
  params: unknown;
  scope?: DiscoveryScope;
  focused?: boolean;
}) {
  const id = parseDetailsParams(params);
  if (!id || !scope)
    return (
      <RouteFrame insideTabs>
        <ErrorState
          title="Article unavailable"
          description={
            id
              ? 'The news service is unavailable in this build.'
              : 'This article reference can’t be opened.'
          }
        />
      </RouteFrame>
    );
  return <ArticleDetails key={id} id={id} scope={scope} focused={focused} />;
}

function ArticleDetails({
  id,
  scope,
  focused,
}: {
  id: ContentId;
  scope: DiscoveryScope;
  focused: boolean;
}) {
  const saved = useAppSelector(state => selectSaved(state.favourites, id));
  const request = discoveryApi.endpoints.articleDetail.useQuery(
    { scope, id },
    { refetchOnMountOrArgChange: true },
  );
  const failure = normalizeDiscoveryError(request.error);
  const { offline, waiting, refresh } = useDiscoveryRecovery(
    request,
    focused,
    failure?.retryAt,
  );
  const missing = failure?.kind === 'notFound';
  const article = missing ? undefined : request.currentData;
  const { colors } = useTheme();
  const browserReturn = useContext(BrowserReturnContext);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const resume = browserReturn?.resume?.detail;
  const initialOffset = useRef(
    resume?.articleId === id ? resume.detailOffset : undefined,
  );
  const offset = useRef(0);
  const [openFailed, setOpenFailed] = useState(false);
  const url = safeArticleUrl(article?.sourceUrl);
  const transportFailed = failure?.kind === 'transport';
  const sourceOffline = offline || transportFailed;
  const byline = articleByline(article?.publisher, article?.publishedAt);
  const cached = article && (offline || request.isFetching || request.isError);
  const freshness = lastUpdated(request.fulfilledTimeStamp);
  const retry = {
    label: 'Retry',
    disabled: waiting,
    onPress: refresh,
  };

  function rememberPosition() {
    return browserReturn?.remember({
      articleId: id,
      detailOffset: offset.current,
    });
  }

  async function openSource() {
    if (!url || sourceOffline) return;
    const forget = rememberPosition();
    setOpenFailed(false);
    try {
      await Linking.openURL(url);
    } catch {
      forget?.();
      setOpenFailed(true);
    }
  }

  return (
    <RouteFrame
      insideTabs
      scrollProps={{
        ref: scroll,
        scrollEventThrottle: 16,
        onScroll: event => {
          offset.current = event.nativeEvent.contentOffset.y;
        },
        onContentSizeChange: () => {
          if (article && initialOffset.current !== undefined) {
            scroll.current?.scrollTo({
              y: initialOffset.current,
              animated: false,
            });
            initialOffset.current = undefined;
          }
        },
      }}
    >
      <RouteTitle requestFocus={focused && resume?.articleId !== id}>
        {article?.title ?? 'Article details'}
      </RouteTitle>
      {offline && !missing ? (
        <ErrorState
          title={article ? 'You’re offline' : 'Article unavailable offline'}
          description={
            waiting
              ? 'Please wait before retrying this article.'
              : article
              ? 'Showing the last successful copy of this article.'
              : 'This article needs a connection. Reconnect and retry, or go back.'
          }
          retry={{ ...retry, busy: request.isFetching }}
        />
      ) : request.isFetching ? (
        <LoadingState
          message={article ? 'Refreshing article…' : 'Loading article…'}
        />
      ) : missing ? (
        <ErrorState
          title="Article unavailable"
          description="The news service no longer returns this article."
          retry={retry}
        />
      ) : failure && failure.kind !== 'cancelled' ? (
        <ErrorState
          title={
            article
              ? 'Couldn’t refresh this article'
              : 'Couldn’t load this article'
          }
          description={
            waiting
              ? 'Please wait before trying again.'
              : transportFailed
              ? 'Check your connection and retry this article.'
              : 'Try loading this article again.'
          }
          retry={retry}
        />
      ) : null}
      {!article && saved && (
        <>
          <RouteText>{`Saved article ${id}`}</RouteText>
          <FavouriteLibraryStatus />
          <FavouriteControl articleId={id} />
        </>
      )}
      {article && (
        <>
          <View style={styles.lead}>
            {byline ? (
              <Text style={[typography.label, { color: colors.secondaryText }]}>
                {byline}
              </Text>
            ) : null}
            <Text style={[typography.caption, { color: colors.secondaryText }]}>
              Spaceflight News API / The Space Devs
            </Text>
          </View>
          {cached && (
            <RouteText>
              {freshness ? `Cached article · ${freshness}` : 'Cached article'}
            </RouteText>
          )}
          <ArticleVisual article={article} standalone />
          <View style={[styles.reading, { borderTopColor: colors.divider }]}>
            <Text
              accessibilityRole="header"
              style={[typography.heading, { color: colors.primaryText }]}
            >
              Publisher’s summary
            </Text>
            <RouteText>{article.summary ?? 'Summary unavailable'}</RouteText>
          </View>
          <FavouriteLibraryStatus />
          <LikesLibraryStatus />
          <ArticleActions
            key={article.id}
            article={article}
            rememberPosition={rememberPosition}
          />
          <AppButton
            label="Open original source in browser"
            icon="external-link"
            onPress={openSource}
            disabled={!url || sourceOffline}
          />
          {!url && (
            <RouteText>
              Source link unavailable. The publisher did not supply a valid web
              address.
            </RouteText>
          )}
          {url && sourceOffline && (
            <RouteText>
              Reconnect and retry the article to open its source.
            </RouteText>
          )}
          {openFailed && (
            <RouteNotice message="Couldn’t open the publisher’s website. Try opening the source again." />
          )}
        </>
      )}
    </RouteFrame>
  );
}

const styles = StyleSheet.create({
  lead: { gap: spacing.sm },
  reading: {
    gap: spacing.ms,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: spacing.lg,
  },
});
