import { fetchHeroStats } from "@/lib/deadlock-api";
import { TierListView } from "@/components/TierListView";

export default async function TierListPage() {
  const [allRanks, oraclePlus] = await Promise.all([
    fetchHeroStats().catch(() => []),
    fetchHeroStats(80).catch(() => []),
  ]);

  return <TierListView allRanks={allRanks} oraclePlus={oraclePlus} />;
}
