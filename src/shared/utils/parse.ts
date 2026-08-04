import type { ZodType } from "zod";

export function parseOrThrow<T>(
  schema: ZodType<T>,
  data: unknown,
  fallback: string,
): T {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? fallback);
  }
  return parsed.data;
}
