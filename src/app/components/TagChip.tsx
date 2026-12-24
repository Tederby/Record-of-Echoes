import Link from "next/link";
import { tagToSlug } from "@/lib/tags";

export default function TagChip({ tag }: { tag: string }) {
  return (
    <Link
      href={`/tags/${encodeURIComponent(tagToSlug(tag))}`}
      className="inline-block border border-[var(--rule)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
    >
      #{tag}
    </Link>
  );
}
