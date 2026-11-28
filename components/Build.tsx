"use client";

import { useMemo, useState } from "react";
import type { Brick, FamilyBuild, Item, PresetBuild, Row } from "@/lib/bricks/types";
import { compare, smallestTotal, type Vec } from "@/lib/picker";
import type { BuildResult } from "./BrickPlayer";
import { CompareCard, RateList, Steps } from "./parts";

// Screen 3. The kid does the matching. The screen only helps him count.
// No AI model runs here.
export default function Build({ brick, onDone }: { brick: Brick; onDone: (r: BuildResult) => void }) {
  return brick.build.mode === "family" ? (
    <FamilyBuildFlow b={brick.build} onDone={onDone} />
  ) : (
    <PresetBuildFlow b={brick.build} onDone={onDone} />
  );
}

/* ---------------- Family mode (cartoon picker) ---------------- */

type FamilyStep =
  | { k: "intro" }
  | { k: "me" }
  | { k: "who"; n: number }
  | { k: "rate"; n: number }
  | { k: "thanks"; n: number }
  | { k: "compare" }
  | { k: "use" }
  | { k: "aha" };

function FamilyBuildFlow({ b, onDone }: { b: FamilyBuild; onDone: (r: BuildResult) => void }) {
  const [step, setStep] = useState<FamilyStep>({ k: "intro" });
  const [me, setMe] = useState<Vec>({});
  const [people, setPeople] = useState<Row[]>([]);
  const [draftName, setDraftName] = useState("");
  const [draft, setDraft] = useState<Vec>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [matchIndex, setMatchIndex] = useState<number | null>(null);
  const [pickWrong, setPickWrong] = useState<number | null>(null);
  const [answer, setAnswer] = useState<Item | null>(null);
  const [useWrong, setUseWrong] = useState<string | null>(null);

  const meAnswered = b.items.every((it) => me[it.id] !== undefined);
  const meRated = b.items.filter((it) => typeof me[it.id] === "number").length;
  const meNotSeen = b.items.filter((it) => me[it.id] === null);
  const meReady = meAnswered && meNotSeen.length >= 1 && meRated >= 2;

  const comparisons = useMemo(() => people.map((p) => compare(me, p.values, b.items)), [people, me, b.items]);
  const minTotal = smallestTotal(comparisons);
  const allRevealed = people.length > 0 && people.every((_, i) => revealed[i]);

  // Who to take the suggestion from: the chosen match, or the next closest
  // person if the match has not rated any of his unseen cartoons.
  const source = useMemo(() => {
    if (matchIndex === null) return null;
    const order = people
      .map((p, i) => ({ p, i, c: comparisons[i] }))
      .filter((x) => x.c.compared > 0)
      .sort((x, y) => (x.i === matchIndex ? -1 : y.i === matchIndex ? 1 : x.c.total - y.c.total));
    for (const x of order) {
      const cands = meNotSeen.filter((it) => typeof x.p.values[it.id] === "number");
      if (cands.length) return { idx: x.i, cands, isMatch: x.i === matchIndex };
    }
    return { idx: matchIndex, cands: [] as Item[], isMatch: true };
  }, [matchIndex, people, comparisons, meNotSeen]);

  if (step.k === "intro") {
    return (
      <div>
        <h1>Build your picker</h1>
        <Steps lines={b.intro} />
        <div className="note blue" style={{ marginTop: 14 }}>
          You will need 3 people from your family. Each one takes about 1 minute.
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setStep({ k: "me" })}>I&apos;m ready →</button>
        </div>
      </div>
    );
  }

  if (step.k === "me") {
    return (
      <div>
        <h1>Your turn first</h1>
        <p>{b.meRatePrompt}</p>
        <div className="card">
          <RateList items={b.items} values={me} onChange={setMe} max={b.scaleMax} notSeenLabel={b.notSeenLabel} />
        </div>
        {meAnswered && meNotSeen.length === 0 && (
          <div className="note yellow" style={{ marginTop: 12 }}>
            Mark at least one cartoon as &apos;{b.notSeenLabel}&apos;. Your picker needs something new to suggest.
          </div>
        )}
        {meAnswered && meRated < 2 && (
          <div className="note yellow" style={{ marginTop: 12 }}>Rate at least 2 cartoons with stars.</div>
        )}
        <div className="actions">
          <button className="btn" disabled={!meReady} onClick={() => setStep({ k: "who", n: 0 })}>Done →</button>
        </div>
      </div>
    );
  }

  if (step.k === "who") {
    const used = new Set(people.map((p) => p.label));
    return (
      <div>
        <p className="muted small">Person {step.n + 1} of {b.raterCount}</p>
        <h1>{b.handOverPrompt}</h1>
        <div className="card stack">
          <div style={{ fontSize: 56, textAlign: "center" }} aria-hidden>🤝📱</div>
          <p className="center">Who is rating now?</p>
          <div className="chips">
            {b.raterChoices.map((c) => (
              <button
                key={c}
                className={`chip ${draftName === c ? "on" : ""}`}
                disabled={used.has(c)}
                onClick={() => setDraftName(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="actions">
          <button
            className="btn"
            disabled={!draftName}
            onClick={() => {
              setDraft({});
              setStep({ k: "rate", n: step.n });
            }}
          >
            Start rating →
          </button>
        </div>
      </div>
    );
  }

  if (step.k === "rate") {
    const ready = b.items.every((it) => draft[it.id] !== undefined);
    return (
      <div>
        <p className="muted small">Person {step.n + 1} of {b.raterCount}</p>
        <h1>Hi {draftName}! Rate these cartoons.</h1>
        <p>Give 1 to 5 stars. Tap &apos;{b.notSeenLabel}&apos; if you have not watched it.</p>
        <div className="card">
          <RateList items={b.items} values={draft} onChange={setDraft} max={b.scaleMax} notSeenLabel={b.notSeenLabel} />
        </div>
        <div className="actions">
          <button
            className="btn"
            disabled={!ready}
            onClick={() => {
              setPeople((ps) => [...ps, { id: `p${step.n}`, label: draftName, emoji: "🙂", values: { ...draft } as Row["values"] }]);
              setDraftName("");
              setStep({ k: "thanks", n: step.n });
            }}
          >
            Done →
          </button>
        </div>
      </div>
    );
  }

  if (step.k === "thanks") {
    const last = step.n + 1 >= b.raterCount;
    return (
      <div>
        <div className="card center" style={{ padding: 28 }}>
          <div style={{ fontSize: 56 }} aria-hidden>🙌</div>
          <h2>Thank you!</h2>
          <p>Please give the phone back.</p>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => setStep(last ? { k: "compare" } : { k: "who", n: step.n + 1 })}>
            {last ? "I have the phone. Let's compare →" : "Next person →"}
          </button>
        </div>
      </div>
    );
  }

  if (step.k === "compare") {
    const noneComparable = comparisons.every((c) => c.compared === 0);
    return (
      <div>
        <h1>{b.compareTitle}</h1>
        <p>For each cartoon, the screen shows how far apart your stars are. Small number = similar taste.</p>
        <p className="muted small">If one of you has not seen a cartoon, skip it.</p>
        <div className="stack">
          {people.map((p, i) => (
            <CompareCard
              key={p.id}
              title={p.label}
              meLabel={b.meLabel}
              cmp={comparisons[i]}
              revealed={!!revealed[i]}
              onReveal={() => setRevealed((r) => ({ ...r, [i]: true }))}
            />
          ))}
        </div>

        {noneComparable && (
          <div className="note red" style={{ marginTop: 14 }}>
            Nobody rated the same cartoons as you. There is nothing to compare. Go back and ask them to rate more.
          </div>
        )}

        {allRevealed && !noneComparable && (
          <div className="card" style={{ marginTop: 16 }}>
            <h2>{b.pickPrompt}</h2>
            <div className="pickgrid">
              {people.map((p, i) => {
                const c = comparisons[i];
                const isWrong = pickWrong === i;
                return (
                  <button
                    key={p.id}
                    className={`pick ${isWrong ? "wrong" : ""}`}
                    disabled={c.compared === 0}
                    onClick={() => {
                      if (c.total === minTotal) {
                        setMatchIndex(i);
                        setPickWrong(null);
                        setStep({ k: "use" });
                      } else {
                        setPickWrong(i);
                      }
                    }}
                  >
                    <span className="spacer">{p.label}</span>
                    <span className="totalpill">{c.compared ? c.total : "–"}</span>
                  </button>
                );
              })}
            </div>
            {pickWrong !== null && (
              <div className="note yellow" style={{ marginTop: 10 }}>
                Look again. The smallest total means the most alike.
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (step.k === "use" && source) {
    const who = people[source.idx];
    const maxStars = Math.max(...source.cands.map((it) => who.values[it.id] as number));
    const matchLabel = people[matchIndex!].label;
    return (
      <div>
        <h1>Your best match: {matchLabel}</h1>
        {!source.isMatch && (
          <div className="note yellow" style={{ marginBottom: 12 }}>
            {matchLabel} has not seen your new cartoons either. So use your next closest match: {who.label}.
          </div>
        )}
        {source.cands.length === 0 ? (
          <>
            <div className="note red">
              Nobody in your family has seen the cartoons you have not seen. Your picker has no examples to guess from.
              That is a clue for the next step!
            </div>
            <div className="actions">
              <button className="btn" onClick={() => setStep({ k: "aha" })}>Next →</button>
            </div>
          </>
        ) : (
          <>
            <p>{b.useAnswerPrompt(who.label)}</p>
            <div className="pickgrid">
              {source.cands.map((it) => (
                <button
                  key={it.id}
                  className={`pick ${useWrong === it.id ? "wrong" : ""}`}
                  onClick={() => {
                    if (who.values[it.id] === maxStars) {
                      setAnswer(it);
                      setStep({ k: "aha" });
                    } else setUseWrong(it.id);
                  }}
                >
                  <span className="e" aria-hidden>{it.emoji}</span>
                  <span className="spacer">{it.name}</span>
                  <span>{"⭐".repeat(who.values[it.id] as number)}</span>
                </button>
              ))}
            </div>
            {useWrong && <div className="note yellow" style={{ marginTop: 10 }}>Look for the most stars.</div>}
          </>
        )}
      </div>
    );
  }

  // aha
  return (
    <div>
      <div className="card aha">
        {answer ? (
          <>
            <p className="muted" style={{ margin: 0 }}>{b.ahaTitle}</p>
            <div className="rec" aria-hidden>{answer.emoji}</div>
            <div className="recname">{answer.name}</div>
            <div className="line">{b.ahaLine}</div>
          </>
        ) : (
          <>
            <div className="rec" aria-hidden>🤷</div>
            <div className="recname">No guess yet</div>
          </>
        )}
      </div>
      <p style={{ marginTop: 16 }}>{b.ahaExplain}</p>
      <div className="actions">
        <button
          className="btn"
          onClick={() =>
            onDone({
              me,
              rows: people,
              matchIndex: matchIndex ?? 0,
              answer: answer ? { name: answer.name, emoji: answer.emoji } : null,
            })
          }
        >
          Now let&apos;s break it →
        </button>
      </div>
    </div>
  );
}

/* ---------------- Preset mode (air quality) ---------------- */

type PresetStep = "intro" | "today" | "compare" | "use" | "aha";

function PresetBuildFlow({ b, onDone }: { b: PresetBuild; onDone: (r: BuildResult) => void }) {
  const [step, setStep] = useState<PresetStep>("intro");
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [matchIndex, setMatchIndex] = useState<number | null>(null);
  const [pickWrong, setPickWrong] = useState<number | null>(null);
  const [useWrong, setUseWrong] = useState<string | null>(null);

  const comparisons = useMemo(() => b.rows.map((r) => compare(b.me, r.values, b.items)), [b]);
  const minTotal = smallestTotal(comparisons);
  const allRevealed = b.rows.every((_, i) => revealed[i]);

  if (step === "intro") {
    return (
      <div>
        <h1>Build your guesser</h1>
        <Steps lines={b.intro} />
        <div className="actions">
          <button className="btn" onClick={() => setStep("today")}>I&apos;m ready →</button>
        </div>
      </div>
    );
  }

  if (step === "today") {
    return (
      <div>
        <h1>Look at today</h1>
        <p>{b.meDescription}</p>
        <div className="card">
          <table className="cmp">
            <tbody>
              {b.items.map((it) => (
                <tr key={it.id}>
                  <td>{it.emoji} {it.name}</td>
                  <td style={{ textAlign: "right", fontWeight: 800 }}>{b.me[it.id]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>{b.scaleHint}</p>
        <div className="actions">
          <button className="btn" onClick={() => setStep("compare")}>Compare with past days →</button>
        </div>
      </div>
    );
  }

  if (step === "compare") {
    return (
      <div>
        <h1>{b.compareTitle}</h1>
        <p>For each sign, the screen shows how far apart today and that day are. Small number = more alike.</p>
        <div className="stack">
          {b.rows.map((r, i) => (
            <CompareCard
              key={r.id}
              title={r.label}
              meLabel={b.meLabel}
              cmp={comparisons[i]}
              revealed={!!revealed[i]}
              onReveal={() => setRevealed((x) => ({ ...x, [i]: true }))}
            />
          ))}
        </div>
        {allRevealed && (
          <div className="card" style={{ marginTop: 16 }}>
            <h2>{b.pickPrompt}</h2>
            <div className="pickgrid">
              {b.rows.map((r, i) => (
                <button
                  key={r.id}
                  className={`pick ${pickWrong === i ? "wrong" : ""}`}
                  onClick={() => {
                    if (comparisons[i].total === minTotal) {
                      setMatchIndex(i);
                      setStep("use");
                    } else setPickWrong(i);
                  }}
                >
                  <span className="spacer">{r.label}</span>
                  <span className="totalpill">{comparisons[i].total}</span>
                </button>
              ))}
            </div>
            {pickWrong !== null && (
              <div className="note yellow" style={{ marginTop: 10 }}>
                Look again. The smallest total means the most alike.
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  const match = b.rows[matchIndex!];

  if (step === "use") {
    return (
      <div>
        <h1>Most like today: {match.label}</h1>
        <div className="card center">
          <p className="muted" style={{ margin: 0 }}>The note for {match.label} says:</p>
          <p style={{ fontSize: 22, fontWeight: 800, margin: "8px 0 0" }}>
            Air the next day: {match.answer?.emoji} {match.answer?.name}
          </p>
        </div>
        <p style={{ marginTop: 14 }}>{b.useAnswerPrompt(match.label)}</p>
        <div className="pickgrid">
          {b.answerChoices.map((c) => (
            <button
              key={c.name}
              className={`pick ${useWrong === c.name ? "wrong" : ""}`}
              onClick={() => (c.name === match.answer?.name ? setStep("aha") : setUseWrong(c.name))}
            >
              <span className="e" aria-hidden>{c.emoji}</span>
              <span className="spacer">{c.name}</span>
            </button>
          ))}
        </div>
        {useWrong && (
          <div className="note yellow" style={{ marginTop: 10 }}>Look at what happened the day after {match.label}.</div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="card aha">
        <p className="muted" style={{ margin: 0 }}>{b.ahaTitle}</p>
        <div className="rec" aria-hidden>{match.answer?.emoji}</div>
        <div className="recname">{match.answer?.name}</div>
        <div className="line">{b.ahaLine}</div>
      </div>
      <p style={{ marginTop: 16 }}>{b.ahaExplain}</p>
      <div className="actions">
        <button
          className="btn"
          onClick={() => onDone({ me: b.me, rows: b.rows, matchIndex: matchIndex!, answer: match.answer ?? null })}
        >
          Now let&apos;s break it →
        </button>
      </div>
    </div>
  );
}
