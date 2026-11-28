import Shelf from "@/components/Shelf";

// Screen 1: the shelf. Open with no sign-in, no name, no age.
// Links from WhatsApp: /?w=1 for week 1, /?w=2 for week 2.
export default async function Home({ searchParams }: { searchParams: Promise<{ w?: string }> }) {
  const { w } = await searchParams;
  return <Shelf weekParam={w === "1" || w === "2" ? w : null} />;
}
