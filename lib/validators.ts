import type { ValidationDetail } from "./api-response";
import type { PlayStatusType } from "@/types/gamevault";
import { slugify } from "./utils";

const VALID_PLAY_STATUS: PlayStatusType[] = [
  "BELUM_DIMAINKAN",
  "SEDANG_DIMAINKAN",
  "TAMAT",
];

export interface ValidatedGameInput {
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
  genreIds: string[];
}

export function validateGamePayload(raw: Record<string, unknown>): {
  data?: ValidatedGameInput;
  errors: ValidationDetail[];
} {
  const errors: ValidationDetail[] = [];

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (title.length < 2 || title.length > 140) {
    errors.push({ field: "title", issue: "Judul game wajib diisi (2-140 karakter)" });
  }

  const rawSlug = typeof raw.slug === "string" && raw.slug.trim() ? raw.slug.trim() : title;
  const slug = slugify(rawSlug);
  if (!slug) {
    errors.push({ field: "slug", issue: "Slug tidak valid" });
  }

  const description = typeof raw.description === "string" ? raw.description.trim() : "";
  if (description.length < 20) {
    errors.push({ field: "description", issue: "Deskripsi game minimal 20 karakter" });
  }

  const coverUrl = typeof raw.coverUrl === "string" ? raw.coverUrl.trim() : "";
  if (!coverUrl.startsWith("https://") && !coverUrl.startsWith("http://")) {
    errors.push({ field: "coverUrl", issue: "URL cover wajib diawali http:// atau https://" });
  }

  const releaseYearNum = Number(raw.releaseYear);
  const maxYear = new Date().getFullYear() + 3;
  if (!Number.isInteger(releaseYearNum) || releaseYearNum < 1970 || releaseYearNum > maxYear) {
    errors.push({
      field: "releaseYear",
      issue: `Tahun rilis harus berupa angka bulat antara 1970 dan ${maxYear}`,
    });
  }

  const developer = typeof raw.developer === "string" ? raw.developer.trim() : "";
  if (developer.length < 2) {
    errors.push({ field: "developer", issue: "Nama developer wajib diisi" });
  }

  const platforms =
    typeof raw.platforms === "string" && raw.platforms.trim()
      ? raw.platforms.trim()
      : "PC, PS5, Xbox Series X";

  const cheapSharkQuery =
    typeof raw.cheapSharkQuery === "string" && raw.cheapSharkQuery.trim()
      ? raw.cheapSharkQuery.trim()
      : title || null;

  const featured = Boolean(raw.featured);

  const publisherId = typeof raw.publisherId === "string" ? raw.publisherId.trim() : "";
  if (!publisherId) {
    errors.push({ field: "publisherId", issue: "Publisher wajib dipilih" });
  }

  const genreIds = Array.isArray(raw.genreIds)
    ? raw.genreIds.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
  if (genreIds.length === 0) {
    errors.push({ field: "genreIds", issue: "Pilih minimal 1 genre" });
  }

  if (errors.length > 0) {
    return { errors };
  }

  return {
    errors: [],
    data: {
      title,
      slug,
      description,
      coverUrl,
      releaseYear: releaseYearNum,
      developer,
      platforms,
      cheapSharkQuery,
      featured,
      publisherId,
      genreIds: Array.from(new Set(genreIds)),
    },
  };
}

export function validateGenrePayload(raw: Record<string, unknown>): {
  data?: { name: string; slug: string };
  errors: ValidationDetail[];
} {
  const errors: ValidationDetail[] = [];
  const name = typeof raw.name === "string" ? raw.name.trim() : "";

  if (name.length < 2 || name.length > 60) {
    errors.push({ field: "name", issue: "Nama genre wajib diisi (2-60 karakter)" });
  }

  const slug = slugify(typeof raw.slug === "string" && raw.slug.trim() ? raw.slug : name);
  if (!slug) {
    errors.push({ field: "slug", issue: "Slug genre tidak valid" });
  }

  if (errors.length > 0) return { errors };
  return { errors: [], data: { name, slug } };
}

export function validatePublisherPayload(raw: Record<string, unknown>): {
  data?: {
    name: string;
    slug: string;
    country: string;
    foundedYear: number | null;
    website: string | null;
  };
  errors: ValidationDetail[];
} {
  const errors: ValidationDetail[] = [];
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (name.length < 2 || name.length > 100) {
    errors.push({ field: "name", issue: "Nama publisher wajib diisi (2-100 karakter)" });
  }

  const country = typeof raw.country === "string" ? raw.country.trim() : "";
  if (country.length < 2) {
    errors.push({ field: "country", issue: "Negara asal publisher wajib diisi" });
  }

  let foundedYear: number | null = null;
  if (raw.foundedYear !== undefined && raw.foundedYear !== null && raw.foundedYear !== "") {
    const parsed = Number(raw.foundedYear);
    if (!Number.isInteger(parsed) || parsed < 1880 || parsed > new Date().getFullYear()) {
      errors.push({ field: "foundedYear", issue: "Tahun berdiri tidak valid" });
    } else {
      foundedYear = parsed;
    }
  }

  let website: string | null = null;
  if (typeof raw.website === "string" && raw.website.trim().length > 0) {
    const trimmed = raw.website.trim();
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      errors.push({ field: "website", issue: "Website harus diawali http:// atau https://" });
    } else {
      website = trimmed;
    }
  }

  const slug = slugify(typeof raw.slug === "string" && raw.slug.trim() ? raw.slug : name);
  if (!slug) {
    errors.push({ field: "slug", issue: "Slug publisher tidak valid" });
  }

  if (errors.length > 0) return { errors };
  return {
    errors: [],
    data: { name, slug, country, foundedYear, website },
  };
}

export function validateBacklogPayload(raw: Record<string, unknown>): {
  data?: {
    gameId: string;
    wishlisted: boolean;
    status: PlayStatusType;
    hoursPlayed: number;
    notes: string | null;
  };
  errors: ValidationDetail[];
} {
  const errors: ValidationDetail[] = [];

  const gameId = typeof raw.gameId === "string" ? raw.gameId.trim() : "";
  if (!gameId) {
    errors.push({ field: "gameId", issue: "ID game wajib diisi" });
  }

  const statusRaw =
    typeof raw.status === "string" ? (raw.status.trim() as PlayStatusType) : "BELUM_DIMAINKAN";
  if (!VALID_PLAY_STATUS.includes(statusRaw)) {
    errors.push({
      field: "status",
      issue: "Status harus salah satu dari BELUM_DIMAINKAN, SEDANG_DIMAINKAN, atau TAMAT",
    });
  }

  const wishlisted = raw.wishlisted === undefined ? true : Boolean(raw.wishlisted);

  const hoursPlayed = raw.hoursPlayed === undefined ? 0 : Number(raw.hoursPlayed);
  if (!Number.isFinite(hoursPlayed) || hoursPlayed < 0 || hoursPlayed > 20000) {
    errors.push({ field: "hoursPlayed", issue: "Jam bermain harus di antara 0 sampai 20000" });
  }

  const notes =
    typeof raw.notes === "string" && raw.notes.trim().length > 0
      ? raw.notes.trim().slice(0, 500)
      : null;

  if (errors.length > 0) return { errors };
  return {
    errors: [],
    data: {
      gameId,
      wishlisted,
      status: statusRaw,
      hoursPlayed: Math.round(hoursPlayed),
      notes,
    },
  };
}

export function validateReviewPayload(raw: Record<string, unknown>): {
  data?: {
    gameId: string;
    rating: number;
    title: string;
    content: string;
  };
  errors: ValidationDetail[];
} {
  const errors: ValidationDetail[] = [];

  const gameId = typeof raw.gameId === "string" ? raw.gameId.trim() : "";
  if (!gameId) {
    errors.push({ field: "gameId", issue: "ID game wajib diisi" });
  }

  const rating = Number(raw.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push({ field: "rating", issue: "Rating wajib berupa angka bulat 1 sampai 5" });
  }

  const title = typeof raw.title === "string" ? raw.title.trim() : "";
  if (title.length < 3 || title.length > 120) {
    errors.push({ field: "title", issue: "Judul ulasan wajib diisi (3-120 karakter)" });
  }

  const content = typeof raw.content === "string" ? raw.content.trim() : "";
  if (content.length < 10 || content.length > 1500) {
    errors.push({ field: "content", issue: "Isi ulasan wajib diisi (10-1500 karakter)" });
  }

  if (errors.length > 0) return { errors };
  return {
    errors: [],
    data: { gameId, rating, title, content },
  };
}
