import Welcome from "@/components/Welcome";

// First screen. No sign-in, no name, no age.
// Links from WhatsApp: /?w=1 for week 1, /?w=2 for week 2.
export default async function Home({ searchParams }: { searchParams: Promise<{ w?: string; from?: string }> }) {
  const { w, from } = await searchParams;
  return <Welcome weekParam={w === "1" || w === "2" ? w : null} from={from === "friend" ? "friend" : null} />;
}
