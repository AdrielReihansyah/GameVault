import { describe, expect, it } from "vitest";
import {
  validateBacklogPayload,
  validateGamePayload,
  validateGenrePayload,
  validatePublisherPayload,
  validateReviewPayload,
} from "@/lib/validators";
import { formatPlayStatus, formatUsdPrice, slugify } from "@/lib/utils";
import { apiError, apiSuccess } from "@/lib/api-response";

describe("GameVault Server Validators & Helpers", () => {
  it("normalizes slugs cleanly and strips unsafe punctuation", () => {
    expect(slugify("  Baldur's Gate 3: Deluxe!! ")).toBe("baldurs-gate-3-deluxe");
    expect(formatPlayStatus("SEDANG_DIMAINKAN")).toBe("Sedang dimainkan");
    expect(formatUsdPrice("14.9")).toBe("$14.90");
  });

  it("accepts a valid game payload and deduplicates many-to-many genre IDs", () => {
    const result = validateGamePayload({
      title: "Chrono Trigger",
      description: "Perjalanan lintas waktu klasik dengan sistem pertarungan Active Time Battle.",
      coverUrl: "https://cdn.cloudflare.steamstatic.com/steam/apps/613830/header.jpg",
      releaseYear: 1995,
      developer: "SquareSoft",
      publisherId: "pub_123",
      genreIds: ["g_jrpg", "g_jrpg", "g_adv"],
    });

    expect(result.errors).toHaveLength(0);
    expect(result.data?.slug).toBe("chrono-trigger");
    expect(result.data?.genreIds).toEqual(["g_jrpg", "g_adv"]);
  });

  it("rejects empty or invalid game payload fields with explicit field issues", () => {
    const result = validateGamePayload({
      title: "A",
      description: "Pendek",
      coverUrl: "ftp://invalid-url",
      releaseYear: 1950,
      developer: "",
      publisherId: "",
      genreIds: [],
    });

    expect(result.data).toBeUndefined();
    expect(result.errors.map((e) => e.field)).toEqual(
      expect.arrayContaining([
        "title",
        "description",
        "coverUrl",
        "releaseYear",
        "developer",
        "publisherId",
        "genreIds",
      ])
    );
  });

  it("validates genre and publisher payloads strictly", () => {
    const validGenre = validateGenrePayload({ name: "Metroidvania" });
    expect(validGenre.data).toEqual({ name: "Metroidvania", slug: "metroidvania" });

    const invalidPublisher = validatePublisherPayload({
      name: "Capcom",
      country: "Jepang",
      website: "capcom.com-tanpa-https",
    });
    expect(invalidPublisher.errors[0]?.field).toBe("website");
  });

  it("enforces backlog status enum and playing hours bounds", () => {
    const badStatus = validateBacklogPayload({
      gameId: "game_1",
      status: "INVALID_STATUS",
      hoursPlayed: -5,
    });
    expect(badStatus.errors).toHaveLength(2);

    const goodBacklog = validateBacklogPayload({
      gameId: "game_1",
      status: "TAMAT",
      wishlisted: false,
      hoursPlayed: 84.4,
      notes: "Tamat true ending",
    });
    expect(goodBacklog.data?.hoursPlayed).toBe(84);
    expect(goodBacklog.data?.status).toBe("TAMAT");
  });

  it("validates review rating range 1..5 and content length", () => {
    const invalidReview = validateReviewPayload({
      gameId: "game_1",
      rating: 7,
      title: "OK",
      content: "Pendek",
    });
    expect(invalidReview.errors.map((e) => e.field)).toEqual(["rating", "title", "content"]);

    const validReview = validateReviewPayload({
      gameId: "game_1",
      rating: 5,
      title: "Karya terbaik tahun ini",
      content: "Desain level dan musik latar sangat berkesan dari awal hingga kredit akhir.",
    });
    expect(validReview.data?.rating).toBe(5);
  });

  it("builds standard REST API success and error envelopes with X-Request-ID traceId", async () => {
    const okRes = apiSuccess({ id: "1" }, { status: 201, traceId: "trace-abc", location: "/api/v1/games/1" });
    expect(okRes.status).toBe(201);
    expect(okRes.headers.get("X-Request-ID")).toBe("trace-abc");
    expect(okRes.headers.get("Location")).toBe("/api/v1/games/1");
    const okBody = await okRes.json();
    expect(okBody.data).toEqual({ id: "1" });
    expect(okBody.meta.version).toBe("1.0.0");

    const errRes = apiError("Validasi gagal", {
      status: 400,
      traceId: "trace-err",
      details: [{ field: "title", issue: "Wajib diisi" }],
    });
    expect(errRes.status).toBe(400);
    const errBody = await errRes.json();
    expect(errBody.error.traceId).toBe("trace-err");
    expect(errBody.error.details[0].field).toBe("title");
  });
});
