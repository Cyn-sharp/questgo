import { PinMark } from "@/components/ui/BrandMark";

// Sample screens for the presentation demo. They mirror the real app's look but
// hold no real data and call no network, so the demo cannot fail on the day.

const font = { fontVariationSettings: "'wdth' 85" } as const;

function TopBar({ title, right }: { title: string; right?: string }) {
  return (
    <div className="flex h-12 shrink-0 items-center justify-between border-b-[1.5px] border-edge bg-maroon px-3.5 text-paper">
      <span className="flex items-center gap-2"><PinMark size={22} /><span className="font-display text-sm font-extrabold lowercase tracking-tight" style={font}>{title}</span></span>
      {right && <span className="font-mono text-2xs font-medium text-gold">{right}</span>}
    </div>
  );
}

function TabBar({ active }: { active: number }) {
  return (
    <div className="mt-auto flex h-12 shrink-0 items-center justify-around border-t-[1.5px] border-edge bg-card text-2xs font-bold">
      {["Home", "Find", "Quests", "Me"].map((t, i) => (
        <span key={t} className={i === active ? "border-t-[3px] border-maroon pt-1 text-maroon-ink -mt-[7px]" : "text-muted"}>{t}</span>
      ))}
    </div>
  );
}

function Ticket({ title, route, price, chip, hot, pin }: { title: string; route: string; price: string; chip?: string; hot?: boolean; pin?: boolean }) {
  return (
    <div className={`relative rounded-xl border-[1.5px] border-edge bg-card p-3 ${hot ? "pin-land" : ""}`} style={{ boxShadow: hot ? "4px 4px 0 #1b1416" : "3px 3px 0 #1b1416" }}>
      {pin && <span className="absolute -right-2 -top-3"><PinMark size={26} tone="paper" /></span>}
      <div className="flex items-start justify-between gap-2">
        <p className="font-display text-[15px] font-extrabold leading-tight text-dark" style={font}>{title}</p>
        <span className="font-mono text-xs font-medium text-maroon-ink">{price}</span>
      </div>
      <div className="mt-1.5 flex items-center justify-between">
        <span className="text-2xs font-semibold text-muted">{route}</span>
        {chip && <span className="rounded border border-edge bg-gold px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-wider text-ink">{chip}</span>}
      </div>
    </div>
  );
}

function Btn({ children, tone = "maroon", pulse }: { children: React.ReactNode; tone?: "maroon" | "gold"; pulse?: boolean }) {
  return (
    <span
      className={`flex h-10 w-full items-center justify-center rounded-lg border-[1.5px] border-edge text-sm font-bold ${tone === "gold" ? "bg-gold text-ink" : "bg-maroon text-paper"}`}
      style={{ boxShadow: "3px 3px 0 #1b1416", animation: pulse ? "ring-pulse 1.3s ease-out infinite" : undefined }}
    >{children}</span>
  );
}

function Field({ label, value, typing }: { label: string; value: string; typing?: boolean }) {
  return (
    <div>
      <p className="mb-1 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted">{label}</p>
      <div className="rounded-lg border-[1.5px] border-edge bg-cream px-3 py-2 text-sm font-semibold text-dark">
        {typing ? (
          <span className="inline-block max-w-full overflow-hidden whitespace-nowrap border-r-2 border-maroon align-bottom" style={{ animation: "typing 1.3s steps(18) forwards, caret .8s step-end infinite", width: 0 }}>{value}</span>
        ) : value}
      </div>
    </div>
  );
}

function Banner({ children }: { children: React.ReactNode }) {
  return <div className="pin-land mx-3 mt-2 rounded-lg border-[1.5px] border-edge bg-ink px-3 py-2 text-xs font-semibold text-paper" style={{ boxShadow: "3px 3px 0 #7a1f32" }}>{children}</div>;
}

function Chat({ lines }: { lines: { me?: boolean; text: string }[] }) {
  return (
    <div className="flex flex-1 flex-col gap-2 overflow-hidden bg-cream/60 p-3">
      {lines.map((l, i) => (
        <div key={i} className={`pin-land max-w-[82%] rounded-xl px-3 py-2 text-xs font-semibold ${l.me ? "ml-auto rounded-br-sm bg-maroon text-paper" : "rounded-bl-sm border-[1.5px] border-edge bg-card text-dark"}`} style={{ ["--d" as string]: `${i * 260}ms` }}>{l.text}</div>
      ))}
    </div>
  );
}

function Stamp({ children }: { children: React.ReactNode }) {
  return <span className="stamp-slap absolute right-3 top-3 z-10 rounded-md border-[3px] border-maroon bg-card/90 px-2.5 py-1 font-mono text-xs font-medium uppercase tracking-[0.14em] text-maroon-ink" style={{ ["--d" as string]: "250ms" }}>{children}</span>;
}

export function RequesterScreen({ step }: { step: number }) {
  if (step === 0) return (<><TopBar title="questgo" right="₱120.00" /><div className="flex flex-1 flex-col gap-3 p-3.5"><p className="font-display text-2xl font-extrabold leading-none text-dark" style={font}>Need something done?</p><p className="text-xs text-muted">Pin a quest. A verified CIT-U student picks it up.</p><Btn tone="gold">Post a quest</Btn><p className="mt-2 font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-muted">My quests</p><div className="rounded-xl border-[1.5px] border-dashed border-edge/40 p-4 text-center text-xs font-semibold text-muted">Nothing pinned yet</div></div><TabBar active={0} /></>);
  if (step === 1) return (<><TopBar title="post a quest" /><div className="flex flex-1 flex-col gap-3 p-3.5"><Field label="What do you need?" value="Print CPE module" typing /><Field label="Where" value="CIT-U Library → GLE Building" /><Field label="Reward" value="₱30.00 · cash on delivery" /><div className="mt-auto"><Btn>Pin it to the board</Btn></div></div></>);
  if (step === 2 || step === 3) return (<><TopBar title="my quests" /><div className="flex flex-1 flex-col gap-3 p-3.5"><Banner>📌 Pinned. Expires in 30:00</Banner><Ticket pin title="Print CPE module" route="Library → GLE" price="₱30" chip="Open" /><p className="text-center font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-maroon-ink animate-soft-pulse">Waiting for a runner…</p></div><TabBar active={2} /></>);
  if (step === 4) return (<><TopBar title="my quests" /><Banner>🎉 Abejo C. accepted your quest</Banner><div className="flex flex-1 flex-col gap-3 p-3.5"><Ticket pin title="Print CPE module" route="Library → GLE" price="₱30" chip="Accepted" /><div className="flex items-center gap-2 rounded-xl border-[1.5px] border-edge bg-card p-3"><span className="grid h-9 w-9 place-items-center rounded-full border-[1.5px] border-edge bg-gold font-display text-xs font-extrabold">AC</span><div><p className="text-xs font-bold text-ink">Abejo C. · BS CpE</p><p className="font-mono text-[9px] font-medium uppercase tracking-wider text-gold-ink">4.9 ★ · verified</p></div></div></div><TabBar active={2} /></>);
  if (step === 5) return (<><TopBar title="chat" right="Abejo C." /><Chat lines={[{ text: "On my way to the library" }, { me: true, text: "Thanks! Meet at GLE lobby" }, { text: "Got it. 5 minutes" }]} /><div className="shrink-0 border-t-[1.5px] border-edge bg-card p-2.5 text-xs text-muted">Message…</div></>);
  if (step === 6) return (<><TopBar title="my quests" /><Banner>📦 Delivered. Proof photo sent</Banner><div className="flex flex-1 flex-col gap-3 p-3.5"><Ticket pin title="Print CPE module" route="Library → GLE" price="₱30" chip="Delivered" /><div className="grid h-24 place-items-center rounded-xl border-[1.5px] border-edge bg-paper-2 font-mono text-[10px] font-medium uppercase tracking-wider text-muted">proof photo</div><Btn pulse>Confirm and get the code</Btn></div></>);
  return (<><TopBar title="handover" /><div className="relative flex flex-1 flex-col items-center gap-3 p-4 text-center"><Stamp>Completed ✓</Stamp><p className="mt-6 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">Handover code</p><p className="font-mono text-4xl font-medium tracking-[0.12em] text-dark">482 915</p><p className="text-xs text-muted">Show this to your runner, then pay ₱30 cash.</p><div className="mt-auto w-full rounded-xl border-[1.5px] border-edge bg-card p-3"><p className="text-xs font-bold text-dark">Rate Abejo C.</p><p className="mt-1 text-xl text-gold">★★★★★</p></div></div></>);
}

export function RunnerScreen({ step }: { step: number }) {
  const others = (<><Ticket title="Buy a blue book" route="Bookstore → Gate 2" price="₱20" /><Ticket title="Return library book" route="Dorm → Library" price="₱25" /></>);
  if (step < 2) return (<><TopBar title="find quests" right="3 nearby" /><div className="flex flex-1 flex-col gap-3 p-3.5"><p className="font-mono text-[9px] font-medium uppercase tracking-[0.12em] text-maroon-ink">Near you</p>{others}</div><TabBar active={1} /></>);
  if (step === 2) return (<><TopBar title="find quests" right="4 nearby" /><Banner>🔔 New quest · ₱30 · 2 min walk</Banner><div className="flex flex-1 flex-col gap-3 p-3.5"><Ticket hot pin title="Print CPE module" route="Library → GLE" price="₱30" chip="New" />{others}</div><TabBar active={1} /></>);
  if (step === 3) return (<><TopBar title="quest" /><div className="flex flex-1 flex-col gap-3 p-3.5"><Ticket title="Print CPE module" route="CIT-U Library → GLE" price="₱30" chip="Open" /><div className="rounded-xl border-[1.5px] border-edge bg-card p-3 text-xs leading-relaxed text-muted"><b className="text-dark">Details:</b> 12 pages, black and white. Pick up from the library print desk and meet at the GLE lobby. Cash on delivery.</div><div className="mt-auto"><Btn tone="gold" pulse>Accept this quest</Btn></div></div></>);
  if (step === 4) return (<><TopBar title="my runs" /><div className="flex flex-1 flex-col gap-3 p-3.5"><div className="pin-land rounded-lg border-[1.5px] border-edge bg-success px-3 py-2 text-xs font-bold text-white">You&apos;re on it ✓</div><Ticket pin title="Print CPE module" route="Library → GLE" price="₱30" chip="Accepted" /><div className="rounded-xl border-[1.5px] border-edge bg-card p-3 text-xs font-semibold text-dark">1 · Pick up the printout<br />2 · Meet at GLE lobby<br />3 · Hand over, get paid</div></div><TabBar active={2} /></>);
  if (step === 5) return (<><TopBar title="chat" right="Requester" /><Chat lines={[{ me: true, text: "On my way to the library" }, { text: "Thanks! Meet at GLE lobby" }, { me: true, text: "Got it. 5 minutes" }]} /><div className="shrink-0 border-t-[1.5px] border-edge bg-card p-2.5 text-xs text-muted">Message…</div></>);
  if (step === 6) return (<><TopBar title="my runs" /><div className="flex flex-1 flex-col gap-3 p-3.5"><Ticket pin title="Print CPE module" route="Library → GLE" price="₱30" chip="Delivered" /><div className="grid h-24 place-items-center rounded-xl border-[1.5px] border-edge bg-paper-2 font-mono text-[10px] font-medium uppercase tracking-wider text-maroon-ink">✓ proof photo sent</div><div className="mt-auto"><Btn>Mark as delivered</Btn></div></div></>);
  return (<><TopBar title="handover" /><div className="relative flex flex-1 flex-col items-center gap-3 p-4 text-center"><Stamp>Paid ✓</Stamp><p className="mt-6 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-muted">Enter code</p><p className="font-mono text-4xl font-medium tracking-[0.12em] text-ink">482 915</p><div className="mt-2 rounded-xl border-[1.5px] border-edge bg-gold px-5 py-3 font-mono text-2xl font-medium text-ink" style={{ boxShadow: "4px 4px 0 #1b1416" }}>+ ₱30.00</div><p className="text-xs text-muted">Quest complete. Nice run.</p></div></>);
}
