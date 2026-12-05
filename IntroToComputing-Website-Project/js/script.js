const $ = (s) => document.querySelector(s);

/* ---------- Player ---------- */

const audio = new Audio();
let list = []; // track buttons of the album being played
let i = 0;     // index of the current track in that list

const fmt = (s) =>
  isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";

function play(n) {
  i = (n + list.length) % list.length; // wraps around at both ends
  const btn = list[i];

  audio.src = btn.dataset.src;
  audio.play().catch(() => {});

  document.querySelectorAll(".tracks .on").forEach((b) => b.classList.remove("on"));
  btn.classList.add("on");

  const artist = btn.closest("article").querySelector(".muted").textContent;
  $("#now").textContent = `${btn.textContent} — ${artist}`;
  ["prev", "pp", "next", "seek"].forEach((id) => ($("#" + id).disabled = false));
}

// track to playlist
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".tracks button");
  if (!btn) return;
  list = [...btn.closest(".tracks").querySelectorAll("button")];
  play(list.indexOf(btn));
});

$("#pp").onclick = () => (audio.paused ? audio.play().catch(() => {}) : audio.pause());
$("#prev").onclick = () => (audio.currentTime > 3 ? (audio.currentTime = 0) : play(i - 1));
$("#next").onclick = () => play(i + 1);
$("#vol").oninput = (e) => (audio.volume = e.target.value / 100);
$("#seek").oninput = (e) => {
  if (isFinite(audio.duration)) audio.currentTime = (e.target.value / 1000) * audio.duration;
};

audio.addEventListener("timeupdate", () => {
  if (isFinite(audio.duration)) $("#seek").value = (audio.currentTime / audio.duration) * 1000;
  $("#time").textContent = `${fmt(audio.currentTime)} / ${fmt(audio.duration)}`;
});
audio.addEventListener("play", () => ($("#pp").textContent = "⏸"));
audio.addEventListener("pause", () => ($("#pp").textContent = "▶"));
audio.addEventListener("ended", () => play(i + 1));

/* ---------- Home / artists return to the album grid (closes an open album or About) ---------- */

$("nav").addEventListener("click", (e) => {
  if (e.target.closest(".pick") && location.hash) location.hash = "";
});

/* ---------- Colour palette: CSS applies it, JS only remembers the choice ---------- */

let palette = null;
try { palette = localStorage.getItem("palette"); } catch {}
if (palette && $("#c-" + palette)) $("#c-" + palette).checked = true;

document.querySelectorAll('input[name="palette"]').forEach((radio) =>
  radio.addEventListener("change", () => {
    try { localStorage.setItem("palette", radio.value); } catch {}
  })
);

/* ---------- Theme ---------- */

const root = document.documentElement;
const themeBtn = $("#theme");

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeBtn.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
}

let saved = null;
try { saved = localStorage.getItem("theme"); } catch {}
applyTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

themeBtn.addEventListener("click", () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch {}
});
