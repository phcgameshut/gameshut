"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc, serverTimestamp,
} from "firebase/firestore";
import { ensureUser, getClientDb, getClientAuth } from "@/lib/firebaseClient";
import { CATS, DUR, GRACE, ROUNDS, norm, shuffle, type RoundResult } from "@/lib/games/onlyOneCore";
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
    hostUid: d.hostUid, phase: d.phase || "lobby", gen: d.gen || 0, round: d.round || 0, total: d.total || ROUNDS,
    order: d.order || [], startedAt: d.startedAt?.toMillis?.() ?? null, results: d.results || null,
    scores: d.scores || {}, key: d.key || null,
  };
}
const catOf = (r: Room) => CATS[r.order[r.round - 1]];

// ---------- small icons (SVG, no emoji) ----------
const IconBack = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6" /></svg>
);
const IconCopy = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
);

// ---------- shared pieces ----------
function Message({ title, body, children }: { title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className={cx(s.card, s.stack)}>
      <h2>{title}</h2>
      {body && <p className={s.notice}>{body}</p>}
      {children}
    </div>
  );
}

function Board({ players, scores, uid }: { players: Player[]; scores: Record<string, number>; uid: string }) {
  const rows = players.map(p => ({ uid: p.uid, name: p.name, points: scores[p.uid] || 0 }))
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  let prev: number | null = null, rank = 0;
  return (
    <ol className={s.board}>
      {rows.map((p, i) => {
        if (prev === null || p.points !== prev) rank = i + 1;
        prev = p.points;
        return (
          <li key={p.uid} className={p.uid === uid ? s.mine : ""}>
            <span className={s.rk}>{rank}</span>
            <span className={s.nm}>{p.name}{p.uid === uid ? " (you)" : ""}</span>
            <span className={s.pt}>{p.points}</span>
          </li>
        );
      })}
      {!rows.length && <li><span /><span className={s.muted}>No players</span><span /></li>}
    </ol>
  );
}

function Names({ players, onRemove }: { players: Player[]; onRemove?: (uid: string) => void }) {
  return (
    <ul className={s.names}>
      {players.map(p => (
        <li key={p.uid} className={onRemove ? "" : s.noRemove}>
          {p.name}
          {onRemove && <button className={cx(s.btn, s.btnGhost, s.btnTiny)} aria-label={"Remove " + p.name} onClick={() => onRemove(p.uid)}>Remove</button>}
        </li>
      ))}
      {!players.length && <li className={cx(s.muted, s.noRemove)}>Nobody has joined yet</li>}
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
    if (c.length !== 4) { setMsg("Room codes have 4 letters or numbers."); return; }
    router.push("/games/only-one?room=" + c);
  }
  async function host() {
    if (!adminCode.trim()) { setMsg("Enter the admin access code to host."); return; }
    setBusy(true); setMsg("");
    try {
      const token = await getClientAuth().currentUser!.getIdToken();
      const r = await fetch("/api/only-one/create", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ adminCode }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 403 ? "That admin access code is not correct." : (j.error || "Could not create the room."));
      router.push("/games/only-one?room=" + j.code);
    } catch (e: any) { setMsg(e.message || "Could not create the room."); setBusy(false); }
  }
  void uid;
  return (
    <div className={s.stack}>
      <div className={cx(s.card, s.stack)}>
        <h2>Join a game</h2>
        <p className={s.notice}>Ask the games master for the 4-letter room code, or open the link they shared.</p>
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
        <button className={cx(s.btn, s.btnGhost)} onClick={host} disabled={busy}>{busy ? "Creating room..." : "Create room"}</button>
      </div>
      {msg && <p className={s.err} role="alert">{msg}</p>}
    </div>
  );
}

// ---------- join with a name (inside a room, lobby only) ----------
function JoinName({ code, uid }: { code: string; uid: string }) {
  const [name, setName] = useState(() => { try { return localStorage.getItem("only-one-name") || ""; } catch { return ""; } });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function go() {
    const n = name.trim().slice(0, 20);
    if (!n) { setMsg("Type a name to join."); return; }
    try { localStorage.setItem("only-one-name", n); } catch { /* ignore */ }
    setBusy(true); setMsg("");
    try { await setDoc(doc(getClientDb(), ROOMS, code, "players", uid), { name: n, joinedAt: serverTimestamp() }); }
    catch { setMsg("Could not join. The game may have already started."); setBusy(false); }
  }
  return (
    <div className={cx(s.card, s.stack)}>
      <h2>Join room {code}</h2>
      <p className={s.notice}>Pick the name that shows on the leaderboard.</p>
      <input className={s.input} value={name} maxLength={20} placeholder="Your name" aria-label="Your name" autoComplete="off"
        onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && go()} />
      <button className={s.btn} onClick={go} disabled={busy}>Join game</button>
      {msg && <p className={s.err} role="alert">{msg}</p>}
    </div>
  );
}

// ---------- lobby ----------
function Lobby({ code, host, players, onStart, onRemove, busy, err }: {
  code: string; host: boolean; players: Player[]; onStart: () => void; onRemove: (u: string) => void; busy: boolean; err: string;
}) {
  const [copied, setCopied] = useState(false);
  function copy() {
    const url = window.location.origin + "/games/only-one?room=" + code;
    navigator.clipboard?.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => {});
  }
  const n = players.length;
  if (host) return (
    <div className={cx(s.card, s.stack)}>
      <h2>Waiting for players</h2>
      <p className={s.notice}>Players join with this room code and a name. You run the game and do not play. You need at least 2 players. Each game has {ROUNDS} rounds of {DUR / 1000} seconds.</p>
      <div className={s.code} aria-label={"Room code " + code.split("").join(" ")}>{code}</div>
      <button className={cx(s.btn, s.btnGhost)} onClick={copy}><IconCopy />{copied ? "Link copied" : "Copy invite link"}</button>
      <span className={cx(s.muted, s.small)}>{n} {n === 1 ? "player" : "players"}</span>
      <Names players={players} onRemove={onRemove} />
      <button className={s.btn} onClick={onStart} disabled={busy || n < 2}>Start game</button>
      {err && <p className={s.err} role="alert">{err}</p>}
    </div>
  );
  return (
    <div className={cx(s.card, s.stack)}>
      <h2>You are in</h2>
      <p className={s.notice}>Waiting for the games master to start. {ROUNDS} rounds, {DUR / 1000} seconds each.</p>
      <span className={cx(s.muted, s.small)}>{n} {n === 1 ? "player" : "players"} in room {code}</span>
      <Names players={players} />
    </div>
  );
}

// ---------- round ----------
function Clock({ room, left }: { room: Room; left: number }) {
  const cat = catOf(room);
  return (
    <div className={cx(s.card, s.stack)}>
      <div>
        <p className={s.eyebrow}>Round {room.round} of {room.total}</p>
        <h1 className={s.cat}>{cat[0]}</h1>
      </div>
      <div className={cx(s.row, s.spread)}>
        <div className={s.secs} aria-live="off">{Math.ceil(left / 1000)}</div>
        <span className={cx(s.muted, s.small)}>seconds left</span>
      </div>
      <div className={cx(s.bar, left <= 5000 && s.barLow)}><i style={{ transform: `scaleX(${left / DUR})` }} /></div>
    </div>
  );
}

function PlayerRound({ room, code, uid, left, mine }: { room: Room; code: string; uid: string; left: number; mine: MyAnswer | null }) {
  const [text, setText] = useState("");
  const [sentText, setSentText] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const sending = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // The answer lives in Firestore under our own uid, so a reload finds it again and keeps us locked in.
  const saved = mine && mine.gen === room.gen && mine.round === room.round ? mine.text : null;
  const locked = saved ?? sentText;

  useEffect(() => { const t = setTimeout(() => inputRef.current?.focus(), 50); return () => clearTimeout(t); }, []);

  async function submit(auto: boolean) {
    if (locked !== null || sending.current) return;
    const t = text.trim().slice(0, 60);
    if (!t) { if (!auto) setMsg("Type an answer first."); return; }
    sending.current = true; setSentText(t); setMsg("");
    try {
      await setDoc(doc(getClientDb(), ROOMS, code, "answers", uid), { gen: room.gen, round: room.round, text: t, at: Date.now() });
    } catch {
      setSentText(null);
      setMsg(left > 0 ? "Your answer did not send. Try again." : "Time ran out before your answer sent.");
    }
    sending.current = false;
  }

  // Auto-submit whatever is typed when the clock hits zero.
  useEffect(() => { if (left === 0 && locked === null) void submit(true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [left === 0]);

  return (
    <div className={s.stack}>
      <Clock room={room} left={left} />
      {locked !== null ? (
        <div className={s.locked}>Locked in: {locked}</div>
      ) : (
        <div className={cx(s.card, s.stack)}>
          <input ref={inputRef} className={s.input} value={text} maxLength={60} placeholder="Type your answer" aria-label="Your answer"
            autoComplete="off" autoCapitalize="off" spellCheck={false}
            onChange={e => setText(e.target.value)} onKeyDown={e => e.key === "Enter" && submit(false)} />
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
        <p className={s.notice}>{answered} of {total} answered</p>
        <button className={cx(s.btn, s.btnGhost)} onClick={onClose}>Close round now</button>
        {err && <p className={s.err} role="alert">{err}</p>}
      </div>
    </div>
  );
}

// ---------- reveal & final ----------
function Reveal({ room, players, uid, host, onNext, busy, err }: {
  room: Room; players: Player[]; uid: string; host: boolean; onNext: () => void; busy: boolean; err: string;
}) {
  const cat = catOf(room), res = room.results || [];
  const groups = new Map<string, { status: RoundResult["status"]; text: string; items: RoundResult[] }>();
  res.forEach(r => {
    const k = r.status === "none" ? "~none" : r.status === "invalid" ? "~bad:" + norm(r.text) : r.canon;
    if (!groups.has(k)) groups.set(k, { status: r.status, text: (r.status === "unique" || r.status === "dup") ? r.canon : r.text, items: [] });
    groups.get(k)!.items.push(r);
  });
  const order = { unique: 0, dup: 1, invalid: 2, none: 3 };
  const list = [...groups.values()].sort((a, b) => order[a.status] - order[b.status]);
  const last = room.round >= room.total;
  return (
    <div className={s.stack}>
      <div className={cx(s.card, s.stack)}>
        <div>
          <p className={s.eyebrow}>Round {room.round} of {room.total} results</p>
          <h1 className={s.catSmall}>{cat[0]}</h1>
        </div>
        {list.map((gr, i) => {
          const mine = gr.items.some(r => r.uid === uid);
          const tag = gr.status === "unique" ? "Only one +1" : gr.status === "dup" ? "Cancelled x" + gr.items.length
            : gr.status === "invalid" ? "Not on the list" : "No answer";
          const cls = cx(s.group, gr.status === "unique" && s.one, (gr.status === "dup" || gr.status === "none") && s.dup, gr.status === "invalid" && s.bad, mine && s.me);
          return (
            <div key={i} className={cls}>
              <div style={{ minWidth: 0 }}>
                <div className={cx(s.ans, (gr.status === "unique" || gr.status === "dup") && s.cap)}>{gr.status === "none" ? "No answer" : gr.text}</div>
                <div className={s.who}>{gr.items.map(r => r.name).join(", ")}</div>
              </div>
              <span className={s.tag}>{tag}</span>
            </div>
          );
        })}
        <details className={s.details}><summary>See every valid answer</summary><p>{(room.key || []).join(", ")}</p></details>
      </div>
      <div className={cx(s.card, s.stack)}><h2>Scores</h2><Board players={players} scores={room.scores} uid={uid} /></div>
      {host && <button className={s.btn} onClick={onNext} disabled={busy}>{last ? "Show final results" : "Next round"}</button>}
      {err && <p className={s.err} role="alert">{err}</p>}
    </div>
  );
}

function Final({ room, players, uid, host, onNew, busy, err }: {
  room: Room; players: Player[]; uid: string; host: boolean; onNew: () => void; busy: boolean; err: string;
}) {
  const rows = players.map(p => ({ name: p.name, points: room.scores[p.uid] || 0 })).sort((a, b) => b.points - a.points);
  const top = rows.length ? rows[0].points : 0;
  const winners = rows.filter(r => r.points === top).map(r => r.name);
  const title = !rows.length ? "Game over" : winners.length === 1 ? winners[0] + " wins" : "Tie: " + winners.join(", ");
  return (
    <div className={s.stack}>
      <div className={cx(s.card, s.stack)}>
        <p className={s.eyebrow}>Final scores</p>
        <h1 className={s.cat}>{title}</h1>
        <Board players={players} scores={room.scores} uid={uid} />
      </div>
      {host ? <button className={s.btn} onClick={onNew} disabled={busy}>New game</button>
        : <p className={s.notice}>Waiting for the games master to start a new game.</p>}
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
  const [room, setRoom] = useState<Room | null | undefined>(undefined); // undefined = loading, null = no such room
  const [players, setPlayers] = useState<Player[]>([]);
  const [playersLoaded, setPlayersLoaded] = useState(false);
  const [mine, setMine] = useState<MyAnswer | null>(null);
  const [hostAnswers, setHostAnswers] = useState<Record<string, MyAnswer>>({});
  const [connErr, setConnErr] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [offset, setOffset] = useState(0); // server clock minus this device's clock
  const [offsetKnown, setOffsetKnown] = useState(false);
  const seenRound = useRef<{ k: string; local: number }>({ k: "", local: 0 });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const closingKey = useRef("");
  const retryAt = useRef(0);

  // sign in anonymously + measure the clock offset against the server
  useEffect(() => {
    let dead = false;
    ensureUser().then(u => { if (!dead) setUid(u.uid); })
      .catch(() => { if (!dead) setAuthErr("Could not connect. Check your connection and reload."); });
    (async () => {
      // Measure server clock minus device clock. Retry so a flaky first request doesn't leave a wrong clock.
      for (let attempt = 0; attempt < 6 && !dead; attempt++) {
        let best: { rtt: number; off: number } | null = null;
        for (let i = 0; i < 3; i++) {
          try {
            const t0 = Date.now();
            const j = await (await fetch("/api/only-one/time", { cache: "no-store" })).json();
            const rtt = Date.now() - t0, off = j.now - (t0 + rtt / 2);
            if (typeof j.now === "number" && (!best || rtt < best.rtt)) best = { rtt, off };
          } catch { /* try again */ }
        }
        if (best) { if (!dead) { setOffset(best.off); setOffsetKnown(true); } return; }
        await new Promise(r => setTimeout(r, 2000));
      }
    })();
    return () => { dead = true; };
  }, []);

  // live listeners
  useEffect(() => {
    if (!uid || code.length !== 4) return;
    const rref = doc(getClientDb(), ROOMS, code);
    const bad = () => setConnErr(true);
    const u1 = onSnapshot(rref, snap => { setRoom(snap.exists() ? parseRoom(snap.data()) : null); setConnErr(false); }, bad);
    const u2 = onSnapshot(collection(rref, "players"), snap => {
      setPlayers(snap.docs.map(d => ({ uid: d.id, name: String(d.data().name || "Player"), at: d.data().joinedAt?.toMillis?.() ?? Date.now() })).sort((a, b) => a.at - b.at));
      setPlayersLoaded(true);
    }, bad);
    const u3 = onSnapshot(doc(rref, "answers", uid), snap => setMine(snap.exists() ? (snap.data() as MyAnswer) : null), () => { /* no answer yet */ });
    return () => { u1(); u2(); u3(); setRoom(undefined); setPlayersLoaded(false); setMine(null); };
  }, [uid, code]);

  const isHost = !!(room && uid && room.hostUid === uid);

  // only the games master can read every answer (enforced by the security rules)
  useEffect(() => {
    if (!isHost || code.length !== 4) return;
    const u = onSnapshot(collection(doc(getClientDb(), ROOMS, code), "answers"), snap => {
      const m: Record<string, MyAnswer> = {};
      snap.docs.forEach(d => { m[d.id] = d.data() as MyAnswer; });
      setHostAnswers(m);
    }, () => { /* ignore */ });
    return () => { u(); setHostAnswers({}); };
  }, [isHost, code]);

  // 4 ticks a second while a round is running
  const phase = room?.phase;
  useEffect(() => {
    if (phase !== "round") return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [phase]);

  const startedAt = room?.startedAt ?? null;
  // When this device first saw the current round (local clock). Used if the server clock is unknown.
  const roundKey = room && room.phase === "round" && startedAt != null ? room.gen + "|" + room.round : "";
  if (roundKey && seenRound.current.k !== roundKey) seenRound.current = { k: roundKey, local: Date.now() };
  // Round start expressed in this device's clock.
  const localStart = startedAt == null ? null : offsetKnown ? startedAt - offset : seenRound.current.local;
  const tickNow = Math.max(now, seenRound.current.local);
  const left = room && room.phase === "round"
    ? (localStart == null ? DUR : Math.min(DUR, Math.max(0, localStart + DUR - tickNow)))
    : DUR;

  // games master closes the round a little after zero, to allow for slow connections
  async function closeRound() {
    if (!room || !isHost) return;
    const k = room.gen + "|" + room.round;
    if (closingKey.current === k) return;
    closingKey.current = k;
    try {
      const token = await getClientAuth().currentUser!.getIdToken();
      const r = await fetch("/api/only-one/score", {
        method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
        body: JSON.stringify({ room: code, gen: room.gen, round: room.round }),
      });
      if (!r.ok) throw new Error("score failed");
      setErr("");
    } catch {
      closingKey.current = ""; retryAt.current = Date.now() + 3000; setErr("Could not score the round. Retrying.");
    }
  }
  useEffect(() => {
    if (!isHost || !room || room.phase !== "round" || localStart == null) return;
    if (Date.now() >= localStart + DUR + GRACE && Date.now() > retryAt.current) void closeRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, isHost, room, localStart]);

  // games master actions
  async function act(fn: () => Promise<void>, fail: string) {
    if (busy) return;
    setBusy(true); setErr("");
    try { await fn(); } catch { setErr(fail); }
    setBusy(false);
  }
  const rref = () => doc(getClientDb(), ROOMS, code);
  const startGame = () => act(async () => {
    const scores: Record<string, number> = {}; players.forEach(p => { scores[p.uid] = 0; });
    await updateDoc(rref(), {
      gen: (room!.gen || 0) + 1, phase: "round", round: 1, total: ROUNDS,
      order: shuffle(CATS.map((_, i) => i)).slice(0, ROUNDS), startedAt: serverTimestamp(), scores, results: null, key: null,
    });
  }, "Could not start the game. Try again.");
  const nextRound = () => act(async () => {
    if (room!.round >= room!.total) await updateDoc(rref(), { phase: "final" });
    else await updateDoc(rref(), { phase: "round", round: room!.round + 1, startedAt: serverTimestamp(), results: null, key: null });
  }, "Could not continue. Try again.");
  const newGame = () => act(async () => {
    await updateDoc(rref(), { phase: "lobby", round: 0, scores: {}, results: null, key: null });
  }, "Could not reset the game. Try again.");
  const removePlayer = (pid: string) => act(() => deleteDoc(doc(rref(), "players", pid)), "Could not remove that player.");

  // ---------- render ----------
  let role = "";
  let body: React.ReactNode;
  const iAmPlayer = !!uid && players.some(p => p.uid === uid);
  if (authErr) body = <Message title="Connection problem" body={authErr} />;
  else if (!uid) body = <Message title="Connecting to the game" body="One moment..." />;
  else if (code.length !== 4) body = <Landing uid={uid} />;
  else if (connErr) body = <Message title="Connection lost" body="Reload the page to rejoin the game." />;
  else if (room === undefined || !playersLoaded) body = <Message title="Connecting to the game" body={"Joining room " + code + "..."} />;
  else if (room === null) body = (
    <Message title="Room not found" body={"There is no room with the code " + code + ". Check the code with your games master."}>
      <Link href="/games/only-one" className={s.btn} style={{ textDecoration: "none" }}>Back</Link>
    </Message>
  );
  else {
    role = isHost ? "Games master" : iAmPlayer ? "Player" : "";
    if (room.phase === "lobby") {
      body = (!isHost && !iAmPlayer) ? <JoinName code={code} uid={uid} />
        : <Lobby code={code} host={isHost} players={players} onStart={startGame} onRemove={removePlayer} busy={busy} err={err} />;
    } else if (room.phase === "round") {
      const answered = Object.values(hostAnswers).filter(a => a.gen === room.gen && a.round === room.round).length;
      if (isHost) body = <HostRound room={room} left={left} answered={answered} total={players.length} onClose={closeRound} err={err} />;
      else if (iAmPlayer) body = <PlayerRound key={room.gen + "-" + room.round} room={room} code={code} uid={uid} left={left} mine={mine} />;
      else body = <div className={s.stack}><Clock room={room} left={left} /><Message title="Game in progress" body="You can watch this round and join the next game." /></div>;
    } else if (room.phase === "reveal") {
      body = <Reveal room={room} players={players} uid={uid} host={isHost} onNext={nextRound} busy={busy} err={err} />;
    } else {
      body = <Final room={room} players={players} uid={uid} host={isHost} onNew={newGame} busy={busy} err={err} />;
    }
  }

  return (
    <div className={s.root}>
      <div className={s.top}>
        <Link href="/games" className={s.back}><IconBack />Games</Link>
        <div className={s.brand}>Only <span>One</span></div>
        <div className={s.role}>{role}</div>
      </div>
      {body}
    </div>
  );
}

export default function OnlyOnePage() {
  return (
    <Suspense fallback={<div className={s.root}><Message title="Loading" /></div>}>
      <OnlyOne />
    </Suspense>
  );
}
