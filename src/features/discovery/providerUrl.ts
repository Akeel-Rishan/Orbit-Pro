export function hasUnsafeUrlCharacters(value: string): boolean {
  if (/[\s\\]|%(?![\da-f]{2})/i.test(value)) return true;
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code < 32 || code === 127) return true;
  }
  return false;
}
