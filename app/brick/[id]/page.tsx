import { notFound } from "next/navigation";
import { BRICKS, getBrick } from "@/lib/bricks";
import BrickPlayer from "@/components/BrickPlayer";

export function generateStaticParams() {
  return BRICKS.map((b) => ({ id: b.id }));
}

export default async function BrickPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getBrick(id)) notFound();
  // Only the id crosses to the client; the content file is loaded there.
  return <BrickPlayer id={id} />;
}
