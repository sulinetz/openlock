import type { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ matchId: string }>;
}): Promise<Metadata> {
  const { matchId } = await params;
  const ogUrl = `/api/og/match/${matchId}`;
  return {
    title: `Match #${matchId} — OpenLock Deadlock Coach Breakdown`,
    description:
      "Oracle+ Traffic-Light breakdown, Main Mistake, Laning 1v1/2v2, Counter-Build Advisor & 2D Death Map — 100% Free.",
    openGraph: {
      title: `Deadlock Match #${matchId} — OpenLock Coach Review`,
      description:
        "Full Oracle+ match review, 2D death map, and counter-build insights.",
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: `Deadlock Match #${matchId} — OpenLock Coach Review`,
      images: [ogUrl],
    },
  };
}

export default function MatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
