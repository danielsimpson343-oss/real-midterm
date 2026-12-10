import type { Metadata } from "next";
import HylProductDetail from "./hyl-product-detail";

export const metadata: Metadata = { title: "Product · HYL" };

export default async function HylProductPage({ params }: PageProps<"/products/hyl/[slug]">) {
  const { slug } = await params;
  return (
    <main className="page" style={{ maxWidth: 720 }}>
      <HylProductDetail slug={slug} />
    </main>
  );
}
