import { Suspense } from "react";
import { SearchView } from "@/components/search-view";

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="empty">Loading products…</div>}>
      <SearchView />
    </Suspense>
  );
}
