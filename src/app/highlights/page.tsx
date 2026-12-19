import { fetchRecentlyFetchedMatches } from "@/lib/deadlock-api";
import { HighlightsView } from "@/components/HighlightsView";

export default async function HighlightsPage() {
  const recent = await fetchRecentlyFetchedMatches();
  return <HighlightsView recentMatches={recent.slice(0, 18)} />;
}
