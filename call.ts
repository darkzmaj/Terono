/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { findByPropsLazy, findStoreLazy } from "@webpack";
import { FluxDispatcher } from "@webpack/common";

import { settings } from "./settings";
import { streaming } from "./streammode";

/* ================= ambient mode =================
   The colors of the stream you're watching glow softly around it, like YouTube's ambient mode. Discord's call view
   itself is left exactly as it is. The glow is a small canvas that takes a picture of the stream 4 times a second,
   blurred and stretched by the GPU: a soft glow needs no more, and it leaves the stream's frames to the stream (a
   second video element redrew the glow at the stream's full frame rate on the viewer's PC). The canvas is big enough
   for Chromium to keep it on the GPU (smaller ones are drawn by the CPU, which pulled every sampled frame back off
   the GPU and made streams stutter). */

interface Glow { glow: HTMLCanvasElement; ctx: CanvasRenderingContext2D | null; video: HTMLVideoElement; host: HTMLElement; ro: ResizeObserver; timer: number; }
const glows = new Map<HTMLVideoElement, Glow>();
// the glow box (CSS px, scaled up by the GPU) and the canvas behind it (above Chromium's 256x256 GPU threshold)
const GW = 64, GH = 36, CW = 384, CH = 216;
const SAMPLE_MS = 250;

function sizeGlow(g: Glow) {
    const w = g.host.clientWidth, h = g.host.clientHeight;
    g.glow.style.setProperty("--dz-sx", String(w * 1.14 / GW));
    g.glow.style.setProperty("--dz-sy", String(h * 1.24 / GH));
    g.glow.style.left = `${-w * .07}px`;
    g.glow.style.top = `${-h * .12}px`;
}

function stopGlow(g: Glow) {
    clearInterval(g.timer);
    g.ro.disconnect();
    g.glow.remove();
    g.host.classList.remove("dz-amb-host");
}

function syncGlows() {
    const want = new Set<HTMLVideoElement>();
    // not while you're streaming yourself: your PC is encoding then, and the glow would be a second copy to draw
    if (settings.store.callAmbient && !streaming()) {
        // the big streams in the call view (focused or in the grid), not the small tiles: Discord's current build
        // dropped the old focused-view wrapper, so pick by size instead of by class
        for (const v of document.querySelectorAll<HTMLVideoElement>("[class*=callContainer_] [data-selenium-video-tile] video:not(.dz-ambient)")) {
            // streams glow in the grid too (a stream tile there is ~300px wide); cameras only when they're big
            const tile = v.closest("[data-selenium-video-tile]");
            const stream = !!tile?.querySelector('[class*="liveIndicator"], [class*="streamPreview"]') || /\bLIVE\b/.test(tile?.textContent ?? "");
            if (v.clientWidth >= (stream ? 240 : 420)) want.add(v);
        }
    }
    for (const [v, g] of glows) if (!want.has(v) || !g.host.isConnected) { stopGlow(g); glows.delete(v); }
    for (const v of want) {
        if (glows.has(v)) continue;
        // the tile clips its corners, so the glow goes on the box around it
        const host = v.closest<HTMLElement>("[data-selenium-video-tile]")?.parentElement;
        if (!host) continue;
        host.classList.add("dz-amb-host");
        // the glow is placed relative to the box: give it a position only if Discord didn't
        if (getComputedStyle(host).position === "static") host.style.position = "relative";
        const glow = Object.assign(document.createElement("canvas"), { className: "dz-ambient", width: CW, height: CH });
        glow.setAttribute("aria-hidden", "true");
        host.prepend(glow);
        const ctx = glow.getContext("2d", { alpha: false, desynchronized: true });
        const g: Glow = { glow, ctx, video: v, host, ro: new ResizeObserver(() => sizeGlow(g)), timer: 0 };
        const sample = () => {
            if (document.hidden || !ctx || v.readyState < 2 || !v.videoWidth) return;
            try { ctx.drawImage(v, 0, 0, CW, CH); } catch { /* frame not ready */ }
        };
        g.timer = window.setInterval(sample, SAMPLE_MS);
        g.ro.observe(host);
        sizeGlow(g);
        glows.set(v, g);
        sample();
    }
}

/* ---------- start / stop ---------- */

let frame = 0;
let observer: MutationObserver | null = null;
let watchTimer = 0;
let watched: Element | null = null;

const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; syncGlows(); }); };

export const applyAmbient = schedule;

// the observer only runs while a call view is on screen
function watchCall() {
    const view = document.querySelector("[class*=callContainer_]");
    if (view === watched) return;
    observer?.disconnect();
    watched = view;
    if (view) {
        observer ??= new MutationObserver(schedule);
        observer.observe(view, { childList: true, subtree: true });
    }
    schedule();
}

export function startCall() {
    watchTimer = window.setInterval(watchCall, 1000);
    watchCall();
}

export function stopCall() {
    clearInterval(watchTimer);
    observer?.disconnect();
    observer = null;
    watched = null;
    cancelAnimationFrame(frame);
    frame = 0;
    for (const g of glows.values()) stopGlow(g);
    glows.clear();
}

/* ---------- smooth streaming ----------
   Measured on a real stream: Discord sends a free account's stream at about 4 Mbps whatever the resolution, so 1440p
   or "source" spreads that over too many pixels and has no headroom when the upload gets busy (ping jumping from 20 to
   270 ms, dropped frames, freezes, big delay). 1080p at 60 fps was smooth every time and looks sharper at the same
   bitrate. Packet priority (QoS) asks the router to send Discord's packets first; Discord still has the setting but
   no longer shows it. Nothing changes until the button is pressed. */

const StreamSettings = findStoreLazy("ApplicationStreamingSettingsStore");
const MediaEngine = findStoreLazy("MediaEngineStore");
const AudioActions = findByPropsLazy("setQoS", "setNoiseSuppression");

export function streamState() {
    let q: { resolution?: number; fps?: number; } = {};
    let qos = false;
    try { q = StreamSettings.getState?.() ?? {}; } catch { }
    try { qos = !!MediaEngine.getQoS?.(); } catch { }
    return { resolution: q.resolution ?? 0, fps: q.fps ?? 0, qos };
}

export function smoothStreaming() {
    FluxDispatcher.dispatch({ type: "STREAM_UPDATE_SETTINGS", preset: 3, resolution: 1080, frameRate: 60 });
    try { AudioActions.setQoS(true); } catch { /* not on this build: the resolution alone does most of it */ }
}

export const CALL_CSS = `
.dz-ambient { position: absolute; width: 64px !important; height: 36px !important; object-fit: fill; z-index: -1; pointer-events: none; transform-origin: 0 0;
    transform: scale(var(--dz-sx, 20), var(--dz-sy, 20)); filter: blur(3px) saturate(1.5); opacity: .6; will-change: transform; animation: dz-amb-in .5s ease both; }
.dz-amb-host { overflow: visible !important; isolation: isolate; }
@keyframes dz-amb-in { from { opacity: 0; } }
`;
