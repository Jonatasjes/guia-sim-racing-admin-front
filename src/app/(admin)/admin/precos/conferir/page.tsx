import { CircleAlert } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { Card } from "@/components/atoms";
import { EmptyState, PageHeader, TableSkeleton } from "@/components/molecules";
import { BookmarkletButton, ListingReviewTable } from "@/components/organisms";
import { needsReview, REVIEW_AFTER_DAYS } from "@/lib/prices/capture";
import { getActiveListings, getProductNames } from "@/lib/prices/queries";

export const metadata: Metadata = {
  title: "Conferir anúncios",
  robots: { index: false },
};

export default function ReviewListingsPage() {
  return (
    <>
      <PageHeader
        breadcrumb={["Administração", "Preços"]}
        title="Conferir anúncios"
        description={`Anúncios sem preço, com erro ou há ${REVIEW_AFTER_DAYS} dias ou mais sem conferir. Abra cada um e clique no favorito “Salvar no Guia” para atualizar.`}
        aside={<BookmarkletButton />}
      />
      <Card className="mt-[27px]">
        <Suspense fallback={<TableSkeleton />}>
          <Listings />
        </Suspense>
      </Card>
    </>
  );
}

async function Listings() {
  // A lista depende da hora: busca sempre na hora, nunca no build.
  await connection();
  const [listings, names] = await Promise.all([getActiveListings(), getProductNames()]);

  if (listings.status === "error" || names.status === "error") {
    const errors = listings.status === "error" ? listings.errors : names.status === "error" ? names.errors : [];
    return (
      <EmptyState
        icon={<CircleAlert aria-hidden strokeWidth={1.75} className="text-error" />}
        title="Não foi possível carregar os anúncios"
        description={errors.join(" ")}
      />
    );
  }

  // Primeiro os que nunca tiveram preço, depois os conferidos há mais tempo.
  const rows = listings.data
    .filter((listing) => needsReview(listing))
    .sort((a, b) => (a.price?.collectedAt ?? "").localeCompare(b.price?.collectedAt ?? ""))
    .map((listing) => ({ ...listing, productName: names.data.get(listing.productId) ?? "Produto" }));

  return <ListingReviewTable listings={rows} />;
}
