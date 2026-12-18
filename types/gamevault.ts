export type PlayStatusType = "BELUM_DIMAINKAN" | "SEDANG_DIMAINKAN" | "TAMAT";

export interface GenreDto {
  id: string;
  name: string;
  slug: string;
}

export interface PublisherDto {
  id: string;
  name: string;
  slug: string;
  country: string;
  foundedYear: number | null;
  website: string | null;
  _count?: {
    games: number;
  };
}

export interface ReviewDto {
  id: string;
  userId: string;
  gameId: string;
  rating: number;
  title: string;
  content: string;
  createdAt: string;
  user?: {
    id: string;
    name: string;
  };
  game?: {
    id: string;
    title: string;
    slug: string;
  };
}

export interface GameDto {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverUrl: string;
  releaseYear: number;
  developer: string;
  platforms: string;
  cheapSharkQuery: string | null;
  featured: boolean;
  publisherId: string;
  publisher: {
    id: string;
    name: string;
    slug: string;
    country: string;
  };
  genres: GenreDto[];
  averageRating: number | null;
  reviewCount: number;
}

export interface BacklogDto {
  id: string;
  userId: string;
  gameId: string;
  wishlisted: boolean;
  status: PlayStatusType;
  hoursPlayed: number;
  notes: string | null;
  updatedAt: string;
  game: {
    id: string;
    title: string;
    slug: string;
    coverUrl: string;
    releaseYear: number;
    developer: string;
    genres: GenreDto[];
  };
}

export interface CheapSharkDealDto {
  dealID: string;
  title: string;
  storeName: string;
  salePrice: string;
  normalPrice: string;
  savingsPercent: number;
  thumb: string;
  dealUrl: string;
}

export interface ApiEnvelope<T> {
  message: string;
  data: T;
  meta: {
    timestamp: string;
    version: string;
  };
}

export interface ApiErrorEnvelope {
  error: {
    message: string;
    traceId: string;
    details: Array<{
      field: string;
      issue: string;
    }>;
  };
}
