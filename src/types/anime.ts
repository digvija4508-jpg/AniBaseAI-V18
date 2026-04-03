export interface Anime {
  id: number;
  title: {
    romaji: string;
    english: string;
    native: string;
  };
  description: string;
  coverImage: {
    large: string;
    medium: string;
    color: string;
  };
  bannerImage: string | null;
  genres: string[];
  averageScore: number;
  episodes: number | null;
  status: string;
  seasonYear: number | null;
  trailer?: {
    id: string;
    site: string;
  } | null;
  externalLinks?: {
    url: string;
    site: string;
    icon: string | null;
  }[] | null;
  source?: string;
  externalUrl?: string;
}

export interface AnilistResponse {
  Page: {
    media: Anime[];
  };
}
