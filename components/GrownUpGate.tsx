"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrick } from "@/lib/bricks";
import { gateEnabled, isUnlocked } from "@/lib/grownup";
import { log } from "@/lib/log";

// Wraps a mission. If the mission needs a grown-up and no one has signed in yet,
// sends the kid to the "ask a grown-up" screen first. Otherwise shows the mission.
export default function GrownUpGate({ brickId, children }: { brickId: string; children: React.ReactNode }) {
  const router = useRouter();
  const gated = Boolean(getBrick(brickId)?.gated);
  const [ok, setOk] = useState(!gated);

  useEffect(() => {
    if (!gated) return;
    let live = true;
    (async () => {
      if (!(await gateEnabled()) || (await isUnlocked())) {
        if (live) setOk(true);
        return;
      }
      log("gate_shown", { brickId });
      router.replace(`/grown-up?next=${encodeURIComponent(`/brick/${brickId}`)}`);
    })();
    return () => {
      live = false;
    };
  }, [gated, brickId, router]);

  if (!ok) return <div className="screen" aria-busy="true" />;
  return <>{children}</>;
}
