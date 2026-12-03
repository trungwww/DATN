function normalizeForComparison(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

export function normalizeKnowledgeAreas(values: unknown): string[] {
  if (!Array.isArray(values)) return [];

  const areas: string[] = [];
  const seen = new Set<string>();
  for (const value of values) {
    if (typeof value !== 'string') continue;
    const trimmed = value.trim().replace(/\s+/g, ' ');
    const normalized = normalizeForComparison(trimmed);
    if (!trimmed || seen.has(normalized)) continue;
    seen.add(normalized);
    areas.push(trimmed);
  }
  return areas;
}

export function appendKnowledgeArea(areas: string[], value: string): string[] {
  const trimmed = value.trim().replace(/\s+/g, ' ');
  if (
    !trimmed ||
    areas.some((area) => normalizeForComparison(area) === normalizeForComparison(trimmed))
  ) {
    return areas;
  }
  return [...areas, trimmed];
}

export function removeKnowledgeAreaAt(areas: string[], index: number): string[] {
  if (areas.length <= 1 || index < 0 || index >= areas.length) {
    return areas;
  }
  return areas.filter((_, areaIndex) => areaIndex !== index);
}
