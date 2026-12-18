import { ExternalLink, Tag } from "lucide-react";
import { getCheapSharkDealsForTitle } from "@/lib/cheapshark";
import { formatUsdPrice } from "@/lib/utils";

export async function CheapSharkDealsPanel({ query }: { query: string }) {
  const { deals, error } = await getCheapSharkDealsForTitle(query, 5);

  return (
    <div className="rounded-xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-accent stroke-[1.5]" />
          <h3 className="font-serif text-lg font-medium text-ink">Harga & Diskon Toko</h3>
        </div>
        <span className="font-mono text-[11px] text-ink-muted">CheapShark API</span>
      </div>

      {error ? (
        <div className="mt-4 rounded-lg border border-danger/30 bg-danger/10 p-3 text-xs text-ink-secondary">
          {error}
        </div>
      ) : deals.length === 0 ? (
        <p className="mt-4 text-xs leading-relaxed text-ink-secondary">
          Belum ada penawaran diskon aktif yang tercatat di CheapShark untuk kata kunci{" "}
          <span className="font-mono text-ink">{query}</span>.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-line">
          {deals.map((deal) => (
            <a
              key={deal.dealID}
              href={deal.dealUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-ink group-hover:text-accent transition-colors">
                  {deal.storeName}
                </p>
                <p className="truncate text-[11px] text-ink-muted">{deal.title}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                {deal.savingsPercent > 0 && (
                  <span className="rounded bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-accent">
                    -{deal.savingsPercent}%
                  </span>
                )}
                <div className="text-right font-mono tabular-nums">
                  <div className="text-xs font-medium text-ink">
                    {formatUsdPrice(deal.salePrice)}
                  </div>
                  {deal.savingsPercent > 0 && (
                    <div className="text-[10px] text-ink-muted line-through">
                      {formatUsdPrice(deal.normalPrice)}
                    </div>
                  )}
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-ink-muted group-hover:text-ink" />
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
