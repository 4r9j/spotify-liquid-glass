// Vinyl Lyrics: full-window spinning record with controls and large synced lyrics.
(function vinylLyrics() {
  const S = window.Spicetify;
  if (!S?.Player?.addEventListener || !S.Playbar?.Button || !S.CosmosAsync || !document.body) {
    setTimeout(vinylLyrics, 250);
    return;
  }
  if (document.getElementById("vl-view")) return;

  const style = document.createElement("style");
  style.textContent = `
#vl-view { position: fixed; inset: 0; z-index: 9999; display: grid; grid-template-columns: minmax(300px, 42%) 1fr;
  background: #09090d; color: #f5f5f7; overflow: hidden; opacity: 0; visibility: hidden; -webkit-app-region: no-drag;
  font-family: "SF Pro Display", "Segoe UI Variable Display", "Segoe UI", system-ui, sans-serif;
  transition: opacity .35s ease, visibility 0s .35s; }
#vl-view.vl-open { opacity: 1; visibility: visible; transition: opacity .35s ease; }
#vl-view * { box-sizing: border-box; }
.vl-bg { position: absolute; inset: 0; width: 100%; height: 100%; }
#lg-ambient:has(~ #vl-view.vl-open) { display: none; }
.vl-shade { position: absolute; inset: 0; background: rgba(6,6,10,.42); }
.vl-side { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: clamp(14px, 3vh, 30px); padding: 64px 12px 32px 48px; min-width: 0; min-height: 0; }
.vl-disc { position: relative; flex: none; width: min(88%, 56vh); aspect-ratio: 1; border-radius: 50%;
  box-shadow: 0 30px 80px rgba(0,0,0,.55); }
.vl-spin { position: absolute; inset: 0; border-radius: 50%; animation: vl-spin 9s linear infinite; animation-play-state: paused; will-change: transform;
  background: repeating-radial-gradient(circle, #101013 0 2px, #1b1b20 2px 3px, #0c0c0f 3px 5px); }
.vl-playing .vl-spin { animation-play-state: running; }
@keyframes vl-spin { to { transform: rotate(360deg); } }
.vl-cover { position: absolute; inset: 23%; border-radius: 50%; background: #2a2a32 center / cover;
  box-shadow: 0 0 0 5px #0a0a0c, 0 0 0 6px rgba(255,255,255,.12); }
.vl-cover::after { content: ""; position: absolute; inset: 47%; border-radius: 50%; background: #09090d;
  box-shadow: 0 0 0 3px rgba(255,255,255,.35); }
/* The reflection stays still while the record turns under it */
.vl-shine { position: absolute; inset: 0; border-radius: 50%; pointer-events: none;
  background: conic-gradient(from 20deg, transparent 0 8%, rgba(255,255,255,.17) 13%, transparent 19% 57%, rgba(255,255,255,.13) 63%, transparent 70%);
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.14);
  -webkit-mask: radial-gradient(circle, transparent 38.5%, #000 39%); mask: radial-gradient(circle, transparent 38.5%, #000 39%); }
.vl-arm { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none;
  filter: drop-shadow(0 6px 7px rgba(0,0,0,.5)); }
.vl-arm g { transform-box: view-box; transform-origin: 101px 8px; transform: rotate(var(--vl-arm, -9deg));
  transition: transform .9s cubic-bezier(.45,.05,.25,1); }
.vl-meta { width: min(100%, 460px); text-align: center; }
.vl-title, .vl-artist { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vl-title { font-size: clamp(20px, 2.1vw, 30px); font-weight: 700; letter-spacing: -.02em; line-height: 1.25; }
.vl-artist { font-size: 16px; color: rgba(255,255,255,.68); margin-top: 4px; }
.vl-panel { width: min(100%, 460px); padding: 18px 22px; border-radius: 28px;
  background: linear-gradient(160deg, rgba(255,255,255,.15), rgba(255,255,255,.06));
  box-shadow: inset 0 1px 0 rgba(255,255,255,.28), inset 0 -1px 0 rgba(255,255,255,.08), 0 12px 36px rgba(0,0,0,.3); }
.vl-row { display: flex; align-items: center; gap: 12px; }
.vl-time { font-size: 12px; color: rgba(255,255,255,.7); font-variant-numeric: tabular-nums; min-width: 34px; }
.vl-time:last-child { text-align: right; }
.vl-buttons { justify-content: center; gap: 22px; margin: 10px 0 12px; }
#vl-view button { border: 0; color: inherit; font: inherit; cursor: pointer; background: none; }
.vl-btn { display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; padding: 0;
  transition: background .2s, transform .25s cubic-bezier(.32,.72,0,1); }
#vl-view .vl-btn:hover { background: rgba(255,255,255,.14); }
.vl-btn:active { transform: scale(.9); }
.vl-btn svg { width: 24px; height: 24px; fill: currentColor; }
#vl-view .vl-play { width: 60px; height: 60px; background: #f5f5f7; color: #0b0b10; }
#vl-view .vl-play:hover { background: #fff; }
.vl-play svg { width: 28px; height: 28px; }
.vl-small { width: 32px; height: 32px; }
.vl-small svg { width: 18px; height: 18px; }
#vl-view .vl-close { position: absolute; z-index: 2; top: 20px; left: 20px; background: rgba(255,255,255,.12); }
#vl-view input[type=range] { -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; height: 16px; margin: 0; cursor: pointer;
  background: linear-gradient(#f5f5f7, #f5f5f7) left center / var(--vl-fill, 0%) 5px no-repeat,
              linear-gradient(rgba(255,255,255,.24), rgba(255,255,255,.24)) center / 100% 5px no-repeat; }
#vl-view input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: #fff; box-shadow: 0 1px 5px rgba(0,0,0,.4); }
#vl-view :focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
.vl-lyrics { position: relative; min-width: 0; min-height: 0; overflow-y: auto; padding: 42vh 6vw 46vh 4vw; scrollbar-width: none;
  -webkit-mask: linear-gradient(transparent, #000 20%, #000 78%, transparent); mask: linear-gradient(transparent, #000 20%, #000 78%, transparent); }
.vl-lyrics::-webkit-scrollbar { display: none; }
#vl-view .vl-line { display: block; width: 100%; text-align: left; padding: .22em 0; font-size: clamp(30px, 4.3vw, 76px);
  font-weight: 800; line-height: 1.14; letter-spacing: -.03em; overflow-wrap: anywhere; color: rgba(255,255,255,.34);
  transform: scale(.95); transform-origin: left center; transition: color .35s, transform .5s cubic-bezier(.32,.72,0,1); }
#vl-view button.vl-line:hover { color: rgba(255,255,255,.62); }
#vl-view .vl-line.vl-active { color: #fff; transform: none; }
#vl-view .vl-static { color: rgba(255,255,255,.88); cursor: default; }
.vl-note { font-size: 24px; font-weight: 600; color: rgba(255,255,255,.72); }
@media (max-width: 860px) { .vl-side { padding-left: 24px; } .vl-panel { padding: 14px; } .vl-buttons { gap: 10px; } }
@media (max-height: 640px) { .vl-disc { width: min(88%, 42vh); } .vl-side { padding: 24px 12px 16px 48px; gap: 10px; } }
@media (prefers-reduced-motion: reduce) { .vl-spin { animation: none; } .vl-arm g, #vl-view, #vl-view .vl-line { transition: none; } }`;
  document.head.append(style);

  const ICON = {
    prev: "M6 5h2v14H6zM20 5v14L9 12z", next: "M16 5h2v14h-2zM4 5l11 7-11 7z", play: "M7 4l14 8-14 8z",
    pause: "M6 4h4v16H6zM14 4h4v16h-4z", minus: "M5 11h14v2H5z", plus: "M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z",
    close: "M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z",
  };
  const svg = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[name]}"/></svg>`;
  const button = (name, label, cls = "") => `<button type="button" class="vl-btn ${cls}" data-act="${name}" aria-label="${label}" title="${label}">${svg(name)}</button>`;

  const view = document.createElement("div");
  view.id = "vl-view";
  view.setAttribute("role", "dialog");
  view.setAttribute("aria-modal", "true");
  view.setAttribute("aria-label", "Vinyle et paroles");
  view.innerHTML = `<canvas class="vl-bg" width="96" height="96"></canvas><div class="vl-shade"></div>${button("close", "Fermer", "vl-close")}
<section class="vl-side">
  <div class="vl-disc"><div class="vl-spin"><div class="vl-cover"></div></div><div class="vl-shine"></div>
    <svg class="vl-arm" viewBox="0 0 100 100" aria-hidden="true">
      <defs><linearGradient id="vl-metal"><stop offset="0" stop-color="#8d8d98"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#9a9aa6"/></linearGradient></defs>
      <circle cx="101" cy="8" r="7" fill="#24242c" stroke="rgba(255,255,255,.28)" stroke-width=".4"/>
      <g><rect x="98.6" y="-3" width="4.8" height="7" rx="1.4" fill="#4a4a55"/>
        <rect x="100.2" y="3" width="1.6" height="55" rx=".8" fill="url(#vl-metal)"/>
        <rect x="98.9" y="56" width="4.2" height="10" rx="1.2" fill="#e9e9ee"/><rect x="100.6" y="65" width=".8" height="1.8" fill="#ff453a"/></g>
      <circle cx="101" cy="8" r="3.4" fill="#e9e9ee"/><circle cx="101" cy="8" r="1.3" fill="#55555f"/>
    </svg></div>
  <div class="vl-meta"><div class="vl-title"></div><div class="vl-artist"></div></div>
  <div class="vl-panel">
    <div class="vl-row"><span class="vl-time" data-now>0:00</span><input type="range" data-seek min="0" max="1000" value="0" aria-label="Position"><span class="vl-time" data-total>0:00</span></div>
    <div class="vl-row vl-buttons">${button("prev", "Titre précédent")}${button("play", "Lecture", "vl-play")}${button("next", "Titre suivant")}</div>
    <div class="vl-row">${button("minus", "Baisser le volume", "vl-small")}<input type="range" data-volume min="0" max="100" value="50" aria-label="Volume">${button("plus", "Monter le volume", "vl-small")}</div>
  </div>
</section><section class="vl-lyrics" aria-label="Paroles"></section>`;
  document.body.append(view);

  const $ = (selector) => view.querySelector(selector);
  const lyricsBox = $(".vl-lyrics"), seekBar = $("[data-seek]"), volumeBar = $("[data-volume]"), playButton = $(".vl-play");
  let open = false, timer = 0, shownUri = null, lines = [], active = -1, seeking = false, holdScrollUntil = 0, opener = null, playing = null;

  const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
  const fill = (input, percent) => input.style.setProperty("--vl-fill", `${percent}%`);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function note(text) {
    lines = [];
    active = -1;
    const p = document.createElement("p");
    p.className = "vl-note";
    p.textContent = text;
    lyricsBox.replaceChildren(p);
    lyricsBox.scrollTop = 0;
  }

  async function loadLyrics(uri) {
    const [, type, id] = uri.split(":");
    if (type !== "track") return note("Pas de paroles pour ce contenu.");
    note("Chargement des paroles…");
    let lyrics;
    try {
      const body = await S.CosmosAsync.get(`https://spclient.wg.spotify.com/color-lyrics/v2/track/${id}?format=json&vocalRemoval=false&market=from_token`);
      lyrics = body?.lyrics;
    } catch (error) {
      console.warn("[vinylLyrics]", error);
    }
    if (uri !== shownUri) return; // the track changed while loading
    if (!lyrics?.lines?.length) return note("Spotify ne fournit pas de paroles pour ce titre.");

    const synced = lyrics.syncType === "LINE_SYNCED";
    const nodes = lyrics.lines.map((line) => {
      const el = document.createElement(synced ? "button" : "div");
      el.className = synced ? "vl-line" : "vl-line vl-static";
      el.textContent = line.words || "♪";
      if (synced) {
        el.type = "button";
        el.addEventListener("click", () => { holdScrollUntil = 0; S.Player.seek(Number(line.startTimeMs)); });
      }
      return el;
    });
    lyricsBox.replaceChildren(...nodes);
    lyricsBox.scrollTop = 0;
    active = -1;
    lines = synced ? lyrics.lines.map((line, i) => ({ start: Number(line.startTimeMs), el: nodes[i] })) : [];
  }

  // Blurred once per cover on a tiny canvas, so nothing has to be blurred again while the record spins
  function drawBackground(url, uri) {
    const ctx = $(".vl-bg").getContext("2d");
    if (!url) return ctx.clearRect(0, 0, 96, 96);
    const img = new Image();
    img.onload = () => {
      if (uri !== shownUri) return;
      ctx.filter = "blur(9px) saturate(170%) brightness(.55)";
      ctx.drawImage(img, -14, -14, 124, 124);
    };
    img.src = url;
  }

  function showTrack() {
    const item = S.Player.data?.item;
    if (!open || !item || item.uri === shownUri) return;
    shownUri = item.uri;
    const meta = item.metadata ?? {};
    const image = (meta.image_xlarge_url || meta.image_large_url || meta.image_url || "").replace(/^spotify:image:/, "https://i.scdn.co/image/");
    const css = /^https:\/\/[^"\\]+$/.test(image) ? `url("${image}")` : "";
    drawBackground(css ? image : "", item.uri);
    $(".vl-cover").style.backgroundImage = css;
    $(".vl-title").textContent = meta.title || item.name || "";
    $(".vl-artist").textContent = meta.artist_name || "";
    holdScrollUntil = 0;
    loadLyrics(item.uri);
  }

  function centre(behavior) {
    const el = lines[Math.max(active, 0)]?.el;
    if (el) lyricsBox.scrollTo({ top: el.offsetTop - (lyricsBox.clientHeight - el.offsetHeight) / 2, behavior });
  }

  function tick() {
    showTrack();
    const now = S.Player.getProgress() || 0, total = S.Player.getDuration() || 0;
    if (!seeking) {
      seekBar.value = total ? (now / total) * 1000 : 0;
      fill(seekBar, total ? (now / total) * 100 : 0);
      $("[data-now]").textContent = clock(now);
    }
    $("[data-total]").textContent = clock(total);
    const volume = Math.round((S.Player.getVolume() || 0) * 100);
    if (document.activeElement !== volumeBar || !volumeBar.matches(":active")) volumeBar.value = volume;
    fill(volumeBar, volumeBar.value);

    const isPlaying = S.Player.isPlaying();
    if (isPlaying !== playing) {
      playing = isPlaying;
      view.classList.toggle("vl-playing", playing);
      playButton.innerHTML = svg(playing ? "pause" : "play");
      playButton.title = playing ? "Pause" : "Lecture";
      playButton.setAttribute("aria-label", playButton.title);
    }

    // Lifted off the record when paused; otherwise tracks from the outer groove to the label.
    // Half-degree steps: a new target on every tick would keep restarting the CSS transition.
    const played = total ? Math.min(1, now / total) : 0;
    $(".vl-arm").style.setProperty("--vl-arm", `${playing ? Math.round((7.6 + 15.9 * played) * 2) / 2 : -9}deg`);

    if (!lines.length) return;
    let index = -1;
    while (index + 1 < lines.length && lines[index + 1].start <= now + 150) index++;
    const changed = index !== active;
    if (changed) {
      lines[active]?.el.classList.remove("vl-active");
      lines[index]?.el.classList.add("vl-active");
      active = index;
    }
    if (holdScrollUntil && Date.now() < holdScrollUntil) return;
    if (changed || holdScrollUntil) {
      holdScrollUntil = 0;
      centre(reduced() ? "auto" : "smooth");
    }
  }

  function toggle(force) {
    const next = typeof force === "boolean" ? force : !open;
    if (next === open) return;
    open = next;
    view.classList.toggle("vl-open", open);
    playbarButton.active = open;
    const main = document.getElementById("main");
    if (main) main.inert = open;
    clearInterval(timer);
    if (open) {
      opener = document.activeElement;
      shownUri = null;
      tick();
      timer = setInterval(tick, 150);
      playButton.focus({ preventScroll: true });
    } else {
      view.classList.remove("vl-playing");
      playing = null;
      opener?.focus?.();
    }
  }

  const changeVolume = (delta) => S.Player.setVolume(Math.min(1, Math.max(0, S.Player.getVolume() + delta)));
  const actions = {
    close: () => toggle(false), prev: () => S.Player.back(), next: () => S.Player.next(), play: () => S.Player.togglePlay(),
    minus: () => changeVolume(-0.05), plus: () => changeVolume(0.05),
  };
  view.addEventListener("click", (event) => actions[event.target.closest("[data-act]")?.dataset.act]?.());

  seekBar.addEventListener("input", () => {
    seeking = true;
    fill(seekBar, seekBar.value / 10);
    $("[data-now]").textContent = clock((seekBar.value / 1000) * S.Player.getDuration());
  });
  seekBar.addEventListener("change", () => {
    S.Player.seek(Math.round((seekBar.value / 1000) * S.Player.getDuration()));
    setTimeout(() => { seeking = false; }, 300);
  });
  volumeBar.addEventListener("input", () => { S.Player.setVolume(volumeBar.value / 100); fill(volumeBar, volumeBar.value); });
  lyricsBox.addEventListener("wheel", () => { holdScrollUntil = Date.now() + 4000; }, { passive: true });

  new ResizeObserver(() => { if (open) centre("auto"); }).observe(lyricsBox);

  window.addEventListener("keydown", (event) => {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      toggle(false);
    } else if (event.key === " ") {
      event.stopPropagation(); // keep Spotify's own shortcut from toggling a second time
      if (!event.target.closest?.("#vl-view button")) {
        event.preventDefault();
        S.Player.togglePlay();
      }
    }
  }, true);

  const discIcon = `<svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor"><path fill-rule="evenodd" d="M8 0a8 8 0 1 0 0 16A8 8 0 0 0 8 0zm0 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 2a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>`;
  const playbarButton = new S.Playbar.Button("Vinyle et paroles", discIcon, () => toggle(), false, false);
})();
