declare const contentIdBrand: unique symbol;

export type ContentId = string & { readonly [contentIdBrand]: true };

export function isAcademicContentId(value: unknown): value is ContentId {
  if (typeof value !== 'string' || !/^snapi:[1-9][0-9]*$/.test(value)) {
    return false;
  }

  const decimal = value.slice('snapi:'.length);
  const id = Number(decimal);
  return Number.isSafeInteger(id) && String(id) === decimal;
}
