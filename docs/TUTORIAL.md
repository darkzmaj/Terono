# Terono tutorial

Everything from installing to building your own look, step by step.

- [1. Which install is for me?](#1-which-install-is-for-me)
- [2. Install on the Discord app (Windows, macOS, Linux)](#2-install-on-the-discord-app)
- [3. Install in your browser (Chrome, Brave, Edge, Opera, Firefox)](#3-install-in-your-browser)
- [4. Open the Terono settings](#4-open-the-terono-settings)
- [5. Make it yours](#5-make-it-yours)
- [6. Save looks as profiles](#6-save-looks-as-profiles)
- [7. Extra features](#7-extra-features)
- [8. Updating](#8-updating)
- [9. Troubleshooting](#9-troubleshooting)
- [10. Uninstalling](#10-uninstalling)

---

## 1. Which install is for me?

| You use Discord in... | Do this |
| --- | --- |
| The Discord app on **Windows** | [Terono-Setup.exe](#windows) |
| The Discord app on **macOS / Linux** | [One command](#macos--linux) |
| **Chrome, Brave, Edge, Opera, Vivaldi** | [Browser extension](#chrome-brave-edge-opera-vivaldi) |
| **Firefox** | [Firefox add-on](#firefox) |
| Only want the look, no settings | [Theme only](#theme-only) |

---

## 2. Install on the Discord app

### Windows

1. Download **[Terono-Setup.exe](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Setup.exe)**.
2. Double-click it. The file isn't code-signed yet, so Windows may say *"Windows protected your PC"*: click **More info → Run anyway**.
3. Wait for the green *Terono is installed* line. The first run takes a few minutes. You don't need to install anything first: if your PC has no Git or Node.js (or an old Node.js), Setup downloads its own copy into the Terono folder, without admin rights.
4. Discord closes and opens again with Terono on.

To check the file: right-click it → **Properties → Details** shows *Terono Setup* by *darkzmaj*. If something goes wrong, the steps it took are in `%TEMP%\Terono-Setup.log`.

### macOS / Linux

Open **Terminal** and paste:

```bash
curl -fsSL https://raw.githubusercontent.com/darkzmaj/Terono/main/install.sh | bash
```

On macOS, [Homebrew](https://brew.sh) installs Git and Node.js if they're missing. On Linux, install `git` and `nodejs` with your package manager first (for example `sudo apt install git nodejs npm`).

> **Why an installer?** Vencord only runs extra plugins from a copy built on your own PC. The installer builds that copy in a `Terono` folder in your home folder and puts it into Discord. Your other Vencord plugins, themes and settings stay as they are.

---

## 3. Install in your browser

Works on `discord.com/app`. Everything the app version has is included, except the window buttons (the browser has its own).

### Chrome, Brave, Edge, Opera, Vivaldi

1. Download **[Terono-Chromium.zip](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Chromium.zip)** and unzip it (right-click → **Extract All**). Put the folder somewhere you'll keep it, for example in Documents. The browser loads it from there.
2. Open the extensions page:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
   - Opera: `opera://extensions`
3. Turn on **Developer mode** (top right; on Edge it's on the left).
4. If you already have the normal **Vencord** extension, switch it **off**. Terono's extension already contains Vencord, and two copies would load twice.
5. Click **Load unpacked** and pick the unzipped folder, the one that contains `manifest.json`.
6. Open or refresh [discord.com/app](https://discord.com/app).

Terono turns itself on and adds its theme on the first start. There's nothing else to set up.

### Firefox

Firefox only keeps extensions signed by Mozilla, so this one loads until you close Firefox:

1. Download **[Terono-Firefox.zip](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Firefox.zip)** (don't unzip it).
2. Open `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and pick the zip.
4. Refresh [discord.com/app](https://discord.com/app).

To keep it permanently, use **Firefox Developer Edition** or **Nightly**: set `xpinstall.signatures.required` to `false` in `about:config`, then install the zip from `about:addons` → ⚙ → **Install Add-on From File…**

### Theme only

If you already use Vencord (app or browser) and only want the look:

1. **Settings → Vencord → Themes → Online Themes**
2. Paste and save:

```
https://cdn.jsdelivr.net/gh/darkzmaj/Terono@main/theme/Terono.theme.css
```

The theme alone uses the default Terono look: blue, dark cards, top server list. All the options below need the plugin.

**BetterDiscord:** put [Terono.theme.css](https://github.com/darkzmaj/Terono/releases/latest/download/Terono.theme.css) in your BetterDiscord `themes` folder.

---

## 4. Open the Terono settings

Either:

- press **Ctrl + 1**, or
- click the **Terono icon** next to the ← → arrows at the top left, or
- **User Settings** (⚙ next to your name) → **Vencord** → **Plugins** → search **Terono** → ⚙.

At the top is a **search box**: type anything ("border", "font", "translate", a plugin's name) to find every setting and plugin that matches, wherever it is. On the left is the menu:

- **Look:** Presets, Appearance (colors, font & logo, decorations), Panels & background, Layout
- **You:** Wardrobe, Badges, People & avatars
- **Features:** Calls & Overlay, Tools, Plugins
- **Terono:** Saves, System (troubleshooting, performance, updates)

Every change shows up straight away; there's nothing to save or restart.

**Shortcut:** press **Ctrl + 1** anywhere in Discord to open the Terono settings. Turn it off under **Tools → Shortcuts**.

---

## 5. Make it yours

### Presets: a whole look in one click

The **Presets** tab has 17 complete looks: **Default** (normal Discord: panels joined like Discord, its colors, font and layout, and still everything changeable) and the ones in the pictures in the [README](../README.md): Terono Classic, Frosted Glass, Paper White, Crimson Edge, Emerald, Sakura Glass, Amber Dock, Deep Lagoon, Mirror White, Violet Focus and Minimal, plus Mango, CyberPunk, Miami, Kiwi and Cowboy, which each bring their own layout too.

1. Not sure? Click **Preview**. The settings close and the preset is shown on your actual Discord. The bar at the bottom lets you:
   - flip through the presets with **‹** and **›**,
   - tick **Include layout** to see the preset's layout too,
   - click **Keep** to use it, or **Go back** to return to exactly what you had.
2. Or click **Apply** and choose:
   - **Theme + layout:** colors, cards (color, corners, glass), background and font, plus the preset's layout (server list position and order, channel and member list sides, header), exactly like its picture.
   - **Only the theme:** colors, cards (color, corners, glass), background and font; your layout stays as it is.
3. Change anything you like in the other tabs. The preset gets a **Customized** tag, and **Re-apply** brings the original back.

Your logo, menus, chat bar buttons, translate and performance settings are never touched by a preset. To keep your current look, save it under **Profiles** before applying one.

### Colors (in Appearance)

- **Color preset:** Blue, Red, Purple, Green, Pink or Orange, or use the **Primary color** picker under it for any color. It's used for buttons, links, mentions, selection and glow.
- **Text:** turn on **Custom text color** and pick any **Text color**. Muted text (descriptions, timestamps) is made from it automatically.
- **Selected text:** turn on **Custom selection color** and pick the color behind text you select; the selected text turns dark or light, whichever reads better.
- **Icons:** turn on **Custom icon color** and pick an **Icon color** for every icon: back/forward arrows, the header buttons (call, pins, add friend, search), channel icons, the server list buttons, the chat bar, the buttons next to your name and settings. Icons on colored buttons stay white, and server folders keep their own color. Hovered and selected icons get a bit brighter. Off, icons follow the text color.
- **Status & window buttons:** the **Voice & online** color and the **Close**, **Minimize** and **Maximize** button colors.
- **Unread servers:** a server with new messages (no mention) gets a line running around its icon instead of Discord's small dot. Pick its color with **Unread line color** (white by default) or turn it off. Mentions keep their badge.
- **App border:** a frame around the whole window: **None**, **Color**, **Gradient** (two colors) or **Picture (file)**: pick any image from your PC; with its **Width**.

### Cards (the panels)

- **Card colors:** **Dark**, **Gray**, **White** or **Custom**. Custom adds **Fill** (**Solid color** or **Gradient**, with **Gradient end** and **Gradient angle**) and **Card color**. The text color is under **Colors → Text**.
- **Shape & material:**
  - **Corners:** **Sharp**, **Soft**, **Curved** or **Round**.
  - **Material:** **Solid**, **Glass** or **Liquid glass**. Glass is see-through; set it with **Glass opacity** and turn **Glass blur** on or off. Liquid glass is see-through panels with soft light slowly flowing under them: pick the **Light color** (your colors, or white for clear glass) and the **Flow speed** (**Still** turns the motion off completely). With **Glass blur** on, the light is blurred too. Performance mode keeps the light still. Menus, popups and buttons always stay solid so they stay readable.
- **Embeds (link previews):** **Like the cards**, **One color**, **Gradient** (with **Gradient end** and **Gradient angle**) or **Glass** (with **Glass opacity**). With one color or a gradient, the embed text turns dark or light by itself so it stays readable.
- **Picture or video in the cards:** an image, GIF or video inside the panels, separate from the background.
  - Choose **URL** and paste a direct link in **Link**, or **File** and upload one (up to 100 MB).
  - It runs across all panels as one picture; the gaps between the panels keep the background.
  - **Card color over it** sets how much of the card color lies on top. Higher is easier to read.

### Background (behind the panels)

- **Background:** **Animated gradient** (default), **Static gradient**, **Solid color**, or **Image / GIF / Video**.
- **Picture, GIF or video:** choose **URL** and paste a direct `https://` link, or **File** and upload one (up to 100 MB). **Darken** keeps text readable. GIFs and videos use the most power; see [Performance](#performance).
- **Colors:** **Base color** (the whole background when Solid) and **Glow color 1 / 2** for the gradients.
- **Bouncing logo:** a logo bouncing around behind the panels like an old DVD player, or **your own picture** instead. About half of its bounces go for a corner. Set its **Size** and **Speed**. It moves smoothly at 60 fps, keeps moving during calls and streams, stops while Discord is hidden or a stream is fullscreen, and in Performance or Ultimate performance mode also while Discord isn't in front.

### Layout

| Setting | Options |
| --- | --- |
| **Server list** | Left (Discord default), Top, Bottom, Right |
| **Server order** (Top and Bottom only) | Left to right, Right to left (both scroll with the mouse wheel; fixed in 1.1.0) |
| **Channel list side** | Left, Right |
| **Member list side** | Right, Left |

You can combine them freely. For example, Server list **Right** + Channel list side **Right** + Member list side **Left** mirrors the whole app.

### Header (the bar above the chat)

- **In servers:** **Channel name** (Left, Middle, Right or Hidden), **# icon**, **Buttons** (pins, threads, notifications…) and **Search bar**, each Left, Middle or Right, plus the **Follow button** in announcement channels.
- **In DMs:** **Name & avatar**, **Buttons** and **Search bar**, set separately from servers.
- **Hidden buttons:** type words from button names, comma separated (e.g. `Threads, Inbox`), and matching buttons disappear.

### Chat & Members

- **Messages:** **Mine on the right, others on the left** (like a phone), the other way round, or **Off** (Discord's normal list). Works in DMs and servers.
- **Chat bar buttons:** turn **Translate**, **GIF**, **Emoji**, **Sticker**, **Gift**, **Apps** and **Other plugins' buttons** on or off.
- **Member list:** **Role count** as `Role (1)`, `Role · 1`, `Role [1]`, `Role 1`, `Role — 1`, no count, or **Custom**. With Custom, write your own text in **Custom role count**; `%users%` is replaced with the number (e.g. `• %users% online`).
- **Activities:** turn off **Show activities** to hide *Start an Activity* everywhere: voice panel, call buttons and call grid.

### Font & Logo (in Appearance)

- **Font:** a dropdown with 82 fonts, each shown in its own style, in groups (Clean, Rounded, Geometric, Serif, Display, Handwritten, Mono, Cyberpunk, Old style, Western); type to search. **Your own font file** uses a `.ttf`, `.otf`, `.woff` or `.woff2` file.
- **Home logo:** the Terono logo sits on the Home button by default. Set **Logo source** to **URL** and paste a **Logo link**, or to **File** and upload an image. **Logo size** makes it bigger or smaller; an empty link brings the Terono logo back.
- **Quick settings icon:** the Terono icon next to the arrows that opens these settings.
- **Terono loading screens:** the Terono logo and "Terono Discord" instead of Discord's logo while Discord starts, updates and connects, in your colors. The small update window ("Checking for updates…") changes from the next start.

---

## 6. Save looks as profiles and share them

In **Saves**:

1. Set everything up the way you like.
2. Type a name and choose **what to include**: Everything, Look only, Layout only, Features only, or **Pick sections…** (colors, panels, embeds, background, font, logo, layout, header, chat, calls, overlay, tools, menus, translate). Click **Save**.
3. Click **Apply** on a profile to switch to it in one go. With many profiles, the dropdown above the list shows only the ones with a certain part.
4. **Share** turns a profile into a code like `a//$//K//…` (30 characters) and copies it. Anyone can paste it under **Load a shared profile** and click **Load & apply**.
5. **Export** saves a profile as a file; **Import file** loads one.
6. **Reset Terono to defaults** puts every Terono setting back. Your saved profiles are kept.

---

## 7. Extra features

- **Menus tab:** hide right-click menu items by typing their exact names, comma separated: **In every menu**, **In the server menu** and **In user & DM menus**.
- **Tools → Translate:** **Auto-translate** (off by default) translates messages you receive into English, using Vencord's Translate plugin (keep that plugin on). Add language codes to **Never translate** for languages you read yourself. Message text is sent to Google Translate while this is on.
- **System → Updates:** **Update automatically** (on by default): when Discord starts, and every few hours, a new Terono installs itself in the background and a notification offers a restart. With it off, **Notify about new versions** just tells you.
- **System → Taskbar:** **Terono icon on the taskbar** (on by default, Windows): Discord's icon on the taskbar, Start menu and desktop shortcuts becomes the Terono logo. Turn it off to get Discord's own icon back.
- **News** (Terono section): short announcements from darkzmaj (new versions, what's coming) pop up as a notification in the corner, live, or at your next start if you missed one. **Show Terono News** turns them off. **Join the Terono Discord** is there too, and at the top of Terono's settings.
- **System → Privacy:** **Count me as a Terono user** (on by default) lets Terono be counted anonymously (see Privacy in the README). Turn it off and nothing is sent. **Show me in the Terono user list** (asked once) lets the creator see your username and picture in the list of Terono users. The small Terono mark other Terono users see on your profile stays either way.
- **Tools → Search & friends:**
  - **Search tools:** every **picture** (GIFs included) or every **video** of the chat as a grid (kept apart), every **link**, or every **file** (this channel or the whole server). Open it with the button next to the chat's search bar, or click Discord's own search bar: under its filters there's a **Terono** group with Pictures, Videos, Links and Files. In links, a word finds it *inside* the address: "kori" finds coolify.kori.my. Click anything to jump to its message.
  - **Blocked button on the friends page:** right after **Pending**, before **Add Friend**: everyone you've blocked or ignored, with **Unblock**.
- **Tools → Shortcuts:**
  - **Bulk select with Ctrl:** hold **Ctrl** and click servers, DMs or friends to select several (they get a colored outline). Then **right-click any of them**: it's Discord's normal menu with *For all N servers* on top, and whatever you pick (mark as read, mute for a time, notification settings, hide muted channels, leave, close DM, remove friend, block, …) is done to all of them. Leaving, removing and blocking ask once for all. **Esc** clears the selection.
  - **Double-click Home: read all** marks every server and DM as read.
- **Calls & Overlay → Overlay over your games (beta):** a see-through panel, drawn in your Terono look (colors, glass, corners, font), over your games and other apps (windowed or borderless; desktop app only). It shows the call you're in with who's talking, muted or streaming, and pops up DMs and messages that mention you. Clicks go through it to your game, and it hides while Discord itself is in front. Press the **Hotkey** (Ctrl + Shift + O by default) to make it clickable: **Mute**, **Deafen**, **Open** (Discord at that call) and **Leave**, or click a message to open it in Discord. Press the hotkey again or **Esc** to go back to your game. Pick its **Corner**, **Only who's talking**, **Messages** on or off and **Opacity**; **Only when I press the hotkey** keeps it hidden until you call it up.
- **Plugins tab:** every Vencord plugin in one list, sorted into categories (Chat & messages, Images, GIFs & video, Voice & calls, People & profiles, Servers & roles, and more). Find one with the search box at the top of the settings, or pick a category, **Recommended** (the ones that go best with Terono) or **On**. Switches react straight away, and ⚙ opens a plugin's settings. Plugins that change Discord's own code need a restart: they get a **Restart to apply** tag and are listed in the Updates box at the top of the Plugins page, with a **Restart Discord** button.

### Calls

> **Beta:** ambient mode and the Terono overlay work well but are still new. Found something? Send a report (see [Troubleshooting](#9-troubleshooting)).

In **Calls & Overlay**:

- **Smooth streaming:** one button that streams at 1080p 60 fps and gives Discord's packets priority on your network (a setting Discord still has but no longer shows). A free account's stream gets about 4 Mbps whatever the resolution, so 1080p stays smooth and sharp where 1440p or Source stutter and lag when your upload gets busy. It changes nothing until you press it, and takes effect from your next stream.

- **Ambient mode:** while you watch a stream, its colors glow softly around it, like on YouTube, following the picture live. It plays a tiny copy of the stream, so the stream itself stays as smooth as without it. Everything else in calls is Discord's own.
- **Volume up to 500%** (on by default): right-click someone in a call, or a stream, and drag the volume past 200%. Nobody's volume changes until you move it. Turning it on or off takes effect after a restart.
- **Sounds:** pick your own file (MP3, OGG, WAV, M4A, AAC or FLAC, up to 8 MB) for the ringtone, messages, joins and leaves, mute and deafen, push to talk, stream sounds and more. **Play** listens, **Reset** puts Discord's back. The files stay on your PC.

### Decorations

In **Appearance → Decorations**: Christmas, Halloween, winter, autumn, Easter, summer, birthday, April Fools, or your own particles.

- They're drawn in front of the panels but never block a click. Frost, cobwebs, icicles and lights stay on your DM list, your profile panel, the chat's corners and the top of the window; the snowman, tree and pumpkins fade to see-through when you point at them.
- **Christmas:** snow that piles up on the panels and at their bottoms, which you sweep off with the mouse; blinking lights; garland, ornaments, frost and a snowman. **Halloween:** cobwebs, glowing pumpkins, dead trees, bats and a spider that runs off when the mouse comes close. Autumn leaves pile up too.
- **Amount, speed, size, mouse interaction, set pieces, piles** and **colors** can all be changed.
- **Your own particles:** draw a shape or pick a picture, then set its color, direction and spin.
- It all runs off Discord's main thread and pauses whenever Discord is in the background.

### Wardrobe (everyone with Terono sees it)

In **Wardrobe** (connect with Discord once, like for badges): pick decorations, nameplates, effects and frames from a picture grid with a search and Discord's categories; hovering one shows it on your profile right away, clicking wears it.

- **Your name:** a **font** (each shown with your name in it), an **effect** (Solid, Gradient, Neon, Toon, Pop, Glow, Prism, Gummy) and one or two **colors**.
- **Decoration**, **Nameplate**, **Effect**, **Frame:** a dropdown each with Discord's whole shop, with pictures; type to search by name or collection. **None** removes it.
- **Profile card:** two colors (your card's gradient everywhere: profiles, popouts and your own account popout), and a **banner** picture or GIF. Pictures open in a crop window like Discord's: drag to move, zoom with the slider or mouse wheel. A GIF can be kept whole so it stays animated.

Everything applies the moment you change it: on your own name, avatar and profile at once, and for everyone with Terono (in chat, the member list, profiles and calls) a second later. There's no Save button; the line at the bottom says **All changes saved**. **Remove name style** clears your name's font, effect and colors, and **Remove everything** starts over. People without Terono see your normal profile.

### People & avatars

- **People:** right-click anyone → **Name style…** to give their name a font and color. Only you see it. The list shows everyone you've styled.
- **Profile pictures:** Circle (Discord), Rounded square or Square, for everyone (only you see it).
- **Name styles everywhere** (on by default): Discord shows name fonts, colors and effects only in DMs, and the color and effect only while you point at a name. With this, they show everywhere, all the time.

### Your own icons

Under **Appearance → Your own pictures for Discord's buttons**: click **Change** under Friends, Shop, Nitro, Add a Server, Discover, Microphone, Headphones, User settings, Inbox, Help, Pinned messages or Member list and pick any picture. **Reset** brings the normal icon back. For any other button, type its name as shown when you hover it (e.g. `Start Video Call`) and click **Choose picture**.

### Badges

In the **Badges** tab:

- **Terono OG:** everyone who uses Terono between 1.0.0 and 1.1.5 gets this badge automatically, and keeps it.
- **Connect with Discord** once: Discord asks you to **Authorize**. Terono only gets your user ID. This makes sure only you can change your badges.
- **Custom badges:** as many as you like: **+ Add badge** opens an empty one. Click **+** to choose any image; it's made 64×64 and still (a GIF keeps its first frame). Give it a name (shown when someone hovers it), optionally a **Glow** or **Outline** in any color, and click **Save**.
- **Discord badges:** click the ones you want to wear (Nitro and its tenure tiers from Bronze to Opal, Server Booster, HypeSquad, Early Supporter, Gifting tiers from Patron to Legend, every Account Age tier from Seed to Primordial, Orbs Apprentice and more), then **Save Discord badges**. Staff, Partner and Moderator badges aren't available.

Everyone who uses Terono sees your changes right away, on the profile and in Discord's **See all badges** window. People without Terono don't see them at all.

### Performance

Terono's moving effects (animated background, liquid glass) take a new position twice a second and your graphics card glides smoothly in between, so Discord itself stays free for clicks, scrolling and streams. While Discord isn't the active window, e.g. while you play, they stop completely (**System → Pause when Discord isn't in front**, on by default), and they hold still while a stream or camera plays. Liquid glass can also be **Still** (Flow speed).

**Terono off, Discord as it is:** **System → Turn Terono's features off** removes everything Terono changes (look, badges, profile looks, tools, shortcuts) at once, while Terono stays installed, keeps updating, and its settings and plugin hub keep working. The other way round, **Plugins → Turn all other plugins off** keeps Terono and parks every other plugin; **Turn them back on** brings exactly those back.

**Screenshares:** without Nitro, Discord sends your screenshare at up to 720p and 30 fps. Higher settings (FakeNitro's quality bypass makes them selectable) can come out choppy or delayed for the people watching; Troubleshooting tells you and sets 720p 30 fps with one click.

On a slow PC or a laptop on battery, turn on **Performance mode** (System). It stops the background animation, blur, pulsing badges and hover animations. If you want to keep your look, these help most:

- **Background** set to **Static gradient** or **Solid color**, instead of Animated or a GIF/video.
- **Material** set to **Solid**, or Glass with **Glass blur** off.

**Ultimate performance mode** (System) goes further and keeps your look: everything Performance mode does, plus hovers and menus change instantly instead of animating, nothing is blurred, and every animation in Discord holds still while Discord isn't in front. It was requested by BLOODHOUND CIGGA.

---

## 8. Updating

- **Discord app, inside Discord:** open the Terono settings. **System** shows your version in the Updates box; click **Check for updates**. If a new version is out, you see what's new and an **Update** button. The update screen downloads and builds it (you can hide it and keep chatting), then click **Restart Discord**. By default Terono also updates itself when Discord starts and every few hours, and shows a notification with a restart button when it's ready. Turn that off with **Update automatically** (System).
- You never need to run Terono Setup again to update. Only if Terono says it can't update itself (a damaged folder), run **Terono-Setup.exe** once to repair it (macOS / Linux: the install command); it keeps your settings.
- **Browser:**
  1. Download the newest zip from [Releases](https://github.com/darkzmaj/Terono/releases/latest).
  2. Replace the files in your folder.
  3. Click **↻ reload** on the extension card and refresh Discord.
- **Theme only:** updates by itself.

---

## 9. Troubleshooting

**Start here:** **System → Troubleshooting** checks the usual causes one by one (theme loaded, other themes or QuickCSS in the way, start-up errors, Discord changes, the Terono server, updates, start-up time, and screenshare settings your account can't carry) and has a fix button next to everything Terono can fix itself (**Fix all** does them at once). **Clear Terono caches** and **Restart Discord** are there too.

**Still broken?** Click **Send report**: you get a short code (like `4FL5YEGT`, also copied). Give it to darkzmaj at **[darkzmaj.com](https://darkzmaj.com)**, who opens your report with it. It lists your Terono, Vencord and Discord versions, the checks and your Terono settings (no messages, names or account details). **Copy report** gives you the same text to paste yourself.

**It works for my friend but not for me (or the other way round).**
Check the version at the top of the Terono settings: you might be on an older Terono. Click **Check for updates**. If there's no update button, or it says the install can't update itself, download and run **[Terono-Setup.exe](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Setup.exe)** once. It updates everything and keeps your settings. Browser versions don't update themselves: download the newest zip.

**My antivirus flagged `Install-Terono.cmd`.**
That was the old installer. It downloaded and ran a PowerShell script in one go, which Windows Defender treats as suspicious (`Trojan:Win32/Commando.A!ml`), even though the script itself was harmless. Delete it and use **[Terono-Setup.exe](https://github.com/darkzmaj/Terono/releases/latest/download/Terono-Setup.exe)** instead. It updates the same install, so your settings are kept.

**Terono disappeared after a Discord update (app).**
Discord's big updates sometimes remove Vencord. Run the installer again; your settings are kept.

**The look is there but the Terono settings aren't (or the other way round).**

- *Settings are there, look is missing:* check that the theme link is in **Settings → Vencord → Themes → Online Themes**, and that its switch is on.
- *Look is there, settings are missing:* you have the theme only. Install the app or browser version.

**Everything shows up twice / looks broken in the browser.**
You have both the normal Vencord extension and the Terono one turned on. Switch the normal Vencord extension off.

**My background or logo link doesn't show.**
Vencord only loads images from sites it allows, for example Discord's CDN, Imgur, GitHub and Tenor. Upload the file instead (**File** as the source), or use a link from one of those sites.

**Something looks off after a Discord update.**
Discord sometimes renames its internal parts. Update Terono (step 8); if it's still off, [open an issue](https://github.com/darkzmaj/Terono/issues) with a screenshot.

**Hiding header buttons or menu items by name doesn't work.**
Those match Discord's English names. Set Discord to English, or type the names exactly as your language shows them.

---

## 10. Uninstalling

- **Discord app, Windows:** run in PowerShell:

  ```powershell
  cd ~\Terono\Vencord; node scripts/runInstaller.mjs -- --uninstall
  ```

  Then delete the `Terono` folder in your home folder.
- **Discord app, macOS / Linux:** run:

  ```bash
  cd ~/Terono/Vencord && node scripts/runInstaller.mjs -- --uninstall
  ```

  Then delete `~/Terono`.
- **Browser:** remove the extension on the extensions page. If you had the normal Vencord extension, switch it back on.
- **Theme only:** remove the link in **Online Themes**.



