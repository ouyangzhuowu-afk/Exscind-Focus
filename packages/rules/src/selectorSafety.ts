/**
 * Declarative selector gate. Rules may only carry static CSS selectors:
 * no `@import`, `url()`, expressions, or markup.
 */

const UNSAFE =
  /@|url\s*\(|javascript:|expression\s*\(|\/\*|\*\/|[{};]|<|\\/i;

export function assertSafeSelector(selector: string): void {
  if (selector.length === 0 || selector.trim() !== selector) {
    throw new Error(`Empty or padded selector: ${JSON.stringify(selector)}`);
  }
  if (UNSAFE.test(selector)) {
    throw new Error(`Unsafe selector: ${selector}`);
  }
  if (selector.includes("::") && !selector.endsWith("::placeholder")) {
    throw new Error(`Unsupported pseudo-element: ${selector}`);
  }
}

export function assertSafeRoutePattern(pattern: string): RegExp {
  if (pattern.length === 0 || pattern.length > 200) {
    throw new Error(`Invalid route pattern: ${pattern}`);
  }
  if (/[<>@]|url\s*\(|javascript:/i.test(pattern)) {
    throw new Error(`Unsafe route pattern: ${pattern}`);
  }
  return new RegExp(pattern);
}
