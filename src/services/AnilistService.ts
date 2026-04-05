import { request, gql } from 'graphql-request';
import type { AnilistResponse, Anime } from '../types/anime';

const ANILIST_URL = 'https://graphql.anilist.co';

const SEARCH_QUERY = gql`
  query ($search: String, $genre: String, $tag: String, $isAdult: Boolean) {
    Page(page: 1, perPage: 12) {
      media(search: $search, genre: $genre, tag: $tag, type: ANIME, sort: POPULARITY_DESC, isAdult: $isAdult) {
        id
        title {
          romaji
          english
          native
        }
        description
        coverImage {
          large
          medium
          color
        }
        bannerImage
        genres
        averageScore
        episodes
        status
        seasonYear
        trailer {
          id
          site
        }
        externalLinks {
          url
          site
          icon
        }
      }
    }
  }
`;

export const searchAnime = async (variables: { search?: string; genre?: string; tag?: string; isAdult?: boolean }): Promise<Anime[]> => {
  try {
    const data = await request<AnilistResponse>(ANILIST_URL, SEARCH_QUERY, { ...variables, isAdult: variables.isAdult ?? false });
    return data.Page.media;
  } catch (error) {
    console.error('Error fetching anime from AniList:', error);
    return [];
  }
};

export const searchAnimeBulk = async (variables: { 
  search?: string; 
  genres?: string[]; 
  tags?: string[]; 
  isAdult?: boolean;
  perPage?: number;
}): Promise<Anime[]> => {
  const BULK_QUERY = gql`
    query ($search: String, $genres: [String], $tags: [String], $isAdult: Boolean, $perPage: Int) {
      Page(page: 1, perPage: $perPage) {
        media(search: $search, genre_in: $genres, tag_in: $tags, type: ANIME, sort: POPULARITY_DESC, isAdult: $isAdult) {
          id
          title { romaji english native }
          description
          coverImage { large medium color }
          bannerImage
          genres
          averageScore
          episodes
          status
          seasonYear
          trailer { id site }
          externalLinks { url site icon }
        }
      }
    }
  `;
  try {
    const data = await request<AnilistResponse>(ANILIST_URL, BULK_QUERY, { 
      ...variables, 
      perPage: variables.perPage ?? 50,
      isAdult: variables.isAdult ?? false 
    });
    return data.Page.media;
  } catch (error) {
    console.error('Error fetching bulk anime from AniList:', error);
    return [];
  }
};


export const getAnimeByTitle = async (title: string, isAdult: boolean = false): Promise<Anime | null> => {
  const cleanTitle = title
    .replace(/\*\*|__/g, '')
    .split(/[-–—:(]/)[0]
    .trim();

  if (!cleanTitle) return null;

  try {
    // 1. Try AniList Search (with adult filter)
    const results = await searchAnime({ search: cleanTitle, isAdult });
    if (results.length > 0) {
      const bestMatch = results.find(r => {
        const rTitle = (r.title.english || r.title.romaji || '').toLowerCase();
        const target = cleanTitle.toLowerCase();
        return rTitle.includes(target) || target.includes(rTitle);
      });
      if (bestMatch) return bestMatch;
      // If adult mode and no string match, take first result (adult titles often have Japanese-only names)
      if (isAdult) return results[0];
    }

    // 2. Try Jikan (MAL) Fallback with adult rating filter
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log(`AniList missed "${cleanTitle}", trying Jikan fallback...`);
    const jikanData = await fetchFromJikan(cleanTitle, isAdult);
    if (jikanData) return jikanData;

    // 3. Try Kitsu Fallback (especially good for adult titles)
    if (isAdult) {
      console.log(`Jikan missed "${cleanTitle}", trying Kitsu fallback...`);
      const kitsuData = await fetchFromKitsu(cleanTitle);
      if (kitsuData) return kitsuData;
    }

    return null;
  } catch (error) {
    console.error(`Error fetching anime by title "${title}":`, error);
    return null;
  }
};

const fetchFromJikan = async (title: string, isAdult: boolean = false): Promise<Anime | null> => {
  try {
    const ratingParam = isAdult ? '&rating=rx' : '';
    const response = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(title)}&limit=3${ratingParam}`);
    const { data } = await response.json();
    if (!data || data.length === 0) return null;

    const mal = data[0];
    return mapJikanToAnime(mal);
  } catch (err) {
    console.error('Jikan Fallback Error:', err);
    return null;
  }
};

const fetchFromKitsu = async (title: string): Promise<Anime | null> => {
  try {
    const response = await fetch(
      `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(title)}&page[limit]=3&filter[nsfw]=true`,
      { headers: { 'Accept': 'application/vnd.api+json' } }
    );
    const json = await response.json();
    if (!json.data || json.data.length === 0) return null;

    const k = json.data[0].attributes;
    return {
      id: parseInt(json.data[0].id) + 900000, // Offset to avoid ID collisions with AniList/MAL
      title: {
        romaji: k.titles?.en_jp || k.canonicalTitle || title,
        english: k.titles?.en || k.canonicalTitle || title,
        native: k.titles?.ja_jp || k.canonicalTitle || title
      },
      description: k.synopsis || 'No description available.',
      coverImage: {
        large: k.posterImage?.large || k.posterImage?.original || '',
        medium: k.posterImage?.medium || '',
        color: '#e11d48'
      },
      bannerImage: k.coverImage?.large || k.posterImage?.large || '',
      genres: [],
      averageScore: k.averageRating ? parseFloat(k.averageRating) : 0,
      episodes: k.episodeCount || 0,
      status: k.status === 'finished' ? 'FINISHED' : k.status === 'current' ? 'RELEASING' : k.status || 'Unknown',
      seasonYear: k.startDate ? parseInt(k.startDate.split('-')[0]) : 0,
      trailer: k.youtubeVideoId ? { id: k.youtubeVideoId, site: 'youtube' } : undefined,
      externalLinks: []
    };
  } catch (err) {
    console.error('Kitsu Fallback Error:', err);
    return null;
  }
};

const mapJikanToAnime = (mal: any): Anime => ({
  id: mal.mal_id,
  title: {
    romaji: mal.title,
    english: mal.title_english || mal.title,
    native: mal.title_japanese || mal.title
  },
  description: mal.synopsis || '',
  coverImage: {
    large: mal.images.jpg.large_image_url || mal.images.jpg.image_url,
    medium: mal.images.jpg.image_url,
    color: '#3b82f6'
  },
  bannerImage: mal.images.jpg.large_image_url || '',
  genres: mal.genres?.map((g: any) => g.name) || [],
  averageScore: (mal.score || 0) * 10,
  episodes: mal.episodes || 0,
  status: mal.status || 'Finished',
  seasonYear: mal.year || new Date().getFullYear(),
  trailer: mal.trailer?.youtube_id ? { id: mal.trailer.youtube_id, site: 'youtube' } : undefined,
  externalLinks: mal.streaming?.map((s: any) => ({ url: s.url, site: s.name, icon: '' })) || []
});

export const getAnimeById = async (id: number): Promise<Anime | null> => {
  const query = gql`
    query ($id: Int) {
      Media(id: $id, type: ANIME) {
        id
        title { romaji english native }
        description
        coverImage { large medium color }
        bannerImage
        genres
        averageScore
        episodes
        status
        seasonYear
        trailer { id site }
        externalLinks { url site icon }
      }
    }
  `;
  try {
    const data = await request<{ Media: Anime }>(ANILIST_URL, query, { id });
    return data.Media;
  } catch (error) {
    console.error(`Error fetching anime by ID ${id}:`, error);
    return null;
  }
};

export const getTrending = async (): Promise<Anime[]> => {
  const query = gql`
    query {
      Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
          id
          title { romaji english native }
          description
          coverImage { large medium color }
          bannerImage
          genres
          averageScore
          episodes
          status
          seasonYear
          trailer { id site }
          externalLinks { url site icon }
        }
      }
    }
  `;
  try {
    const data = await request<AnilistResponse>(ANILIST_URL, query);
    return data.Page.media;
  } catch (error) {
    console.error('Error fetching trending:', error);
    return [];
  }
};

export const getCurrentSeason = async (): Promise<Anime[]> => {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();
  const season = month < 3 ? 'WINTER' : month < 6 ? 'SPRING' : month < 9 ? 'SUMMER' : 'FALL';

  const query = gql`
    query ($season: MediaSeason, $seasonYear: Int) {
      Page(page: 1, perPage: 12) {
        media(type: ANIME, season: $season, seasonYear: $seasonYear, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) {
          id
          title { romaji english native }
          description
          coverImage { large medium color }
          bannerImage
          genres
          averageScore
          episodes
          status
          seasonYear
          trailer { id site }
          externalLinks { url site icon }
        }
      }
    }
  `;
  try {
    const data = await request<AnilistResponse>(ANILIST_URL, query, { season, seasonYear: year });
    return data.Page.media;
  } catch (error) {
    console.error('Error fetching current season:', error);
    return [];
  }
};

export const getTopRated = async (): Promise<Anime[]> => {
  const query = gql`
    query {
      Page(page: 1, perPage: 12) {
        media(type: ANIME, sort: SCORE_DESC, status_in: [FINISHED, RELEASING], isAdult: false) {
          id
          title { romaji english native }
          description
          coverImage { large medium color }
          bannerImage
          genres
          averageScore
          episodes
          status
          seasonYear
          trailer { id site }
          externalLinks { url site icon }
        }
      }
    }
  `;
  try {
    const data = await request<AnilistResponse>(ANILIST_URL, query);
    return data.Page.media;
  } catch (error) {
    console.error('Error fetching top rated:', error);
    return [];
  }
};
