import { fetchHeroSynergies } from "@/lib/deadlock-api";
import { SynergiesView } from "@/components/SynergiesView";

export default async function SynergiesPage() {
  const rows = await fetchHeroSynergies(80);
  return <SynergiesView synergies={rows} />;
}
