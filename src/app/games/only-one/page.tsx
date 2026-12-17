"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc, serverTimestamp,
} from "firebase/firestore";
import { ensureUser, getClientDb, getClientAuth } from "@/lib/firebaseClient";
import {
  CATS, DUR, GRACE, ROUNDS, norm, pickRoundOrder, categoryPrompt, type RoundResult,
} from "@/lib/games/onlyOneCore";
import s from "./OnlyOne.module.css";

// ---------- types ----------
type Phase = "lobby" | "round" | "reveal" | "final";
interface Room {
  hostUid: string; phase: Phase; gen: number; round: number; total: number;
  order: number[]; startedAt: number | null; results: RoundResult[] | null;
  scores: Record<string, number>; key: string[] | null;
}
interface Player { uid: string; name: string; at: number }
interface MyAnswer { gen: number; round: number; text: string }

const ROOMS = "only_one_rooms";
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

function parseRoom(d: any): Room {
  return {
    hostUid: d.hostUid, phase: d.phase || "lobby", gen: d.gen || 0, round: d.round || 0,
    total: d.total || ROUNDS, order: d.order || [], startedAt: d.startedAt?.toMillis?.() ?? null,
    results: d.results || null, scores: d.scores || {}, key: d.key || null,
  };
}
const catOf = (r: Room) => CATS[r.order[r.round - 1]];

// ---------- avatar colour from name ----------
const AVATAR_COLOURS = [
  "#3B5CEB","#7c3aed","#db2777","#dc2626","#d97706",
  "#16a34a","#0891b2","#9333ea","#ea580c","#0284c7",
];
function avatarColour(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_COLOURS[h % AVATAR_COLOURS.length];
}
function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// ---------- QR code ----------
function QRCode({ url }: { url: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvasRef.current) return;
    // Dynamic import keeps QR code off the server bundle entirely.
    import("qrcode").then(QR => {
      QR.toCanvas(canvasRef.current!, url, {
        width: 200, margin: 2,
        color: { dark: "#0d1117", light: "#ffffff" },
        errorCorrectionLevel: "M",
      }).catch(() => {});
    });
  }, [url]);
  return (
    <div className={s.qrWrap}>
      <canvas ref={canvasRef} style={{ borderRadius: 8 }} />
      <span className={s.qrLabel}>Scan to join</span>
    </div>
  );
}

// ---------- icons ----------
const IconBack = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="15 18 9 12 15 6" />
  </svg>
);
const IconCopy = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);
const IconLock = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

// ---------- shared pieces ----------
function Message({ title, body, children, loading }: {
  title: string; body?: string; children?: React.ReactNode; loading?: boolean;
}) {
  return (
    <div className={cx(s.card, s.stack)}>
      {loading && <div className={s.spinner} />}
      <h2>{title}</h2>
      {body && <p className={s.notice}>{body}</p>}
      {children}
    </div>
  );
}

function ProgressDots({ total, current }: { total: number; current: number }) {
  return (
    <div className={s.progressDots} aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <div key={i} className={cx(s.dot, i < current && s.dotDone, i === current - 1 && s.dotNow)} />
      ))}
    </div>
  );
}

function AvatarGrid({ players, myUid }: { players: Player[]; myUid: string }) {
  if (!players.length) return <p className={cx(s.notice, s.muted)}>Nobody has joined yet…</p>;
  return (
    <div className={s.avatarGrid}>
      {players.map(p => (
        <div key={p.uid} className={cx(s.avatarItem, p.uid === myUid && s.avatarYou)}>
          <div className={s.avatar} style={{ background: avatarColour(p.name) }}>
            {initials(p.name)}
          </div>
          <span className={s.avatarName}>{p.name}{p.uid === myUid ? " (you)" : ""}</span>
        </div>
      ))}
    </div>
  );
}

function Board({ players, scores, uid }: { players: Player[]; scores: Record<string, number>; uid: string }) {
  const rows = players
    .map(p => ({ uid: p.uid, name: p.name, points: scores[p.uid] || 0 }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  let prev: number | null = null, rank = 0;
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <ol className={s.board}>
      {rows.map((p, i) => {
        if (prev === null || p.points !== prev) rank = i + 1;
        prev = p.points;
        return (
          <li key={p.uid} className={p.uid === uid ? s.mine : ""}>
            <span className={s.rk}>{medals[rank - 1] ?? rank}</span>
            <span className={s.nm}>{p.name}{p.uid === uid ? " (you)" : ""}</span>
            <span className={s.pt}>{p.points}</span>
          </li>
        );
      })}
      {!rows.length && <li><span /><span className={s.muted}>No players</span><span /></li>}
    </ol>
  );
}

// Host-only player list (with remove button)
function NameChips({ players, onRemove }: { players: Player[]; onRemove?: (uid: string) => void }) {
  return (
    <ul className={s.names}>
      {players.map(p => (
        <li key={p.uid} className={onRemove ? "" : s.noRemove}>
          {p.name}
          {onRemove && (
            <button className={cx(s.btn, s.btnGhost, s.btnTiny)} aria-label={"Remove " + p.name}
              onClick={() => onRemove(p.uid)}>
              Remove
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

// ---------- landing: join or host ----------
function Landing({ uid }: { uid: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [adminCode, setAdminCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  function join() {
    const c = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (c.length !== 4) { setMsg("Room codes have 4 characters."); return; }
    router.push("/games/only-one?room=" + c);
  }
  async function host() {
    if (!adminCode.trim()) { setMsg("Enter the admin access code to host."); return; }
    setBusy(true); setMsg("");
    try {
      const token = await getClientAuth().currentUser!.getIdToken();
      const r = await fetch("/api/only-one/create", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ adminCode }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 403
        ? "That admin access code is not correct."
        : (j.error || "Could not create the room."));
      router.push("/games/only-one?room=" + j.code);
    } catch (e: any) { setMsg(e.message || "Could not create the room."); setBusy(false); }
  }
  void uid;
  return (
    <div className={s.stack}>
      <div className={cx(s.card, s.stack)}>
        <h2>Join a game</h2>
        <p className={s.notice}>Ask the games master for the 4-character room code, or scan their QR code.</p>
        <input className={cx(s.input, s.inputCode)} value={code} maxLength={4} placeholder="ROOM"
          aria-label="Room code" autoCapitalize="characters" autoComplete="off" spellCheck={false}
          onChange={e => setCode(e.target.value.toUpperCase())} onKeyDown={e => e.key === "Enter" && join()} />
        <button className={s.btn} onClick={join}>Join room</button>
      </div>
      <div className={s.divider}>or</div>
      <div className={cx(s.card, s.stack)}>
        <h2>Host a game</h2>
        <p className={s.notice}>Games masters run the game and do not play. Hosting needs the admin access code.</p>
        <input className={s.input} type="password" value={adminCode} placeholder="Admin access code"
          aria-label="Admin access code" autoComplete="off"
          onChange={e => setAdminCode(e.target.value)} onKeyDown={e => e.key === "Enter" && host()} />
        <button className={cx(s.btn, s.btnGhost)} onClick={host} disabled={busy}>
          {busy ? "Creating room…" : "Create room"}
        </button>
      </div>
      {msg && <p className={s.err} role="alert">{msg}</p>}
    </div>
  );
}

// ---------- join with a name ----------
function JoinName({ code, uid }: { code: string; uid: string }) {
  const [name, setName] = useState(() => {
    try { return localStorage.getItem("only-one-name") || ""; } catch { return ""; }
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function go() {
    const n = name.trim().slice(0, 20);
    if (!n) { setMsg("Type a name to join."); return; }
    try { localStorage.setItem("only-one-name", n); } catch { /* ignore */ }
    setBusy(true); setMsg("");
    try {
      await setDoc(doc(getClientDb(), ROOMS, code, "players", uid),
        { name: n, joinedAt: serverTimestamp() });
    } catch { setMsg("Could not join. The game may have already started."); setBusy(false); }
  }
  return (
    <div className={cx(s.card, s.stack)}>
      <h2>Join room <span style={{ color: "var(--oo-blue)" }}>{code}</span></h2>
      <p className={s.notice}>Pick the name that shows on the leaderboard.</p>
      <input className={s.input} value={name} maxLength={20} placeholder="Your name"
        aria-label="Your name" autoComplete="off"
        onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && go()} />
      <button className={s.btn} onClick={go} disabled={busy}>Join game</button>
      {msg && <p className={s.err} role="alert">{msg}</p>}
    </div>
  );
}

// ---------- lobby ----------
function Lobby({ code, host, players, myUid, onStart, onRemove, busy, err }: {
  code: string; host: boolean; players: Player[]; myUid: string;
  onStart: () => void; onRemove: (u: string) => void; busy: boolean; err: string;
}) {
  const [copied, setCopied] = useState(false);
  const joinUrl = typeof window !== "undefined"
    ? window.location.origin + "/games/only-one?room=" + code
    : "/games/only-one?room=" + code;

  function copy() {
    navigator.clipboard?.writeText(joinUrl)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); })
      .catch(() => {});
  }
  const n = players.length;

  if (host) return (
    <div className={s.stack}>
      <div className={cx(s.card, s.stack)}>
        <h2>Waiting for players</h2>
        <p className={s.notice}>
          Project this screen. Players scan the QR code or type the room code.
          You run the game and do not play. Need at least 2 players to start.
        </p>

        {/* Room code + QR side by side on wider screens */}
        <div className={s.codeWrap}>
          <div className={s.code} aria-label={"Room code " + code.split("").join(" ")}>{code}</div>
          <span className={s.codeLabel}>Room code</span>
        </div>

        <QRCode url={joinUrl} />

        <button className={cx(s.btn, s.btnGhost)} onClick={copy}>
          <IconCopy />{copied ? "Link copied!" : "Copy invite link"}
        </button>

        <div className={s.countBadge}>
          <div className={s.countDot} />
          {n} {n === 1 ? "player" : "players"} in room
        </div>

        {/* Avatar grid */}
        <AvatarGrid players={players} myUid={myUid} />

        {/* Host also has chip list for removal */}
        {n > 0 && <NameChips players={players} onRemove={onRemove} />}

        <button className={s.btn} onClick={onStart} disabled={busy || n < 2}>
          Start game {n < 2 ? `(need ${2 - n} more)` : ""}
        </button>
        {err && <p className={s.err} role="alert">{err}</p>}
      </div>
    </div>
  );

  return (
    <div className={cx(s.card, s.stack)}>
      <h2>You're in!</h2>
      <p className={s.notice}>
        Waiting for the games master to start. {ROUNDS} rounds, {DUR / 1000} seconds each.
        Each round, type one correct answer that nobody else picks to score a point.
      </p>
      <div className={s.countBadge}>
        <div className={s.countDot} />
        {n} {n === 1 ? "player" : "players"} in room <strong style={{ marginLeft: 4 }}>{code}</strong>
      </div>
      <AvatarGrid players={players} myUid={myUid} />
    </div>
  );
}

// ---------- round ----------
function Clock({ room, left }: { room: Room; left: number }) {
  const cat = catOf(room);
  const prompt = cat ? categoryPrompt(cat[0]) : "";
  const secs = Math.ceil(left / 1000);
  const low = left <= 5000;
  return (
    <div className={cx(s.card, s.stack)}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <p className={s.eyebrow}>Round {room.round} of {room.total}</p>
        <ProgressDots total={room.total} current={room.round} />
      </div>
      <h1 className={s.cat}>{prompt}</h1>
      <div className={cx(s.row, s.spread)}>
        <div className={cx(s.secs, low && s.secsLow)} aria-live="off">{secs}</div>
        <span className={cx(s.muted, s.small)}>seconds left</span>
      </div>
      <div className={cx(s.bar, low && s.barLow)}>
        <i style={{ transform: `scaleX(${left / DUR})` }} />
      </div>
    </div>
  );
}

function PlayerRound({ room, code, uid, left, mine }: {
  room: Room; code: string; uid: string; left: number; mine: MyAnswer | null;
}) {
  const [text, setText] = useState("");
  const [sentText, setSentText] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const sending = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const saved = mine && mine.gen === room.gen && mine.round === room.round ? mine.text : null;
  const locked = saved ?? sentText;

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  async function submit(auto: boolean) {
    if (locked !== null || sending.current) return;
    const t = text.trim().slice(0, 60);
    if (!t) { if (!auto) setMsg("Type an answer first."); return; }
    sending.current = true; setSentText(t); setMsg("");
    try {
      await setDoc(doc(getClientDb(), ROOMS, code, "answers", uid),
        { gen: room.gen, round: room.round, text: t, at: Date.now() });
    } catch {
      setSentText(null);
      setMsg(left > 0 ? "Your answer didn't send. Try again." : "Time ran out before your answer sent.");
    }
    sending.current = false;
  }

  // Auto-submit when time hits zero.
  useEffect(() => {
    if (left === 0 && locked === null) void submit(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0]);

  return (
    <div className={s.stack}>
      <Clock room={room} left={left} />
      {locked !== null ? (
        <div className={s.locked}>
          <span className={s.lockedIcon}><IconLock /></span>
          {locked}
        </div>
      ) : (
        <div className={cx(s.card, s.stack)}>
          <input ref={inputRef} className={s.input} value={text} maxLength={60}
            placeholder="Type your answer" aria-label="Your answer"
            autoComplete="off" autoCapitalize="off" spellCheck={false}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === "Enter" && submit(false)} />
          <button className={s.btn} onClick={() => submit(false)}>Lock in answer</button>
          {msg && <p className={s.err} role="alert">{msg}</p>}
        </div>
      )}
    </div>
  );
}

function HostRound({ room, left, answered, total, onClose, err }: {
  room: Room; left: number; answered: number; total: number; onClose: () => void; err: string;
}) {
  return (
    <div className={s.stack}>
      <Clock room={room} left={left} />
      <div className={cx(s.card, s.stack)}>
        <h2>Answers coming in</h2>
        <div className={s.countBadge}>
          <div className={s.countDot} />
          {answered} of {total} answered
        </div>
        <button className={cx(s.btn, s.btnGhost)} onClick={onClose}>Close round now</button>
        {err && <p className={s.err} role="alert">{err}</p>}
      </div>
    </div>
  );
}

// ---------- reveal ----------
function Reveal({ room, players, uid, host, onNext, busy, err }: {
  room: Room; players: Player[]; uid: string; host: boolean; onNext: () => void; busy: boolean; err: string;
}) {
  const cat = catOf(room), res = room.results || [];
  const groups = new Map<string, { status: RoundResult["status"]; text: string; items: RoundResult[] }>();
  res.forEach(r => {
    const k = r.status === "none" ? "~none"
      : r.status === "invalid" ? "~bad:" + norm(r.text)
      : r.canon;
    if (!groups.has(k)) groups.set(k, {
      status: r.status,
      text: (r.status === "unique" || r.status === "dup") ? r.canon : r.text,
      items: [],
    });
    groups.get(k)!.items.push(r);
  });
  const order = { unique: 0, dup: 1, invalid: 2, none: 3 };
  const list = [...groups.values()].sort((a, b) => order[a.status] - order[b.status]);
  const last = room.round >= room.total;
  return (
    <div className={s.stack}>
      <div className={cx(s.card, s.stack)}>
        <div>
          <p className={s.eyebrow}>Round {room.round} of {room.total} — results</p>
          <h1 className={s.catSmall}>{cat ? cat[0] : ""}</h1>
        </div>
        <ProgressDots total={room.total} current={room.round} />
        {list.map((gr, i) => {
          const mine = gr.items.some(r => r.uid === uid);
          const tag = gr.status === "unique" ? "Only one · +1"
            : gr.status === "dup" ? `Cancelled · ×${gr.items.length}`
            : gr.status === "invalid" ? "Not on the list"
            : "No answer";
          const cls = cx(
            s.group,
            gr.status === "unique" && s.one,
            (gr.status === "dup" || gr.status === "none") && s.dup,
            gr.status === "invalid" && s.bad,
            mine && s.me,
          );
          return (
            <div key={i} className={cls} style={{ animationDelay: `${i * 60}ms` }}>
              <div style={{ minWidth: 0 }}>
                <div className={cx(s.ans, (gr.status === "unique" || gr.status === "dup") && s.cap)}>
                  {gr.status === "none" ? "No answer" : gr.text}
                </div>
                <div className={s.who}>{gr.items.map(r => r.name).join(", ")}</div>
              </div>
              <span className={s.tag}>{tag}</span>
            </div>
          );
        })}
        <details className={s.details}>
          <summary>See all valid answers</summary>
          <p>{(room.key || []).join(", ")}</p>
        </details>
      </div>
      <div className={cx(s.card, s.stack)}>
        <h2>Scores</h2>
        <Board players={players} scores={room.scores} uid={uid} />
      </div>
      {host && (
        <button className={s.btn} onClick={onNext} disabled={busy}>
          {last ? "Show final results" : "Next round →"}
        </button>
      )}
      {!host && <p className={s.notice} style={{ textAlign: "center" }}>Waiting for the games master…</p>}
      {err && <p className={s.err} role="alert">{err}</p>}
    </div>
  );
}

// ---------- final ----------
function Final({ room, players, uid, host, onNew, busy, err }: {
  room: Room; players: Player[]; uid: string; host: boolean; onNew: () => void; busy: boolean; err: string;
}) {
  const rows = players
    .map(p => ({ uid: p.uid, name: p.name, points: room.scores[p.uid] || 0 }))
    .sort((a, b) => b.points - a.points);
  const top = rows.length ? rows[0].points : 0;
  const winners = rows.filter(r => r.points === top).map(r => r.name);
  const iWon = rows.some(r => r.uid === uid && r.points === top && rows.filter(x => x.points === top).length === 1);

  return (
    <div className={s.stack}>
      <div className={cx(s.card, s.stack)}>
        <div className={s.winnerBanner}>
          <span className={s.winnerEmoji}>{iWon ? "🏆" : rows.length ? "🎉" : "🎮"}</span>
          <div className={s.winnerTitle}>
            {!rows.length ? "Game over"
              : winners.length === 1 ? `${winners[0]} wins!`
              : `Tie: ${winners.join(" & ")}`}
          </div>
        </div>
        <Board players={players} scores={room.scores} uid={uid} />
      </div>
      {host
        ? <button className={s.btn} onClick={onNew} disabled={busy}>Play again</button>
        : <p className={s.notice} style={{ textAlign: "center" }}>Waiting for the games master to start a new game.</p>
      }
      {err && <p className={s.err} role="alert">{err}</p>}
    </div>
  );
}

// ---------- main ----------
function OnlyOne() {
  const sp = useSearchParams();
  const code = (sp.get("room") || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);

  const [uid, setUid] = useState<string | null>(null);
  const [authErr, setAuthErr] = useState("");
  const [room, setRoom] = useState<Room | null | undefined>(undefined);
  const [players, setPlayers] = useState<Player[]>([]);
  const [playersLoaded, setPlayersLoaded] = useState(false);
  const [mine, setMine] = useState<MyAnswer | null>(null);
  const [hostAnswers, setHostAnswers] = useState<Record<string, MyAnswer>>({});
  const [connErr, setConnErr] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [offset, setOffset] = useState(0);
  const [offsetKnown, setOffsetKnown] = useState(false);
  const seenRound = useRef<{ k: string; local: number }>({ k: "", local: 0 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const closingKey = useRef("");
  const retryAt = useRef(0);

  // Sign in anonymously + measure clock offset
  useEffect(() => {
    let dead = false;
    ensureUser()
      .then(u => { if (!dead) setUid(u.uid); })
      .catch(() => { if (!dead) setAuthErr("Could not connect. Check your connection and reload."); });
    (async () => {
      for (let attempt = 0; attempt < 6 && !dead; attempt++) {
        let best: { rtt: number; off: number } | null = null;
        for (let i = 0; i < 3; i++) {
          try {
            const t0 = Date.now();
            const j = await (await fetch("/api/only-one/time", { cache: "no-store" })).json();
            const rtt = Date.now() - t0, off = j.now - (t0 + rtt / 2);
            if (typeof j.now === "number" && (!best || rtt < best.rtt)) best = { rtt, off };
          } catch { /* retry */ }
        }
        if (best) { if (!dead) { setOffset(best.off); setOffsetKnown(true); } return; }
        await new Promise(r => setTimeout(r, 2000));
      }
    })();
    return () => { dead = true; };
  }, []);

  // Live Firestore listeners
  useEffect(() => {
    if (!uid || code.length !== 4) return;
    const rref = doc(getClientDb(), ROOMS, code);
    const bad = () => setConnErr(true);
    const u1 = onSnapshot(rref, snap => {
      setRoom(snap.exists() ? parseRoom(snap.data()) : null);
      setConnErr(false);
    }, bad);
    const u2 = onSnapshot(collection(rref, "players"), snap => {
      setPlayers(snap.docs.map(d => ({
        uid: d.id,
        name: String(d.data().name || "Player"),
        at: d.data().joinedAt?.toMillis?.() ?? Date.now(),
      })).sort((a, b) => a.at - b.at));
      setPlayersLoaded(true);
    }, bad);
    const u3 = onSnapshot(doc(rref, "answers", uid),
      snap => setMine(snap.exists() ? (snap.data() as MyAnswer) : null),
      () => { /* no answer doc yet */ });
    return () => { u1(); u2(); u3(); setRoom(undefined); setPlayersLoaded(false); setMine(null); };
  }, [uid, code]);

  const isHost = !!(room && uid && room.hostUid === uid);

  // Host reads all answers
  useEffect(() => {
    if (!isHost || code.length !== 4) return;
    const u = onSnapshot(collection(doc(getClientDb(), ROOMS, code), "answers"), snap => {
      const m: Record<string, MyAnswer> = {};
      snap.docs.forEach(d => { m[d.id] = d.data() as MyAnswer; });
      setHostAnswers(m);
    }, () => { /* ignore */ });
    return () => { u(); setHostAnswers({}); };
  }, [isHost, code]);

  // 4 ticks/sec during rounds
  const phase = room?.phase;
  useEffect(() => {
    if (phase !== "round") return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [phase]);

  const startedAt = room?.startedAt ?? null;
  const roundKey = room && room.phase === "round" && startedAt != null
    ? room.gen + "|" + room.round : "";
  if (roundKey && seenRound.current.k !== roundKey)
    seenRound.current = { k: roundKey, local: Date.now() };
  const localStart = startedAt == null ? null
    : offsetKnown ? startedAt - offset : seenRound.current.local;
  const tickNow = Math.max(now, seenRound.current.local);
  const left = room && room.phase === "round"
    ? (localStart == null ? DUR : Math.min(DUR, Math.max(0, localStart + DUR - tickNow)))
    : DUR;

  // Auto-close round (host)
  async function closeRound() {
    if (!room || !isHost) return;
    const k = room.gen + "|" + room.round;
    if (closingKey.current === k) return;
    closingKey.current = k;
    try {
      const token = await getClientAuth().currentUser!.getIdToken();
      const r = await fetch("/api/only-one/score", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ room: code, gen: room.gen, round: room.round }),
      });
      if (!r.ok) throw new Error("score failed");
      setErr("");
    } catch {
      closingKey.current = ""; retryAt.current = Date.now() + 3000;
      setErr("Could not score the round. Retrying…");
    }
  }
  useEffect(() => {
    if (!isHost || !room || room.phase !== "round" || localStart == null) return;
    if (Date.now() >= localStart + DUR + GRACE && Date.now() > retryAt.current) void closeRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, isHost, room, localStart]);

  // Host actions
  async function act(fn: () => Promise<void>, fail: string) {
    if (busy) return;
    setBusy(true); setErr("");
    try { await fn(); } catch { setErr(fail); }
    setBusy(false);
  }
  const rref = () => doc(getClientDb(), ROOMS, code);

  const startGame = () => act(async () => {
    const scores: Record<string, number> = {};
    players.forEach(p => { scores[p.uid] = 0; });
    await updateDoc(rref(), {
      gen: (room!.gen || 0) + 1, phase: "round", round: 1, total: ROUNDS,
      order: pickRoundOrder(ROUNDS),
      startedAt: serverTimestamp(), scores, results: null, key: null,
    });
  }, "Could not start the game. Try again.");

  const nextRound = () => act(async () => {
    if (room!.round >= room!.total) await updateDoc(rref(), { phase: "final" });
    else await updateDoc(rref(), {
      phase: "round", round: room!.round + 1,
      startedAt: serverTimestamp(), results: null, key: null,
    });
  }, "Could not continue. Try again.");

  const newGame = () => act(async () => {
    await updateDoc(rref(), { phase: "lobby", round: 0, scores: {}, results: null, key: null });
  }, "Could not reset the game. Try again.");

  const removePlayer = (pid: string) =>
    act(() => deleteDoc(doc(rref(), "players", pid)), "Could not remove that player.");

  // ---------- render ----------
  let role = "";
  let body: React.ReactNode;
  const iAmPlayer = !!uid && players.some(p => p.uid === uid);

  if (authErr) {
    body = <Message title="Connection problem" body={authErr} />;
  } else if (!uid) {
    body = <Message title="Connecting…" loading />;
  } else if (code.length !== 4) {
    body = <Landing uid={uid} />;
  } else if (connErr) {
    body = <Message title="Connection lost" body="Reload the page to rejoin." />;
  } else if (room === undefined || !playersLoaded) {
    body = <Message title="Joining room…" body={code} loading />;
  } else if (room === null) {
    body = (
      <Message title="Room not found"
        body={`No room with the code ${code}. Check the code with your games master.`}>
        <Link href="/games/only-one" className={s.btn} style={{ textDecoration: "none" }}>
          Back
        </Link>
      </Message>
    );
  } else {
    role = isHost ? "Games master" : iAmPlayer ? "Player" : "";

    if (room.phase === "lobby") {
      body = (!isHost && !iAmPlayer)
        ? <JoinName code={code} uid={uid} />
        : <Lobby code={code} host={isHost} players={players} myUid={uid}
            onStart={startGame} onRemove={removePlayer} busy={busy} err={err} />;

    } else if (room.phase === "round") {
      const answered = Object.values(hostAnswers)
        .filter(a => a.gen === room.gen && a.round === room.round).length;
      if (isHost)
        body = <HostRound room={room} left={left} answered={answered}
                 total={players.length} onClose={closeRound} err={err} />;
      else if (iAmPlayer)
        body = <PlayerRound key={room.gen + "-" + room.round}
                 room={room} code={code} uid={uid} left={left} mine={mine} />;
      else
        body = (
          <div className={s.stack}>
            <Clock room={room} left={left} />
            <Message title="Game in progress" body="You can watch this round and join the next game." />
          </div>
        );

    } else if (room.phase === "reveal") {
      body = <Reveal room={room} players={players} uid={uid} host={isHost}
               onNext={nextRound} busy={busy} err={err} />;
    } else {
      body = <Final room={room} players={players} uid={uid} host={isHost}
               onNew={newGame} busy={busy} err={err} />;
    }
  }

  return (
    <div className={s.root}>
      <div className={s.top}>
        <Link href="/games" className={s.back}><IconBack />Games</Link>
        <div className={s.brand}>
          <span className={s.brandOnly}>Only </span>
          <span className={s.brandOne}>One</span>
        </div>
        <div className={s.role}>{role}</div>
      </div>
      {body}
    </div>
  );
}

export default function OnlyOnePage() {
  return (
    <Suspense fallback={
      <div className={s.root}>
        <Message title="Loading…" loading />
      </div>
    }>
      <OnlyOne />
    </Suspense>
  );
}
