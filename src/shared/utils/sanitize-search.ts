/**
 * Strips characters that have special meaning in PostgREST filter syntax.
 * Prevents filter injection via user-supplied search strings passed to
 * `.ilike()` or `.or()` query builders.
 *
 * Characters removed: % . ( ) * ,
 */
export function sanitizeSearch(input: string): string {
  return input.replace(/[%.,()*]/g, "");
}
