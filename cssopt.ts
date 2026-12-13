/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

/* ================= faster CSS =================
   Chrome files every style rule under the last class (or id, or tag) of its selector, and checks a rule only against
   elements that have it. A selector that ends in :is(.a, .b, ...) has no such class, so Chrome checks it against every
   element on the page at every style update: measured on a busy Discord, 65 such Terono rules cost 165 of Terono's
   192 ms of selector time while switching chats (and Discord's whole style work doubled with Terono on).

   This rewrites  X :is(.a, .b > .c)  into  X .a, X .b > .c  before the CSS goes in, so each part is filed under its
   own class. :is() counts every branch as specific as its most specific one; the split branches are padded back up to
   that with :not() of a class / id / tag that never exists, so which rule wins stays exactly the same. Everything
   else (at-rules, nesting, other selectors) is passed through untouched. */

type Spec = [number, number, number];

const cmp = (a: Spec, b: Spec) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
const add = (a: Spec, b: Spec): Spec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// split on top-level occurrences of a character (outside (), [] and strings)
function splitTop(s: string, sep: string) {
    const out: string[] = [];
    let depth = 0, quote = "", start = 0;
    for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (quote) { if (ch === "\\") i++; else if (ch === quote) quote = ""; continue; }
        if (ch === "\"" || ch === "'") quote = ch;
        else if (ch === "(" || ch === "[") depth++;
        else if (ch === ")" || ch === "]") depth--;
        else if (ch === sep && depth === 0) { out.push(s.slice(start, i)); start = i + 1; }
    }
    out.push(s.slice(start));
    return out;
}

// index where the rightmost compound selector starts (after the last top-level combinator), or -1 when none
function lastCombinator(sel: string) {
    let depth = 0, quote = "", at = -1;
    for (let i = 0; i < sel.length; i++) {
        const ch = sel[i];
        if (quote) { if (ch === "\\") i++; else if (ch === quote) quote = ""; continue; }
        if (ch === "\"" || ch === "'") quote = ch;
        else if (ch === "(" || ch === "[") depth++;
        else if (ch === ")" || ch === "]") depth--;
        else if (depth === 0 && (ch === " " || ch === ">" || ch === "+" || ch === "~")) at = i;
    }
    return at;
}

const hasCombinator = (sel: string) => lastCombinator(sel.trim()) >= 0;

// the closing ")" for the "(" at index open
function closing(s: string, open: number) {
    let depth = 0, quote = "";
    for (let i = open; i < s.length; i++) {
        const ch = s[i];
        if (quote) { if (ch === "\\") i++; else if (ch === quote) quote = ""; continue; }
        if (ch === "\"" || ch === "'") quote = ch;
        else if (ch === "(") depth++;
        else if (ch === ")" && --depth === 0) return i;
    }
    return -1;
}

// specificity of a complex selector (enough for what Terono writes: classes, ids, tags, attributes, pseudo-classes)
export function specificity(sel: string): Spec {
    let s: Spec = [0, 0, 0];
    const t = sel.trim();
    for (let i = 0; i < t.length;) {
        const ch = t[i];
        if (ch === " " || ch === ">" || ch === "+" || ch === "~" || ch === "*" || ch === "&") { i++; continue; }
        if (ch === "#") { s = add(s, [1, 0, 0]); i++; while (i < t.length && /[\w-]/.test(t[i])) i++; continue; }
        if (ch === ".") { s = add(s, [0, 1, 0]); i++; while (i < t.length && /[\w-]/.test(t[i])) i++; continue; }
        if (ch === "[") { s = add(s, [0, 1, 0]); let d = 0; for (; i < t.length; i++) { if (t[i] === "[") d++; else if (t[i] === "]" && --d === 0) { i++; break; } } continue; }
        if (ch === ":") {
            const el = t[i + 1] === ":";
            let j = i + (el ? 2 : 1);
            while (j < t.length && /[\w-]/.test(t[j])) j++;
            const name = t.slice(i + (el ? 2 : 1), j).toLowerCase();
            let args = "";
            if (t[j] === "(") { const end = closing(t, j); args = t.slice(j + 1, end); j = end + 1; }
            if (el || ["before", "after", "first-line", "first-letter"].includes(name)) s = add(s, [0, 0, 1]);
            else if (name === "where") { /* nothing */ } else if (["is", "not", "has", "matches"].includes(name)) {
                let best: Spec = [0, 0, 0];
                for (const a of splitTop(args, ",")) { const sp = specificity(a); if (cmp(sp, best) > 0) best = sp; }
                s = add(s, best);
            } else if (name === "nth-child" || name === "nth-last-child") {
                s = add(s, [0, 1, 0]);
                const of = args.match(/\bof\b([\s\S]*)$/);
                if (of) { let best: Spec = [0, 0, 0]; for (const a of splitTop(of[1], ",")) { const sp = specificity(a); if (cmp(sp, best) > 0) best = sp; } s = add(s, best); }
            } else s = add(s, [0, 1, 0]);
            i = j;
            continue;
        }
        if (/[a-zA-Z]/.test(ch)) { s = add(s, [0, 0, 1]); while (i < t.length && /[\w-]/.test(t[i])) i++; continue; }
        i++;
    }
    return s;
}

// :not() of something that never exists, adding exactly the missing specificity
function pad(missing: Spec) {
    return ":not(#dz-x)".repeat(missing[0]) + ":not(.dz-x)".repeat(missing[1]) + ":not(dz-x)".repeat(missing[2]);
}

// X :is(A, B)Y  ->  [X AY, X BY], padded; null when the selector isn't one of those
function expand(sel: string): string[] | null {
    const t = sel.trim();
    const cut = lastCombinator(t);
    const compound = t.slice(cut + 1);
    const at = compound.indexOf(":is(");
    if (at < 0) return null;
    const open = at + 3, end = closing(compound, open);
    if (end < 0) return null;
    const before = compound.slice(0, at), after = compound.slice(end + 1);
    // something else in the compound still gives it a class to be filed under: nothing to gain
    if (/[.#]|^[a-zA-Z]/.test(before)) return null;
    // only pseudo-classes / pseudo-elements may follow, and no second :is()/:has() to keep it simple
    if (after && !/^(:{1,2}[\w-]+(\([^()]*\))?)+$/.test(after)) return null;
    const args = splitTop(compound.slice(open + 1, end), ",").map(a => a.trim()).filter(Boolean);
    if (!args.length) return null;
    // with something before :is() in the same compound, the arguments have to be single compounds
    if (before && args.some(hasCombinator)) return null;
    const prefix = t.slice(0, cut + 1) + before;
    let best: Spec = [0, 0, 0];
    const specs = args.map(a => { const sp = specificity(a); if (cmp(sp, best) > 0) best = sp; return sp; });
    // a pseudo-element after the branch must stay last: the padding goes before it
    const pe = after.match(/(::?(before|after|placeholder|selection|marker|first-line|first-letter|backdrop|-webkit-[\w-]+)(\([^()]*\))?)$/i);
    const afterPc = pe ? after.slice(0, after.length - pe[0].length) : after, afterPe = pe ? pe[0] : "";
    const missing = specs.map(s => [best[0] - s[0], best[1] - s[1], best[2] - s[2]] as Spec);
    // padding can only add: a branch that would need fewer classes than it has (an #id beside classes) can't match
    // exactly, so the selector stays as written
    if (missing.some(m => m.some(v => v < 0))) return null;
    return args.map((a, k) => `${prefix}${a}${pad(missing[k])}${afterPc}${afterPe}`);
}

function rewriteSelectorList(prelude: string) {
    const parts = splitTop(prelude, ",");
    let changed = false;
    const out: string[] = [];
    for (const p of parts) {
        // nested rules (&) are left as Discord / the browser wrote them
        const e = p.includes("&") ? null : expand(p);
        if (e) { changed = true; out.push(...e); } else out.push(p.trim());
    }
    return changed ? out.join(",\n") : prelude;
}

// walk the stylesheet: style rules get their selectors rewritten, grouping at-rules are walked into, the rest kept
function walk(css: string): string {
    let out = "", i = 0;
    while (i < css.length) {
        // comments pass through
        if (css.startsWith("/*", i)) { const e = css.indexOf("*/", i + 2); const end = e < 0 ? css.length : e + 2; out += css.slice(i, end); i = end; continue; }
        const brace = findTop(css, i, "{"), semi = findTop(css, i, ";");
        if (brace < 0 || (semi >= 0 && semi < brace && css.slice(i, semi).trim().startsWith("@"))) {
            // @import / @charset statements, or trailing text
            const end = semi >= 0 && (brace < 0 || semi < brace) ? semi + 1 : css.length;
            out += css.slice(i, end); i = end; continue;
        }
        const prelude = css.slice(i, brace);
        const close = matchBrace(css, brace);
        const body = css.slice(brace + 1, close);
        const head = prelude.trim();
        if (head.startsWith("@")) {
            const grouping = /^@(media|supports|container|layer|scope|document)\b/i.test(head);
            out += prelude + "{" + (grouping ? walk(body) : body) + "}";
        } else {
            let sel = prelude;
            if (!body.includes("{")) {
                const r = rewriteSelectorList(prelude);
                if (r !== prelude) sel = leading(prelude) + r + trailing(prelude);
            }
            out += sel + "{" + body + "}";
        }
        i = close + 1;
    }
    return out;
}

const leading = (s: string) => s.slice(0, s.length - s.trimStart().length);
const trailing = (s: string) => s.slice(s.trimEnd().length);

function findTop(s: string, from: number, ch: string) {
    let quote = "", paren = 0;
    for (let i = from; i < s.length; i++) {
        const c = s[i];
        if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; continue; }
        if (c === "\"" || c === "'") quote = c;
        else if (c === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); i = e < 0 ? s.length : e + 1; }
        else if (c === "(") paren++;
        else if (c === ")") paren--;
        else if (c === ch && paren === 0) return i;
    }
    return -1;
}

function matchBrace(s: string, open: number) {
    let depth = 0, quote = "";
    for (let i = open; i < s.length; i++) {
        const c = s[i];
        if (quote) { if (c === "\\") i++; else if (c === quote) quote = ""; continue; }
        if (c === "\"" || c === "'") quote = c;
        else if (c === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); i = e < 0 ? s.length : e + 1; }
        else if (c === "{") depth++;
        else if (c === "}" && --depth === 0) return i;
    }
    return s.length - 1;
}

const cache = new Map<string, string>();

/** The same CSS, with selectors ending in :is(...) split so Chrome can file them under a class. */
export function fastCss(css: string) {
    let out = cache.get(css);
    if (out === undefined) {
        try { out = walk(css); } catch { out = css; }
        if (cache.size > 40) cache.clear();
        cache.set(css, out);
    }
    return out;
}
