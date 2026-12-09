const VIDEO_DIR = "assets/video/";

const media = window.MEDIA;
const pubs = window.PUBLICATIONS;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const myNames = [].concat(pubs.me);

// ---------- language (EN / 日本語) ----------
const LANG_KEY = "lang";
const GROUP_JA = {
  "Journal Papers": "学術論文誌", "International Conferences": "国際会議", "Preprints": "プレプリント",
  "Domestic Journals / Articles": "国内論文誌・解説記事", "Domestic Conferences": "国内会議", "Thesis": "学位論文",
};
const tr = (en, ja) => `<span class="en">${en}</span><span class="ja">${ja}</span>`;
function setLang(lang) {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.setLang === lang));
  try { localStorage.setItem(LANG_KEY, lang); } catch {}
}
function initLang() {
  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch {}
  setLang(saved || ((navigator.language || "").startsWith("ja") ? "ja" : "en"));
  document.querySelectorAll("[data-set-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.setLang)));
}

// ---------- lightbox ----------
const box = document.getElementById("lightbox");
box.addEventListener("click", (e) => e.target === box && box.close());
box.addEventListener("close", () => box.querySelector("video").pause());
function openLightbox(id) {
  const v = box.querySelector("video");
  v.src = VIDEO_DIR + id + ".mp4";
  box.showModal();
  v.play().catch(() => {});
}

// Only videos on screen play.
const playWhenVisible = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause();
}, { threshold: 0.25 });

function loopingVideo(item) {
  const v = document.createElement("video");
  Object.assign(v, { src: VIDEO_DIR + item.id + ".mp4", poster: VIDEO_DIR + item.id + ".jpg",
    muted: true, loop: true, playsInline: true, preload: "none", title: item.title + " (click to enlarge)" });
  v.addEventListener("click", () => openLightbox(item.id));
  playWhenVisible.observe(v);
  return v;
}

function renderThumbs() {
  const byId = Object.fromEntries(media.items.map((i) => [i.id, i]));
  document.querySelectorAll(".thumb[data-media]").forEach((el) => {
    for (const id of el.dataset.media.split(/\s+/)) if (byId[id]) el.append(loopingVideo(byId[id]));
    if (!el.children.length) { el.closest(".project").classList.add("project--text"); el.remove(); }
  });
}

// ---------- lists ----------
const boldMe = (authors) => myNames.reduce(
  (html, name) => html.split(esc(name)).join(`<b>${esc(name)}</b>`), esc(authors));
const linksHtml = (links) =>
  Object.entries(links || {}).map(([k, url]) => ` <a href="${esc(url)}">[${esc(k)}]</a>`).join("");

function listWithMore(container, rows, hasMore) {
  container.insertAdjacentHTML("beforeend",
    `<ol>${rows.map((r) => `<li>${r}</li>`).join("")}</ol>` + (hasMore ? `<p class="more">${tr("and more", "ほか")}</p>` : ""));
}

function renderPubs() {
  const root = document.getElementById("pubs");
  for (const g of pubs.groups) {
    root.insertAdjacentHTML("beforeend", `<h3>${tr(esc(g.label), esc(GROUP_JA[g.label] || g.label))}</h3>`);
    listWithMore(root, g.items.map((p) =>
      `${boldMe(p.authors)}, “${esc(p.title)},” <i>${esc(p.venue)}</i>, ${esc(p.year)}.` +
      (p.award ? ` <span class="award">${esc(p.award)}</span>` : "") + linksHtml(p.links)),
    g.more);
  }
}

function renderPatents() {
  const root = document.getElementById("patent-list");
  const { items = [], more = false } = pubs.patents || {};
  if (!items.length) return document.getElementById("patents").remove();
  listWithMore(root, items.map((p) =>
    `${boldMe(p.inventors)}, 「${esc(p.title)}」, ${esc(p.number)}${p.date ? " (" + esc(p.date.slice(0, 4)) + ")" : ""}.` +
    (p.url ? ` <a href="${esc(p.url)}">[Google Patents]</a>` : "")), more);
}

initLang();
document.getElementById("year").textContent = new Date().getFullYear();
renderThumbs();
renderPubs();
renderPatents();
