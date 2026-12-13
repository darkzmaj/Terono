/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Button } from "@components/Button";
import { copyToClipboard } from "@utils/clipboard";
import { openUserProfile } from "@utils/discord";
import { findByPropsLazy } from "@webpack";
import { ChannelStore, FluxDispatcher, Modal, NavigationRouter, openModal, ReadStateStore, RelationshipStore, RestAPI, SelectedChannelStore, useEffect, useRef, UserStore, useState } from "@webpack/common";

import { tc } from "./classes";
import { settings } from "./settings";
import { toast } from "./toast";

/* ================= small tools =================
   - Search tools: a button next to the chat search opens every picture and video of the chat as a grid, every link
     (and a search *inside* the links: "kori" finds coolify.kori.my, which Discord's search doesn't), or every file.
     It uses Discord's own search, page by page, gently paced.
   - A "Blocked" button next to "Add Friend" with everyone you've blocked or ignored, since Discord moved that list
     deep into the settings.
   The buttons are put in place by one cheap check a second, and only on the pages that have them. */

const RelationshipActions = findByPropsLazy("unblockUser", "removeFriend");

/* ================= search tools ================= */

type Mode = "pictures" | "videos" | "links" | "files";
const MODES: [Mode, string][] = [["pictures", "Pictures"], ["videos", "Videos"], ["links", "Links"], ["files", "Files"]];
interface Hit {
    key: string; msg: string; channel: string; guild?: string; author: string; time: string; url: string; thumb?: string; video?: boolean; name?: string; size?: number; host?: string;
    // a link's embed, as Discord shows it under the message
    embed?: { site?: string; title?: string; text?: string; image?: string; color?: string; };
}

const PAGE = 25;
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const URL_IN_TEXT = /https?:\/\/[^\s<>()"']+/g;

function searchBase(channelId: string, wholeServer: boolean) {
    const c = ChannelStore.getChannel(channelId);
    if (c?.guild_id) return { url: `/guilds/${c.guild_id}/messages/search`, query: wholeServer ? {} : { channel_id: channelId }, guild: c.guild_id };
    return { url: `/channels/${channelId}/messages/search`, query: {}, guild: undefined };
}

// one page of Discord's search; waits and retries while the index is warming up or on a rate limit
async function searchPage(url: string, query: Record<string, unknown>, offset: number): Promise<{ total: number; messages: any[]; }> {
    for (let tries = 0; tries < 6; tries++) {
        try {
            const r: any = await RestAPI.get({ url, query: { ...query, offset, include_nsfw: true }, retries: 1 } as any);
            if (r.status === 202) { await sleep((r.body?.retry_after ?? 2) * 1000); continue; }
            return { total: r.body.total_results ?? 0, messages: (r.body.messages ?? []).map((m: any[]) => m[0]).filter(Boolean) };
        } catch (e: any) {
            if (e?.status === 429) { await sleep(((e.body?.retry_after ?? 2) * 1000) + 250); continue; }
            throw e;
        }
    }
    throw new Error("Discord's search is busy, try again in a moment");
}

function hitsOf(m: any, mode: Mode, guild?: string): Hit[] {
    const base = { msg: m.id, channel: m.channel_id, guild, author: m.author?.global_name || m.author?.username || "", time: m.timestamp };
    const out: Hit[] = [];
    // pictures (GIFs included) and videos are kept apart: each tab shows only its own kind
    if (mode === "pictures") {
        for (const a of m.attachments ?? []) {
            if ((a.content_type ?? "").startsWith("image/")) out.push({ ...base, key: a.id, url: a.url, thumb: `${a.proxy_url}${a.proxy_url.includes("?") ? "&" : "?"}width=240&height=240`, name: a.filename });
        }
        for (const [i, e] of (m.embeds ?? []).entries()) {
            const img = e.image ?? e.thumbnail;
            if (img?.proxy_url && (e.type === "image" || e.type === "gifv")) out.push({ ...base, key: `${m.id}-e${i}`, url: e.url ?? img.url, thumb: img.proxy_url, name: e.title ?? "" });
        }
    } else if (mode === "videos") {
        for (const a of m.attachments ?? []) {
            if ((a.content_type ?? "").startsWith("video/")) out.push({ ...base, key: a.id, url: a.url, thumb: a.proxy_url, video: true, name: a.filename });
        }
        for (const [i, e] of (m.embeds ?? []).entries()) {
            if (e.type !== "gifv" && (e.type === "video" || e.video?.url)) out.push({ ...base, key: `${m.id}-e${i}`, url: e.url ?? e.video.url, thumb: e.thumbnail?.proxy_url ?? e.video?.proxy_url, video: true, name: e.title ?? "" });
        }
    } else if (mode === "files") {
        for (const a of m.attachments ?? []) if (!/^(image|video)\//.test(a.content_type ?? "")) out.push({ ...base, key: a.id, url: a.url, name: a.filename, size: a.size });
    } else {
        const urls = new Set<string>([...(m.content?.match(URL_IN_TEXT) ?? []), ...(m.embeds ?? []).map((e: any) => e.url).filter(Boolean)]);
        for (const u of urls) {
            let host = "";
            try { host = new URL(u).host; } catch { continue; }
            const url = u.replace(/[.,;:!?]+$/, "");
            const e = (m.embeds ?? []).find((x: any) => x.url === url || x.url === u);
            const img = e?.thumbnail?.proxy_url ?? e?.image?.proxy_url;
            out.push({
                ...base, key: `${m.id}-${u}`, url, host,
                embed: e && (e.title || e.description || img) ? {
                    site: e.provider?.name ?? e.author?.name, title: e.title, text: e.description?.slice(0, 220),
                    image: img && `${img}${img.includes("?") ? "&" : "?"}width=160&height=160`, color: typeof e.color === "number" ? `#${e.color.toString(16).padStart(6, "0")}` : undefined,
                } : undefined,
            });
        }
    }
    return out;
}

const HAS: Record<Mode, string[]> = { pictures: ["image"], videos: ["video"], links: ["link"], files: ["file"] };

function SearchTools({ channelId, initial, close }: { channelId: string; initial: Mode; close(): void; }) {
    const c = ChannelStore.getChannel(channelId);
    const [mode, setMode] = useState<Mode>(initial);
    const [whole, setWhole] = useState(false);
    const [q, setQ] = useState("");
    const [hits, setHits] = useState<Hit[]>([]);
    const [state, setState] = useState({ loading: false, done: false, seen: 0, total: 0, error: "" });
    const run = useRef(0);

    // a keyword for links / files is matched inside the URL / file name, so the whole chat is read for it
    async function load(reset: boolean) {
        const id = reset ? ++run.current : run.current;
        const { url, query, guild } = searchBase(channelId, whole);
        let offset = reset ? 0 : state.seen;
        if (reset) setHits([]);
        setState(s => ({ ...s, loading: true, error: "", done: false, ...(reset ? { seen: 0, total: 0 } : {}) }));
        const w = q.trim().toLowerCase();
        let found = 0;
        try {
            // without a keyword one page at a time ("Load more"); with one, keep reading until something is found or it ends
            // Discord's has:file also matches pictures and videos, which the Files tab leaves out: keep reading like for a keyword
            const deep = !!w || mode === "files";
            for (let pages = 0; pages < (deep ? 40 : 2); pages++) {
                const { total, messages } = await searchPage(url, { ...query, has: HAS[mode] }, offset);
                if (id !== run.current) return;
                offset += messages.length;
                const add = messages.flatMap(m => hitsOf(m, mode, guild)).filter(h => !w || `${h.url} ${h.name ?? ""}`.toLowerCase().includes(w));
                found += add.length;
                setHits(h => { const keys = new Set(h.map(x => x.key)); return [...h, ...add.filter(x => !keys.has(x.key))]; });
                const done = !messages.length || offset >= total || offset >= 9975;
                setState(s => ({ ...s, seen: offset, total, done }));
                if (done || (!deep && found >= PAGE) || (deep && found >= (w ? 60 : PAGE))) break;
                await sleep(400);
            }
        } catch (e: any) {
            if (id === run.current) setState(s => ({ ...s, error: e?.body?.message ?? e?.message ?? String(e) }));
        }
        if (id === run.current) setState(s => ({ ...s, loading: false }));
    }

    useEffect(() => { load(true); }, [mode, whole]);

    const jump = (h: Hit) => { close(); NavigationRouter.transitionTo(`/channels/${h.guild ?? "@me"}/${h.channel}/${h.msg}`); };
    const when = (t: string) => new Date(t).toLocaleDateString();

    return (
        <div className="dz-st">
            <div className="dz-st-bar">
                {MODES.map(([m, label]) => (
                    <button key={m} className={`dz-chip ${mode === m ? "dz-on" : ""}`} onClick={() => setMode(m)}>{label}</button>
                ))}
                <span className="dz-grow" />
                {c?.guild_id && (
                    <select className="dz-input" value={whole ? "server" : "channel"} onChange={e => setWhole(e.currentTarget.value === "server")} aria-label="Where">
                        <option value="channel">This channel</option>
                        <option value="server">Whole server</option>
                    </select>
                )}
            </div>
            <div className="dz-st-bar">
                <input className="dz-input dz-grow" placeholder={mode === "links" ? "Search inside links, e.g. kori (finds coolify.kori.my)" : mode === "files" ? "Search file names" : `Search ${mode === "videos" ? "video" : "picture"} names or links`}
                    value={q} onChange={e => setQ(e.currentTarget.value)} onKeyDown={e => { if (e.key === "Enter") load(true); }} />
                <Button size="small" onClick={() => load(true)}>Search</Button>
            </div>

            {mode === "pictures" || mode === "videos"
                ? <div className="dz-st-grid">{hits.map(h => (
                    <button key={h.key} className="dz-st-media" title={`${h.author} · ${when(h.time)}${h.name ? ` · ${h.name}` : ""}`} onClick={() => jump(h)}>
                        {h.video && !h.thumb?.match(/\.(png|jpe?g|webp|gif)(\?|$)/i) ? <video src={h.thumb ?? h.url} muted preload="metadata" /> : <img src={h.thumb} alt="" loading="lazy" />}
                        {h.video && <span className="dz-st-play">▶</span>}
                        <span className="dz-st-cap">{h.name || h.author}</span>
                    </button>
                ))}</div>
                : <div className="dz-st-list">{hits.map(h => (
                    <div key={h.key} className="dz-st-row">
                        {mode === "files" && <span className="dz-st-ext">{(h.name?.match(/\.([a-z0-9]{1,5})$/i)?.[1] ?? "file").toUpperCase()}</span>}
                        <div className="dz-st-text" onClick={() => jump(h)} role="button" tabIndex={0}>
                            <b>{mode === "links" ? h.host : h.name}</b>
                            <span>{mode === "links" ? h.url : `${((h.size ?? 0) / 1024 / 1024).toFixed(2)} MB`}</span>
                            <small>{h.author} · {when(h.time)}</small>
                            {h.embed && (
                                <div className="dz-st-embed" style={h.embed.color ? { borderLeftColor: h.embed.color } : undefined}>
                                    <div className="dz-st-embed-text">
                                        {h.embed.site && <small>{h.embed.site}</small>}
                                        {h.embed.title && <b>{h.embed.title}</b>}
                                        {h.embed.text && <span>{h.embed.text}</span>}
                                    </div>
                                    {h.embed.image && <img src={h.embed.image} alt="" loading="lazy" />}
                                </div>
                            )}
                        </div>
                        <Button size="small" variant="secondary" onClick={() => { copyToClipboard(h.url); toast("Copied.", "success"); }}>Copy</Button>
                        <Button size="small" variant="secondary" onClick={() => VencordNative.native.openExternal(h.url)}>Open</Button>
                    </div>
                ))}</div>}

            <div className="dz-st-foot">
                <span>{state.error ? `Couldn't search: ${state.error}` : state.loading ? `Reading messages… ${state.seen}${state.total ? ` of ${state.total}` : ""}` : `${hits.length} found${state.total ? ` in ${state.seen} of ${state.total} messages` : ""}`}</span>
                {!state.done && !state.loading && !state.error && <Button size="small" variant="secondary" onClick={() => load(false)}>Load more</Button>}
            </div>
        </div>
    );
}

export function openSearchTools(mode: Mode = "pictures") {
    const channelId = SelectedChannelStore.getChannelId();
    if (!channelId) return toast("Open a chat first.", "message");
    openModal(props => (
        <Modal {...props} title="Search this chat" size="lg">
            <SearchTools channelId={channelId} initial={mode} close={props.onClose} />
        </Modal>
    ));
}

/* ================= blocked people ================= */

function BlockedList() {
    const [, rerender] = useState(0);
    const ids = [...new Set([...(RelationshipStore as any).getBlockedIDs(), ...(RelationshipStore as any).getIgnoredIDs()])] as string[];
    if (!ids.length) return <p className="dz-look-note">You haven't blocked or ignored anyone.</p>;
    return (
        <div className="dz-st-list">
            {ids.map(id => {
                const u = UserStore.getUser(id);
                const blocked = RelationshipStore.isBlocked(id);
                return (
                    <div key={id} className="dz-st-row">
                        {u && <img className="dz-blocked-av" src={u.getAvatarURL(undefined, 40)} alt="" />}
                        <div className="dz-st-text" onClick={() => openUserProfile(id)} role="button" tabIndex={0}>
                            <b>{u?.globalName || u?.username || id}</b>
                            <small>{blocked ? "Blocked" : "Ignored"}{u ? ` · ${u.username}` : ""}</small>
                        </div>
                        <Button size="small" variant="secondary" onClick={async () => {
                            try {
                                if (blocked) await RelationshipActions.unblockUser(id, { location: "ContextMenu" });
                                else await RelationshipActions.unignoreUser(id, "ContextMenu");
                                rerender(x => x + 1);
                            } catch { toast("Couldn't do that, try again.", "failure"); }
                        }}>{blocked ? "Unblock" : "Unignore"}</Button>
                    </div>
                );
            })}
        </div>
    );
}

export function openBlocked() {
    openModal(props => (
        <Modal {...props} title="Blocked & ignored" size="md">
            <BlockedList />
        </Modal>
    ));
}

/* ================= putting the buttons in ================= */

const SEARCH_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Zm2 0v7.6l3.3-3.3a1 1 0 0 1 1.4 0l2.3 2.3 1.3-1.3a1 1 0 0 1 1.4 0L18 12.6V5H6Zm9 3.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM9 19h6a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2Z"/></svg>';

/* Read where you are: with Discord in front and the chat scrolled to the bottom, the open channel is marked read.
   Discord does this itself, but not always (the "new messages since…" bar stays and needs Mark as Read); this does
   what that button does, once per new message. */
let lastAck = "";
function autoRead() {
    if (!settings.store.autoRead || !document.hasFocus()) return;
    const id = SelectedChannelStore.getChannelId();
    if (!id || !ReadStateStore.hasUnread(id)) return;
    const sc = document.querySelector<HTMLElement>('[class*="messagesWrapper"] [class*="scroller"]');
    if (!sc || sc.scrollHeight - sc.scrollTop - sc.clientHeight > 8) return;
    const messageId = ReadStateStore.lastMessageId(id);
    if (!messageId || lastAck === `${id}:${messageId}`) return;
    lastAck = `${id}:${messageId}`;
    FluxDispatcher.dispatch({ type: "BULK_ACK", context: "APP", channels: [{ channelId: id, messageId, readStateType: 0 }] });
}

function ensureButtons() {
    if (document.hidden) return;
    autoRead();
    const s = settings.store;
    // chat header: next to the search bar
    const search = s.searchTools ? document.querySelector<HTMLElement>('[class*="toolbar_"] > [class*="search_"]') : null;
    const have = document.querySelector(".dz-st-btn");
    if (search && (!have || have.nextElementSibling !== search)) {
        have?.remove();
        const sample = search.parentElement?.querySelector<HTMLElement>('[class*="iconWrapper_"]');
        const b = document.createElement("div");
        b.className = `${sample?.className ?? ""} dz-st-btn`;
        b.setAttribute("role", "button");
        b.setAttribute("aria-label", "Pictures, links and files");
        b.tabIndex = 0;
        b.title = "Pictures, links and files in this chat";
        b.innerHTML = SEARCH_ICON;
        b.dataset.dzAction = "search";
        search.before(b);
    } else if (!search) have?.remove();

    // friends page: right after the last tab (Pending), before "Add Friend"
    const add = s.blockedButton ? document.querySelector<HTMLElement>(tc(".tabBar__133bf .addFriend__133bf")) : null;
    const blocked = document.querySelector(".dz-blocked-btn");
    if (add && blocked && blocked.nextElementSibling !== add) add.before(blocked);
    if (add && !blocked) {
        const sample = add.parentElement?.querySelector<HTMLElement>(tc(".item__133bf:not(.addFriend__133bf)"));
        const b = document.createElement("div");
        b.className = `${sample?.className.replace(/\bselected\S*/g, "") ?? ""} dz-blocked-btn`;
        b.setAttribute("role", "button");
        b.tabIndex = 0;
        b.textContent = "Blocked";
        b.dataset.dzAction = "blocked";
        add.before(b);
    } else if (!add) blocked?.remove();
}

/* ---------- inside Discord's own search ----------
   Clicking Discord's search box opens its filter list (from:, has:, mentions:, …). A "Terono" group is added under
   it with Pictures, Videos, Links and Files, which open the search above on that tab. It copies the classes of
   Discord's own rows, so it looks like part of the list. */

const MODE_ICONS: Record<Mode, string> = {
    pictures: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0",
    videos: "M3 6h13v12H3zM16 10l5-3v10l-5-3",
    links: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    files: "M6 3h8l4 4v14H6zM14 3v4h4",
};

const MODE_NOTES: Record<Mode, string> = {
    pictures: "every picture and GIF in this chat",
    videos: "every video in this chat",
    links: "every link, and search inside them",
    files: "every other file in this chat",
};

function injectSearchGroup() {
    if (!settings.store.searchTools) return false;
    const list = [...document.querySelectorAll<HTMLElement>('[class*="layer_"] ul[class*="groupWrapper_"]')].find(u => u.querySelector('[class*="item_"]'));
    if (!list) return false;
    const container = list.parentElement!;
    if (container.querySelector(".dz-sx")) return true;
    const header = list.querySelector<HTMLElement>('[class*="groupHeader_"]');
    const itemWrap = list.querySelector<HTMLElement>('[class*="itemContainer_"]');
    const item = itemWrap?.querySelector<HTMLElement>('[class*="item_"]');
    const group = document.createElement("ul");
    group.className = `${list.className} dz-sx`;
    group.setAttribute("aria-label", "Terono");
    const h = document.createElement("div");
    h.className = `${header?.className ?? ""} dz-sx-head`;
    h.textContent = "Terono";
    group.append(h);
    for (const [mode, label] of MODES) {
        const wrap = document.createElement("div");
        wrap.className = itemWrap?.className ?? "";
        const row = document.createElement("div");
        row.className = `${item?.className ?? ""} dz-sx-item`;
        row.setAttribute("role", "button");
        row.tabIndex = -1;
        row.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${MODE_ICONS[mode]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><div><div class="dz-sx-label">${label}</div><div class="dz-sx-sub">${MODE_NOTES[mode]}</div></div>`;
        row.dataset.dzAction = `search:${mode}`;
        wrap.append(row);
        group.append(wrap);
    }
    list.after(group);
    return true;
}

// the list appears a moment after the box is clicked and is rebuilt while typing: look for it briefly then
let sxTries = 0;
let sxTimer = 0;
function watchSearchList() {
    clearTimeout(sxTimer);
    sxTries = 0;
    const tick = () => { injectSearchGroup(); if (++sxTries < 20) sxTimer = window.setTimeout(tick, 100); };
    tick();
}
const isSearchBox = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest('[class*="toolbar_"] [class*="search_"]');
const onSearchFocus = (e: Event) => { if (isSearchBox(e.target)) watchSearchList(); };

/* Every button Terono adds (search, Blocked, the Terono rows in Discord's search) is handled here, on the document,
   by its data-dz-action, not by a handler on the button: Discord re-renders those places and a re-created or moved
   button then still works. Pointer-down, before Discord's search list closes itself on the same press. */
function act(t: HTMLElement) {
    const a = t.dataset.dzAction!;
    if (a === "blocked") return openBlocked();
    if (a.startsWith("search:")) (document.activeElement as HTMLElement | null)?.blur?.();
    openSearchTools((a.split(":")[1] as Mode | undefined) ?? undefined);
}
function onPointer(e: PointerEvent) {
    if (e.button !== 0) return;
    const t = (e.target as Element | null)?.closest?.<HTMLElement>("[data-dz-action]");
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    act(t);
}
function onKey(e: KeyboardEvent) {
    if (e.key !== "Enter" && e.key !== " ") return;
    const t = (e.target as Element | null)?.closest?.<HTMLElement>("[data-dz-action]");
    if (t) { e.preventDefault(); act(t); }
}

let timer = 0;

// The channel / DM list and the member list hide their sideways scrollbar but can still be scrolled sideways (Discord
// scrolling an item into view, a trackpad, shift + wheel) when something in them is a few pixels too wide: everything
// then shifted left and got cut off. They're put straight back; the server list (which scrolls sideways on purpose
// when it's at the top or bottom) is left alone.
let sideLists = "";
function onSideScroll(e: Event) {
    const t = e.target;
    if (!(t instanceof HTMLElement) || !t.scrollLeft) return;
    sideLists ||= tc(".sidebarList__5e434, .membersWrap_c8ffbb, .members_c8ffbb");
    if (t.closest(sideLists)) t.scrollLeft = 0;
}

export function startTools() {
    document.addEventListener("scroll", onSideScroll, { capture: true, passive: true });
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("keydown", onKey, true);
    timer = window.setInterval(ensureButtons, 1000);
    document.addEventListener("focusin", onSearchFocus, true);
    document.addEventListener("input", onSearchFocus, true);
    document.addEventListener("mouseup", onSearchFocus, true);
}

export function stopTools() {
    document.removeEventListener("scroll", onSideScroll, true);
    document.removeEventListener("pointerdown", onPointer, true);
    document.removeEventListener("keydown", onKey, true);
    document.removeEventListener("focusin", onSearchFocus, true);
    document.removeEventListener("input", onSearchFocus, true);
    document.removeEventListener("mouseup", onSearchFocus, true);
    clearTimeout(sxTimer);
    document.querySelectorAll(".dz-sx").forEach(e => e.remove());
    clearInterval(timer);
    document.querySelectorAll(".dz-st-btn, .dz-blocked-btn").forEach(e => e.remove());
}

export const TOOLS_CSS = `
.dz-grow { flex: 1; min-width: 160px; }
.dz-chip { padding: 5px 11px; border-radius: 999px; cursor: pointer; font: 600 12px var(--font-primary, "gg sans", sans-serif); color: var(--text-muted, #aaa);
    background: color-mix(in srgb, var(--dz-text, #f1f2f4) 5%, transparent); border: 1px solid color-mix(in srgb, var(--dz-text, #f1f2f4) 8%, transparent); }
.dz-chip.dz-on { color: #fff; border-color: transparent; background: var(--dz-accent, #429cff); }
.dz-sx { border-top: 1px solid color-mix(in srgb, var(--dz-text, #f1f2f4) 8%, transparent); margin-top: 4px; padding-top: 4px; }
.dz-sx-head { font: 600 12px/16px var(--font-primary, "gg sans", sans-serif); color: var(--text-muted, #aaa); }
.dz-sx-item { cursor: pointer; display: flex; align-items: center; gap: 12px; }
.dz-sx-item:hover { background: var(--background-modifier-hover, rgb(255 255 255 / 6%)); }
.dz-sx-item svg { flex: none; color: var(--interactive-normal, var(--text-muted, #aaa)); }
.dz-sx-label { font: 500 14px/18px var(--font-primary, "gg sans", sans-serif); color: var(--text-default, var(--text-normal, #fff)); }
.dz-sx-sub { font: 500 14px/18px var(--font-primary, "gg sans", sans-serif); color: var(--text-muted, #aaa); }
.dz-st { display: flex; flex-direction: column; gap: 10px; padding-bottom: 14px; }
.dz-st, .dz-st * { scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--dz-accent, #429cff) 50%, transparent) transparent; }
.dz-st-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.dz-st-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(128px, 1fr)); gap: 6px; max-height: 58vh; overflow-y: auto; }
.dz-st-media { position: relative; aspect-ratio: 1; padding: 0; border: 0; border-radius: 10px; overflow: hidden; cursor: pointer; background: color-mix(in srgb, var(--dz-text, #f1f2f4) 6%, transparent); }
.dz-st-media img, .dz-st-media video { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .15s ease; }
.dz-st-media:hover img, .dz-st-media:hover video { transform: scale(1.04); }
.dz-st-cap { position: absolute; left: 0; right: 0; bottom: 0; padding: 14px 6px 4px; font-size: 11px; line-height: 1.2; text-align: left; color: #fff;
    background: linear-gradient(transparent, rgb(0 0 0 / 75%)); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dz-st-ext { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 10px; font: 800 11px var(--font-primary, "gg sans", sans-serif);
    color: var(--dz-accent, #429cff); background: color-mix(in srgb, var(--dz-accent, #429cff) 14%, transparent); }
.dz-st-embed { display: flex; gap: 10px; margin-top: 6px; padding: 8px 10px; border-radius: 8px; border-left: 3px solid color-mix(in srgb, var(--dz-text, #f1f2f4) 25%, transparent);
    background: color-mix(in srgb, var(--dz-text, #f1f2f4) 5%, transparent); }
.dz-st-embed .dz-st-embed-text small { color: var(--text-muted, #aaa); }
.dz-st-embed-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dz-st-embed .dz-st-embed-text b { font-size: 13px; color: var(--text-link, #00a8fc); }
.dz-st-embed .dz-st-embed-text span { font-size: 12px; color: var(--text-muted, #aaa); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.dz-st-embed img { flex: none; width: 72px; height: 72px; object-fit: cover; border-radius: 6px; }
.dz-st-play { position: absolute; inset: auto 6px 6px auto; padding: 2px 6px; border-radius: 6px; font-size: 11px; color: #fff; background: rgb(0 0 0 / 60%); }
.dz-st-list { display: flex; flex-direction: column; max-height: 58vh; overflow-y: auto; }
.dz-st-row { display: flex; align-items: center; gap: 8px; padding: 8px 4px; border-top: 1px solid color-mix(in srgb, var(--dz-text, #f1f2f4) 6%, transparent); }
.dz-st-row:first-child { border-top: none; }
.dz-st-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px; cursor: pointer; color: var(--text-default, #fff); }
.dz-st-text span { font-size: 12px; color: var(--dz-accent, #429cff); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dz-st-text small { font-size: 11px; color: var(--text-muted, #aaa); }
.dz-st-text:hover b { text-decoration: underline; }
.dz-st-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 12px; color: var(--text-muted, #aaa); }
.dz-blocked-av { width: 32px; height: 32px; border-radius: 50%; }
.dz-st-btn svg { display: block; }
`;
