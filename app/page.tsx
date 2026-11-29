import Welcome from "@/components/Welcome";

// First screen. No sign-in, no name, no age.
// Links from WhatsApp: /?w=1 for week 1, /?w=2 for week 2.
export default async function Home({ searchParams }: { searchParams: Promise<{ w?: string; from?: string; f?: string; src?: string }> }) {
  const { w, from, f, src } = await searchParams;
  // src is set by the landing page buttons (nav, hero, peek, final).
  const landingSrc = src && /^[A-Za-z0-9_-]{1,20}$/.test(src) ? src : null;
  return <Welcome weekParam={w === "1" || w === "2" ? w : null} from={from === "friend" ? "friend" : null} family={f ?? null} landingSrc={landingSrc} />;
}
