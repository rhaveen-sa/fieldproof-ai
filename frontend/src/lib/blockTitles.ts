/**
 * Reonic's schema has two blocks with the same title ("Step 1 - Grid operator registration"),
 * one for the PV system and one for the heat pump. On screen that looks like a bug.
 * This keeps unique titles as they are and adds the first section name to repeated ones,
 * for example "Step 1 - Grid operator registration (PV system)". The schema data is not changed.
 */
export function uniqueBlockTitles(blocks: { id: string; title: string; segments: { title?: string }[] }[]): Map<string, string> {
  const count = new Map<string, number>();
  for (const b of blocks) count.set(b.title, (count.get(b.title) ?? 0) + 1);

  const titles = new Map<string, string>();
  const used = new Set<string>();
  for (const b of blocks) {
    let title = b.title;
    if ((count.get(b.title) ?? 0) > 1) {
      const segment = b.segments[0]?.title?.trim();
      title = segment ? `${b.title} (${segment})` : b.title;
    }
    // Last guard: never show the same title twice, even if the section names match too.
    let n = 2;
    const base = title;
    while (used.has(title)) title = `${base} (${n++})`;
    used.add(title);
    titles.set(b.id, title);
  }
  return titles;
}
