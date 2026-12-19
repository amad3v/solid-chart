/** Whether `value` is an array or an object with the plain `Object` prototype (or none): what a Solid store wraps. */
function isPlain(value: unknown): value is Record<PropertyKey, unknown> {
  if (typeof value !== 'object' || value === null) return false;
  if (Array.isArray(value)) return true;
  const proto: unknown = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * A deep copy of the plain objects and arrays in `value`, for Chart.js to own and write to. Other values (functions,
 * dates, typed arrays, class instances) are kept as they are.
 *
 * It reads every key on the way, so a computation that calls it on a store re-runs when any nested value changes, or a
 * key is added or removed.
 */
export function snapshot<T>(value: T): T {
  const copies = new Map<unknown, unknown>();
  const copy = (node: unknown): unknown => {
    if (!isPlain(node)) return node;
    const seen = copies.get(node);
    if (seen) return seen;

    const out = (Array.isArray(node) ? [] : {}) as Record<PropertyKey, unknown>;
    copies.set(node, out);
    for (const key of Object.keys(node)) out[key] = copy(node[key]);
    return out;
  };
  return copy(value) as T;
}
