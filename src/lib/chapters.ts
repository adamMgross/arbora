export interface ChapterGroup {
  heading?: string | undefined;
  open: Array<{ id: string }>;
}

export interface Named {
  id: string;
  heading: string;
}

export interface Place {
  page: Named;
  next?: string | undefined;
}

/** Where each chapter sits: the page it belongs to and the chapter that follows it. */
export function chapterPlaces(
  pages: Array<Named & { chapters?: ChapterGroup[] | undefined }>,
  chapterIds: string[],
): Map<string, Place> {
  const places = new Map<string, Place>();
  for (const { id, heading, chapters = [] } of pages) {
    const ids = chapters.flatMap((group) => group.open.map((chapter) => chapter.id));
    ids.forEach((chapter, i) => {
      if (!chapter.startsWith(`${id}-`))
        throw new Error(`Chapter "${chapter}" is listed on "${id}" but not named for it`);
      if (places.has(chapter)) throw new Error(`Chapter "${chapter}" is listed twice`);
      places.set(chapter, { page: { id, heading }, next: ids[i + 1] });
    });
  }
  const lost = chapterIds.filter((id) => !places.has(id));
  if (lost.length > 0) throw new Error(`No page opens these chapters: ${lost.join(', ')}`);
  return places;
}
