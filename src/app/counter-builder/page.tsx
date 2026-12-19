import { Suspense } from "react";
import {
  fetchHeroCounters,
  fetchUpgradeItems,
  getItemImageUrl,
} from "@/lib/deadlock-api";
import { CounterBuilderView } from "@/components/CounterBuilderView";

export default async function CounterBuilderPage() {
  const [counters, itemCatalog] = await Promise.all([
    fetchHeroCounters(80),
    fetchUpgradeItems(),
  ]);

  const itemAssets = Object.values(itemCatalog).map((it) => ({
    name: it.name,
    image: getItemImageUrl(it),
    slot: (it.item_slot_type || "upgrade").toLowerCase(),
  }));

  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-stone-400 text-sm">
          Loading Counter-Builder...
        </div>
      }
    >
      <CounterBuilderView counters={counters} itemAssets={itemAssets} />
    </Suspense>
  );
}
