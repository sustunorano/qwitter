import type { ClubCategory, ClubListItem } from './types';

export type ClubFilter = {
  keyword: string;
  category: ClubCategory | 'all';
  officialOnly: boolean;
};

export const DEFAULT_CLUB_FILTER: ClubFilter = { keyword: '', category: 'all', officialOnly: false };

/** 検索語を空白で分け、すべての語が「団体名・紹介文・活動場所」のどこかに含まれる団体を残す。 */
export function filterClubs(clubs: ClubListItem[], filter: ClubFilter): ClubListItem[] {
  const words = filter.keyword.toLowerCase().split(/\s+/).filter(Boolean);
  return clubs.filter((club) => {
    if (filter.category !== 'all' && club.category !== filter.category) return false;
    if (filter.officialOnly && club.officialStatus === 'none') return false;
    if (words.length === 0) return true;
    const haystack =
      `${club.name} ${club.summary} ${club.description ?? ''} ${club.location ?? ''}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
