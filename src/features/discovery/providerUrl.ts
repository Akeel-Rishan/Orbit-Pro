export function hasUnsafeUrlCharacters(value: string): boolean {
  if (/[\s\\]|%(?![\da-f]{2})/i.test(value)) return true;
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code < 32 || code === 127) return true;
  }
  return false;
}

function validIpv4(value: string) {
  const parts = value.split('.');
  return (
    parts.length === 4 &&
    parts.every(part => /^(?:0|[1-9]\d{0,2})$/.test(part) && Number(part) < 256)
  );
}

function validIpv6(value: string) {
  const segments = value.split('::');
  if (segments.length > 2) return false;
  const groups = segments.flatMap(segment =>
    segment ? segment.split(':') : [],
  );
  const last = groups[groups.length - 1];
  const hasIpv4Tail = last?.includes('.');
  if (hasIpv4Tail && (!value.endsWith(last) || !validIpv4(last))) return false;
  const hexGroups = hasIpv4Tail ? groups.slice(0, -1) : groups;
  const count = hexGroups.length + (hasIpv4Tail ? 2 : 0);
  return (
    hexGroups.every(group => /^[\da-f]{1,4}$/i.test(group)) &&
    (segments.length === 2 ? count < 8 : count === 8)
  );
}

function validHostname(name: string) {
  if (name.startsWith('[')) return validIpv6(name.slice(1, -1));
  if (/^[\d.]+$/.test(name)) return validIpv4(name);
  return (
    name.length <= 253 &&
    name
      .split('.')
      .every(
        label =>
          label &&
          label.length <= 63 &&
          !label.startsWith('-') &&
          !label.endsWith('-'),
      )
  );
}

export function safeArticleUrl(value: unknown) {
  if (typeof value !== 'string' || hasUnsafeUrlCharacters(value)) {
    return undefined;
  }
  const authority = /^https?:\/\/([^/?#]+)/i.exec(value)?.[1];
  const host = /^([a-z\d\u00a1-\uffff.-]+|\[[a-f\d:.]+\])(?::(\d+))?$/i.exec(
    authority ?? '',
  );
  if (!host || (host[2] && (Number(host[2]) < 1 || Number(host[2]) > 65535))) {
    return undefined;
  }
  // The native URL shim parses the authority without validating its host.
  if (!validHostname(host[1].replace(/\.$/, ''))) return undefined;
  try {
    const url = new URL(
      value.replace(/^https?:/i, scheme => scheme.toLowerCase()),
    );
    // The authority pattern excludes user info. The native URL shim can
    // mistake an @ in an otherwise valid path for a username.
    return url.hostname ? value : undefined;
  } catch {
    return undefined;
  }
}
