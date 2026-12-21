/**
 * A hero's stored data as a plain object. The production driver once wrote it as a JSON *string*, and later updates
 * (`data || jsonb_build_object(...)`) turned that into an array of the string and the added pieces, which showed up as a
 * hero with no name. New writes are real objects and the schema start repairs old rows; this reads any of the shapes.
 */
const KEYS = ['career', 'journal', 'growth', 'badges', 'world'];

const parse = (v: unknown): unknown => {
  if (typeof v !== 'string') return v;
  try {
    return JSON.parse(v);
  } catch {
    return v;
  }
};

export function heroData(raw: unknown): Record<string, unknown> {
  let value = parse(raw);
  if (Array.isArray(value)) {
    const [first, ...rest] = value.map(parse);
    value = Object.assign({}, first && typeof first === 'object' ? first : {}, ...rest.filter((p) => p && typeof p === 'object'));
  }
  const out: Record<string, unknown> = value && typeof value === 'object' ? { ...(value as object) } : {};
  for (const k of KEYS) if (k in out) out[k] = parse(out[k]);
  const career = out.career;
  if (career && typeof career === 'object') out.career = Object.fromEntries(Object.entries(career).map(([g, v]) => [g, parse(v)]));
  return out;
}
