"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyBuildIdButton({ buildId }: { buildId: number }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(String(buildId)).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 px-2.5 py-1 text-xs font-mono font-semibold text-amber-300 shrink-0 transition-colors"
      title="Copy in-game build ID"
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      #{buildId}
    </button>
  );
}
