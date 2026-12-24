import type { Metadata } from "next";
import { SaleView } from "./view";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Stub sale ${Number((await params).id) || ""}` };
}

export default async function Page({ params }: Props) {
  return <SaleView id={Number((await params).id)} />;
}
