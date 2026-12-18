import type { CheapSharkDealDto } from "@/types/gamevault";

interface CheapSharkRawDeal {
  dealID: string;
  title: string;
  storeID: string;
  salePrice: string;
  normalPrice: string;
  savings: string;
  thumb: string;
}

interface CheapSharkRawStore {
  storeID: string;
  storeName: string;
  isActive: number;
}

const FALLBACK_STORE_NAMES: Record<string, string> = {
  "1": "Steam",
  "2": "GamersGate",
  "3": "GreenManGaming",
  "7": "GOG",
  "8": "Origin",
  "11": "Humble Store",
  "13": "Ubisoft Store",
  "15": "Fanatical",
  "21": "WinGameStore",
  "23": "GameBillet",
  "25": "Epic Games Store",
  "27": "Gamesplanet",
};

function getBaseUrl(): string {
  return process.env.CHEAPSHARK_API_URL || "https://www.cheapshark.com/api/1.0";
}

async function fetchStoreMap(): Promise<Map<string, string>> {
  const map = new Map<string, string>(Object.entries(FALLBACK_STORE_NAMES));
  try {
    const res = await fetch(`${getBaseUrl()}/stores`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return map;

    const stores = (await res.json()) as CheapSharkRawStore[];
    for (const store of stores) {
      if (store.storeID && store.storeName) {
        map.set(store.storeID, store.storeName);
      }
    }
  } catch {
    // Use fallback store dictionary when upstream times out
  }
  return map;
}

export async function getCheapSharkDealsForTitle(
  query: string,
  limit = 5
): Promise<{ deals: CheapSharkDealDto[]; error: string | null }> {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    return { deals: [], error: null };
  }

  try {
    const [storeMap, dealsRes] = await Promise.all([
      fetchStoreMap(),
      fetch(
        `${getBaseUrl()}/deals?title=${encodeURIComponent(cleanQuery)}&pageSize=${limit}&sortBy=Price`,
        {
          next: { revalidate: 1800 },
          signal: AbortSignal.timeout(5000),
        }
      ),
    ]);

    if (!dealsRes.ok) {
      return {
        deals: [],
        error: `Layanan harga CheapShark merespons status ${dealsRes.status}`,
      };
    }

    const rawDeals = (await dealsRes.json()) as CheapSharkRawDeal[];
    const deals: CheapSharkDealDto[] = rawDeals.slice(0, limit).map((item) => ({
      dealID: item.dealID,
      title: item.title,
      storeName: storeMap.get(item.storeID) ?? `Store #${item.storeID}`,
      salePrice: item.salePrice,
      normalPrice: item.normalPrice,
      savingsPercent: Math.round(Number.parseFloat(item.savings || "0")),
      thumb: item.thumb,
      dealUrl: `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(item.dealID)}`,
    }));

    return { deals, error: null };
  } catch {
    return {
      deals: [],
      error: "Tidak dapat menghubungi CheapShark saat ini. Coba muat ulang beberapa saat lagi.",
    };
  }
}

export async function getTopCheapSharkDeals(limit = 4): Promise<CheapSharkDealDto[]> {
  try {
    const [storeMap, dealsRes] = await Promise.all([
      fetchStoreMap(),
      fetch(`${getBaseUrl()}/deals?pageSize=${limit}&sortBy=Deal%20Rating&onSale=1`, {
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(4500),
      }),
    ]);

    if (!dealsRes.ok) return [];
    const rawDeals = (await dealsRes.json()) as CheapSharkRawDeal[];
    return rawDeals.slice(0, limit).map((item) => ({
      dealID: item.dealID,
      title: item.title,
      storeName: storeMap.get(item.storeID) ?? `Store #${item.storeID}`,
      salePrice: item.salePrice,
      normalPrice: item.normalPrice,
      savingsPercent: Math.round(Number.parseFloat(item.savings || "0")),
      thumb: item.thumb,
      dealUrl: `https://www.cheapshark.com/redirect?dealID=${encodeURIComponent(item.dealID)}`,
    }));
  } catch {
    return [];
  }
}
