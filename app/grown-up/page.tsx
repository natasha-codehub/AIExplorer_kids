import GrownUp from "@/components/GrownUp";

// "Ask a grown-up": Google sign-in, consent and nickname before case file 02.
export default async function GrownUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = next && /^\/[A-Za-z0-9/_-]*$/.test(next) ? next : "/map";
  return <GrownUp next={safe} />;
}
