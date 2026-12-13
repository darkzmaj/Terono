/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import * as DataStore from "@api/DataStore";
import { Button } from "@components/Button";
import { openInviteModal } from "@utils/discord";
import { useState } from "@webpack/common";

import { TERONO_LOGO } from "./assets";
import { BADGE_API, badgesReady } from "./badgeConfig";
import { api, onLive } from "./badges";
import { toast } from "./toast";
import { isOwner } from "./usage";

/* ================= Terono News =================
   Short announcements from darkzmaj, shown to everyone with Terono as a notification card in the corner: live when
   they're posted, or once at the next start for anyone who was offline. "Terono News" (System) turns them off. */

export const INVITE = "4NF45wy2F2";
export const joinDiscord = () => void openInviteModal(INVITE).catch(() => window.open(`https://discord.gg/${INVITE}`, "_blank"));

interface News { id: number; title: string; body: string; link: string | null; created: number; }

const SEEN_KEY = "Terono_newsSeen";
let enabled: () => boolean = () => true;
let offLive: (() => void) | null = null;
let card: HTMLDivElement | null = null;
let hideTimer = 0;

function close() {
    clearTimeout(hideTimer);
    if (!card) return;
    const c = card;
    card = null;
    c.classList.add("dz-news-out");
    setTimeout(() => c.remove(), 220);
}

function show(n: News) {
    if (!enabled()) return;
    void DataStore.set(SEEN_KEY, n.id);
    close();
    const el = card = document.createElement("div");
    el.className = "dz-news";
    el.setAttribute("role", "status");
    const head = document.createElement("div");
    head.className = "dz-news-head";
    head.append(Object.assign(document.createElement("img"), { src: TERONO_LOGO, alt: "" }), Object.assign(document.createElement("span"), { textContent: "Terono News" }));
    const x = Object.assign(document.createElement("button"), { className: "dz-news-x", textContent: "✕", title: "Close" });
    x.setAttribute("aria-label", "Close");
    x.onclick = close;
    head.append(x);
    const title = Object.assign(document.createElement("b"), { className: "dz-news-title", textContent: n.title });
    const body = Object.assign(document.createElement("p"), { className: "dz-news-body", textContent: n.body });
    const actions = document.createElement("div");
    actions.className = "dz-news-actions";
    if (n.link) {
        const a = Object.assign(document.createElement("a"), { className: "dz-news-btn dz-news-main", href: n.link, target: "_blank", rel: "noreferrer", textContent: "Open" });
        actions.append(a);
    }
    const join = Object.assign(document.createElement("button"), { className: `dz-news-btn${n.link ? "" : " dz-news-main"}`, textContent: "Join the Terono Discord" });
    join.onclick = () => { joinDiscord(); close(); };
    actions.append(join);
    el.append(head, title, body, actions);
    // stays while the mouse is on it
    el.onmouseenter = () => clearTimeout(hideTimer);
    el.onmouseleave = () => { hideTimer = window.setTimeout(close, 8000); };
    document.body.append(el);
    hideTimer = window.setTimeout(close, 25000);
}

async function latest() {
    if (!enabled() || !badgesReady()) return;
    try {
        const list = await (await fetch(`${BADGE_API}/news`)).json() as News[];
        const n = list?.[0];
        if (!n) return;
        const seen = await DataStore.get<number>(SEEN_KEY) ?? 0;
        // only news from the last two weeks that this PC hasn't shown yet
        if (n.id > seen && Date.now() - n.created < 14 * 24 * 3600 * 1000) show(n);
    } catch { /* offline: next start */ }
}

export function startNews(isEnabled: () => boolean) {
    enabled = isEnabled;
    offLive = onLive(msg => { if (msg.t === "news" && msg.n) show(msg.n as News); });
    setTimeout(() => void latest(), 6000);
}

export function stopNews() {
    offLive?.();
    offLive = null;
    close();
}

/* ---------- writing news (darkzmaj only) ---------- */

export function NewsComposer() {
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [link, setLink] = useState("");
    const [sure, setSure] = useState(false);
    const [busy, setBusy] = useState(false);
    if (!isOwner()) return null;
    const ready = title.trim() && body.trim() && (!link.trim() || /^https:\/\/\S+$/.test(link.trim()));
    async function send() {
        if (!sure) { setSure(true); setTimeout(() => setSure(false), 4000); return; }
        setBusy(true);
        try {
            await api("/news", "POST", { title: title.trim(), body: body.trim(), link: link.trim() || undefined });
            toast("Sent: everyone with Terono News on sees it now.", "success");
            setTitle(""); setBody(""); setLink(""); setSure(false);
        } catch (e) {
            toast(`Couldn't send: ${e instanceof Error ? e.message : e}`, "failure");
        }
        setBusy(false);
    }
    return (
        <div className="dz-news-compose">
            <p className="dz-look-note">Only you see this. It goes to everyone with Terono right away, as a notification in the corner (people who were offline see it at their next start, up to two weeks).</p>
            <input className="dz-input" placeholder="Title" maxLength={100} value={title} onChange={e => setTitle(e.currentTarget.value)} />
            <textarea className="dz-input dz-news-text" placeholder="What's new" maxLength={1000} value={body} onChange={e => setBody(e.currentTarget.value)} />
            <input className="dz-input" placeholder="Link (optional, https://…)" maxLength={300} value={link} onChange={e => setLink(e.currentTarget.value)} />
            <div className="dz-news-compose-row">
                <Button size="small" variant="secondary" disabled={!ready} onClick={() => show({ id: 0, title: title.trim(), body: body.trim(), link: link.trim() || null, created: Date.now() })}>Preview</Button>
                <Button size="small" disabled={!ready || busy} onClick={send}>{sure ? "Click again to send to everyone" : "Send to everyone"}</Button>
            </div>
        </div>
    );
}

export function JoinDiscordRow() {
    return (
        <div className="dz-join">
            <img src={TERONO_LOGO} alt="" />
            <span><b>Join the Terono Discord</b><small>News, help, sneak peeks and the community.</small></span>
            <Button size="small" onClick={joinDiscord}>Join</Button>
        </div>
    );
}

export const NEWS_CSS = `
.dz-news { position: fixed; right: 20px; bottom: 20px; z-index: 10000; width: 340px; max-width: calc(100vw - 40px); box-sizing: border-box; padding: 14px 16px 16px;
    border-radius: 16px; color: var(--text-default, #fff); font: 400 14px var(--font-primary, "gg sans", sans-serif);
    background: color-mix(in srgb, var(--dz-card, #111214) 94%, var(--dz-accent, #429cff)); border: 1px solid color-mix(in srgb, var(--dz-accent, #429cff) 45%, transparent);
    box-shadow: 0 18px 50px rgb(0 0 0 / 50%), 0 0 0 1px rgb(0 0 0 / 20%); animation: dz-news-in 380ms cubic-bezier(.34, 1.4, .5, 1) both; }
.dz-news-out { animation: dz-news-out 200ms ease both; }
.dz-news-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font: 700 11px var(--font-primary, "gg sans", sans-serif); letter-spacing: .06em; text-transform: uppercase; color: var(--dz-accent, #429cff); }
.dz-news-head img { width: 18px; height: 18px; }
.dz-news-head span { flex: 1; }
.dz-news-x { width: 24px; height: 24px; border: 0; border-radius: 6px; cursor: pointer; font-size: 12px; color: var(--text-muted, #aaa); background: transparent; }
.dz-news-x:hover { color: var(--text-default, #fff); background: color-mix(in srgb, var(--dz-text, #f1f2f4) 10%, transparent); }
.dz-news-title { display: block; margin-bottom: 4px; font-size: 16px; font-weight: 700; }
.dz-news-body { margin: 0 0 12px; line-height: 1.45; white-space: pre-wrap; color: color-mix(in srgb, var(--dz-text, #f1f2f4) 85%, transparent); max-height: 40vh; overflow-y: auto; }
.dz-news-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.dz-news-btn { display: inline-flex; align-items: center; height: 32px; padding: 0 12px; border: 0; border-radius: 8px; cursor: pointer; text-decoration: none !important;
    font: 600 13px var(--font-primary, "gg sans", sans-serif); color: var(--text-default, #fff); background: color-mix(in srgb, var(--dz-text, #f1f2f4) 10%, transparent); }
.dz-news-btn:hover { background: color-mix(in srgb, var(--dz-text, #f1f2f4) 16%, transparent); }
.dz-news-main { color: #fff; background: var(--dz-accent, #429cff); }
.dz-news-main:hover { background: color-mix(in srgb, var(--dz-accent, #429cff) 85%, #fff); }
@keyframes dz-news-in { from { opacity: 0; transform: translateY(16px) scale(.97); } }
@keyframes dz-news-out { to { opacity: 0; transform: translateY(10px); } }
@media (prefers-reduced-motion: reduce) { .dz-news, .dz-news-out { animation: none; } }
.dz-news-compose { display: flex; flex-direction: column; gap: 8px; padding-bottom: 10px; }
.dz-news-compose .dz-input { width: 100%; }
.dz-news-text { height: 96px; padding: 8px 10px; resize: vertical; font: 500 14px var(--font-primary, "gg sans", sans-serif); }
.dz-news-compose-row { display: flex; gap: 8px; flex-wrap: wrap; }
.dz-join { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 12px;
    background: color-mix(in srgb, var(--dz-accent, #429cff) 12%, transparent); border: 1px solid color-mix(in srgb, var(--dz-accent, #429cff) 35%, transparent); }
.dz-join img { width: 28px; height: 28px; }
.dz-join span { flex: 1; display: flex; flex-direction: column; color: var(--text-default, #fff); }
.dz-join small { color: var(--text-muted, #aaa); font-size: 12px; }
`;
