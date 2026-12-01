const contentOrigin = 'https://api.spaceflightnewsapi.net';
const contentPath = '/v4';

export const publicContentBaseUrl = contentOrigin + contentPath;

export type ConfigFailureReason =
  | 'build-mismatch'
  | 'content-endpoint'
  | 'auth-endpoint'
  | 'commercial-unconfigured';

export type ConfigFailure = { ok: false; reason: ConfigFailureReason };

export function isApprovedEndpoint(
  value: unknown,
  origin: string,
  basePath: string,
): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      url.origin === origin &&
      url.pathname === basePath &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      // Use one spelling across the React Native and WHATWG URL implementations.
      value === origin + (basePath === '/' ? '' : basePath)
    );
  } catch {
    return false;
  }
}

export function validatePublicContent(baseUrl: unknown) {
  if (isApprovedEndpoint(baseUrl, contentOrigin, contentPath)) {
    return { provider: 'snapi', baseUrl } as const;
  }
}
