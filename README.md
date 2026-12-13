<p align="center">
  <img src="assets/terono-icon.png" width="112" alt="Terono">
</p>

<h1 align="center">Terono</h1>

<p align="center">A fast, fully customizable Discord look and toolkit by <b>darkzmaj</b>.<br>Windows · macOS · Linux · Browser</p>

<p align="center">
  <img src="assets/screenshots/classic.png" alt="Terono" width="100%">
</p>

## Install

| You use Discord… | Do this |
| --- | --- |
| **on Windows** | Download **[Terono-Setup.exe](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Setup.exe)** and double-click it. If Windows says *"Windows protected your PC"*: **More info → Run anyway** (the file isn't code-signed yet). Discord restarts with Terono. |
| **on macOS or Linux** | Open a terminal and run the command below. Discord restarts with Terono. |
| **in a browser** (Chrome, Brave, Edge, Opera, Firefox) | Download **[Terono-Chromium.zip](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Chromium.zip)** (Firefox: **[Terono-Firefox.zip](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Firefox.zip)**), unzip it, open your extensions page, turn on **Developer mode**, click **Load unpacked** and pick the folder. Switch off the normal Vencord extension if you have it. |
| **with just a theme** (Vencord, BetterDiscord) | See [Theme only](#theme-only) below. |

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/darkzmaj/Terono/main/install.sh | bash
```

Then open the Terono settings: **Ctrl + 1**, the Terono icon next to the ← → arrows, or **Settings → Vencord → Plugins → Terono**.

New to this? The **[step-by-step tutorial](docs/TUTORIAL.md)** walks through installing, every setting, updating and uninstalling.

<details>
<summary>What the installer does</summary>

It brings Git and Node.js if they're missing (Windows: its own copy in the Terono folder, no admin rights needed; macOS via Homebrew), builds Vencord with Terono in a `Terono` folder in your home folder, adds it to Discord and turns Terono on. Your Vencord settings, themes and plugins stay. Vencord only runs extra plugins from a copy built on your own PC; the installer does that for you. The Windows installer is open source ([installer/](installer/)) and logs to `%TEMP%\Terono-Setup.log`.
</details>

## Updating

Nothing to do: Terono updates itself in the background when Discord starts and asks if you want to restart now. You can also click **Check for updates** at the top of the Terono settings. Browser: download the new zip.

## What you get

**Look**
- 17 **presets** with live preview (new: Mango, CyberPunk, Miami, Kiwi and Cowboy, each with its own layout), then change anything. **Default** is normal Discord that you can still recolor and rearrange.
- Colors: primary, text, icons, status, window buttons and an **app border** (color, gradient or your own picture).
- Panels: dark, gray, white or your own color or gradient; sharp to round corners; solid, **glass** or **liquid glass** (moving or still); a picture or video inside them; joined like Discord or as separate cards.
- Embeds in their own color, gradient or glass. Background: animated, static, solid, picture, GIF or video.
- **Decorations** in front of everything, never in the way: Christmas (snow that piles up on the panels and their floors and that you sweep off with the mouse, blinking lights, garland, ornaments, a snowman), Halloween (cobwebs, glowing pumpkins, dead trees, bats, a spider), winter, autumn, Easter, summer, birthday and April Fools, or **your own particles** (draw a shape or use a picture; speed, size, amount, colors, direction). Drawn off Discord's main thread, so it stays smooth.
- **82 fonts** in 10 styles (new: Cyberpunk, Old style and Western) with a search, or your own font file. Your own home logo and your own pictures for Discord's icons.

**Wardrobe** (seen by everyone with Terono)
- Discord's **Nitro profile items, free**: a font, effect (gradient, neon, glow, …) and colors for your name, any **avatar decoration**, **nameplate**, **profile effect** and **profile frame** from Discord's shop, profile card colors and your own **banner** (picture or GIF). Discord draws them itself, in chat, the member list, profiles and calls.
- **Badges:** the **Terono OG** badge for everyone on 1.0.0 – 1.1.5, as many badges of your own as you like, and Discord's badges (now with the Nitro tenure tiers, Gifting Champion and more).
- **People:** give anyone's name your own font and color (only you see it). **Square or rounded profile pictures** for everyone.

**Layout**
- Server list left, top, bottom or right (top and bottom scroll left to right or right to left); channels and members on either side. The open server gets an outline in your color.
- The **Terono logo as Discord's icon** on the taskbar, Start menu and shortcuts (Windows, can be turned off).
- Channel header: name, buttons and search anywhere; hide any button.
- Messages: yours on the right and others on the left, or the other way round.

**Calls & Overlay** *(beta)*
- **Ambient mode:** the colors of the stream you watch glow softly around it, like on YouTube, without slowing the stream.
- **Volume up to 500%** for people and streams (on by default; drag past 200%).
- **Your own sounds:** ringtone, message, join and leave, mute, stream sounds and more, from files on your PC.
- **Terono overlay** over your games, in your Terono look: who's in your call and who's talking, DMs and mentions as they come in. A hotkey makes it clickable: mute, deafen, leave, open a message.

**Tools**
- **Search** every setting and plugin from one box.
- **Pictures, links and files** of a chat in one click (next to the search bar). Search *inside* links: "kori" finds coolify.kori.my.
- **Blocked** button on the friends page (after Pending), with everyone you've blocked or ignored.
- Search a chat's **pictures**, **videos**, **links** or **files**, from a button or right inside Discord's search.
- **Turn Terono's features off** and use Discord as it is (plugins and updates keep working), or keep Terono and park every other plugin.
- **Plugins:** every Vencord plugin with its own search, by category or only the ones that are on, switched on and off instantly.
- **Marks chats read** when you've scrolled to the newest message, so the unread ring never sticks.
- **Bulk mode:** hold Ctrl and click servers, DMs or friends, then right-click one: everything in Discord's menu is done to all of them. Double-click Home to read everything.
- **Profiles:** save everything or only parts (look, layout, features, or pick sections), switch between them, and **share them as a code** (`a//$//K//…`) anyone can paste.
- Auto-translate, chat bar and right-click menu cleanup, role count styles, Terono loading screens.

**Terono News**
- Short announcements from darkzmaj as a notification in the corner (can be turned off), and a one-click **Join the Terono Discord** ([discord.gg/4NF45wy2F2](https://discord.gg/4NF45wy2F2)).

**Reliable**
- **Troubleshooting** in Terono (System): checks the usual causes one by one with a fix button, repairs caches, and **sends a report as a short code** you give to darkzmaj.
- **Terono Setup** checks that Discord opens after installing and puts plain Discord back if it doesn't; Discord also starts without Terono if Terono's files go missing. **Terono Diagnostics** repairs the rest ([see below](#discord-wont-open)).

**Light on your PC**
- Moving effects take a new position twice a second and the GPU glides in between, stop completely while Discord is in the background, and hold still while you watch a stream. **Performance mode** for slower PCs, and **Ultimate performance mode** (requested by BLOODHOUND CIGGA): the same look, lighter.

## Presets

Settings → Terono → **Presets**: **Preview** tries one on your own Discord, **Apply** keeps it (with or without its layout).

| | |
| --- | --- |
| <img src="assets/screenshots/frosted.png" alt="Frosted Glass"> | <img src="assets/screenshots/paper.png" alt="Paper White"> |
| **Frosted Glass** | **Paper White** |
| <img src="assets/screenshots/crimson.png" alt="Crimson Edge"> | <img src="assets/screenshots/emerald.png" alt="Emerald"> |
| **Crimson Edge** | **Emerald** |
| <img src="assets/screenshots/sakura.png" alt="Sakura Glass"> | <img src="assets/screenshots/amber.png" alt="Amber Dock"> |
| **Sakura Glass** | **Amber Dock** |
| <img src="assets/screenshots/lagoon.png" alt="Deep Lagoon"> | <img src="assets/screenshots/mirror.png" alt="Mirror White"> |
| **Deep Lagoon** | **Mirror White** |
| <img src="assets/screenshots/violet.png" alt="Violet Focus"> | <img src="assets/screenshots/minimal.png" alt="Minimal"> |
| **Violet Focus** | **Minimal** |
| <img src="assets/presets/mango.jpg" alt="Mango"> | <img src="assets/presets/cyberpunk.jpg" alt="CyberPunk"> |
| **Mango** | **CyberPunk** |
| <img src="assets/presets/miami.jpg" alt="Miami"> | <img src="assets/presets/kiwi.jpg" alt="Kiwi"> |
| **Miami** | **Kiwi** |
| <img src="assets/presets/cowboy.jpg" alt="Cowboy"> | |
| **Cowboy** | |

The picture at the top is **Terono Classic**.

## Theme only

Just the look, without the plugin's settings and tools:

- **Vencord:** Settings → Vencord → Themes → **Online Themes**, paste this link and save:
  ```
  https://cdn.jsdelivr.net/gh/darkzmaj/Terono@main/theme/Terono.theme.css
  ```
- **BetterDiscord:** put [Terono.theme.css](https://github.com/darkzmaj/Terono/releases/latest/download/Terono.theme.css) in your BetterDiscord `themes` folder.

## Discord won't open?

Download **[Terono-Diagnostics.exe](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Diagnostics.exe)** and double-click it. It tests that Discord really opens, repairs what is broken (damaged settings, missing Terono files, caches, a broken install) **without removing your account, messages or Terono settings**, and writes **Terono-Diagnostics-Report.txt** on your Desktop. If it couldn't fix everything, send that file to darkzmaj ([darkzmaj.com](https://darkzmaj.com)). Terono Setup also checks that Discord opens after installing and puts plain Discord back if it doesn't.

## Found a bug?

Get help at **[darkzmaj.com](https://darkzmaj.com)** (also linked at the top of the Terono settings). In **System → Troubleshooting**, fix what it finds with one click, or **Send report** and give the short code to darkzmaj.

## Privacy

Terono only talks to these services, for the features that use them:

- **Terono server** (Cloudflare): badges and profile looks (name style, decorations, card colors, banner) with your Discord user ID, only what you set yourself; signing in once lets only you change yours. **Shared profiles** are kept under their code (anyone with the code can load it). **Reports** you choose to send are kept 30 days and only the creator can open them. Nothing else.
- **Terono user count:** about once a day a one-way hash of your Discord user ID, and an 'online' mark while Discord is open, so the number of Terono users can be counted. Only the creator can see the number. Turn it off with **System → Privacy → Count me as a Terono user** and nothing is sent.
- **Terono mark:** your Discord user ID is known to the Terono server as a Terono user, so other Terono users see a small Terono mark on your profile.
- **Terono user list:** only if you allow it (asked once, **System → Privacy → Show me in the Terono user list**), the creator can see your username and profile picture in a list of Terono users. Turn it off and you're taken off the list.
- **Google Translate:** only with *Auto-translate* on (off by default).
- **Google Fonts:** fonts other than Discord's own.
- **GitHub / jsDelivr:** updates and preset pictures.
- **DuckDuckGo:** website icons for "domain" connections on profiles.

Your uploaded logos, fonts, backgrounds and icon pictures stay on your PC.

## Manual install (developers)

```bash
git clone https://github.com/Vendicated/Vencord
cd Vencord
git clone https://github.com/darkzmaj/Terono src/userplugins/terono
npx pnpm install --frozen-lockfile
npx pnpm build
npx pnpm inject
```

## License

[GPL-3.0](LICENSE). Third-party parts and their licenses: [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).


