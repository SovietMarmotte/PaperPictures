// Add new wallpapers here. Full image: <collection>/<file>.jpeg, thumbnail: thumbs/<collection>/<file>.webp
// Optional size: resolution label, defaults to 2688×1512.
const WALLPAPERS = [
  { collection: "Pokemon", file: "pikachu-red-bridge", title: "Pikachu · Red Bridge" },
  { collection: "Pokemon", file: "umbreon-hot-spring", title: "Umbreon · Hot Spring" },
  { collection: "Pokemon", file: "snorlax-autumn-leaves", title: "Snorlax · Autumn Leaves" },
  { collection: "Pokemon", file: "pikachu-rice-fields", title: "Pikachu · Rice Fields" },
  { collection: "Pokemon", file: "bulbasaur-flower-field", title: "Bulbasaur · Flower Field" },
  { collection: "Pokemon", file: "psyduck-forest-river", title: "Psyduck · Forest River" },
  { collection: "Pokemon", file: "pikachu-running", title: "Pikachu · Running" },
  { collection: "Pokemon", file: "charizard-sleeping-hill", title: "Charizard · Sleeping Hill" },
  { collection: "Pokemon", file: "rayquaza-koinobori-village", title: "Rayquaza · Koinobori Village" },
  { collection: "Pokemon", file: "charizard-volcanoes", title: "Charizard · Volcanoes" },
  { collection: "Pokemon", file: "eevee-lakeside-bench", title: "Eevee · Lakeside Bench" },
  { collection: "Pokemon", file: "lugia-sea-stacks", title: "Lugia · Sea Stacks" },
  { collection: "DC", file: "batman-rooftop", title: "Batman · Rooftop" },
  { collection: "DC", file: "superman-city-skyline", title: "Superman · City Skyline" },
  { collection: "DC", file: "superman-shattered-glass", title: "Superman · Shattered Glass" },
  { collection: "DC", file: "joker-red-sun", title: "Joker · Red Sun", size: "2560×1600" },
];

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewer-img");
const viewerTitle = document.getElementById("viewer-title");
const viewerDl = document.getElementById("viewer-dl");

// Download counter: free public API (abacus.jasoncameron.dev), one key per wallpaper.
const COUNTER_API = "https://abacus.jasoncameron.dev";
const COUNTER_NS = "paperpictures-gallery";
const counts = {};

function countLabel(n) {
  return n === 1 ? "1 download" : `${n} downloads`;
}

function showCount(w) {
  document.querySelectorAll(`[data-count="${w.file}"]`).forEach((el) => {
    el.textContent = typeof counts[w.file] === "number" ? countLabel(counts[w.file]) : "";
  });
}

async function loadCount(w) {
  try {
    const r = await fetch(`${COUNTER_API}/get/${COUNTER_NS}/${w.file}`, { cache: "no-store" });
    counts[w.file] = r.ok ? (await r.json()).value : 0;
  } catch {
    return; // counter unavailable: hide it
  }
  showCount(w);
}

function hitCount(w) {
  if (typeof counts[w.file] === "number") counts[w.file] += 1;
  showCount(w);
  fetch(`${COUNTER_API}/hit/${COUNTER_NS}/${w.file}`, { keepalive: true, cache: "no-store" })
    .then((r) => r.json())
    .then((d) => { if (typeof d.value === "number") { counts[w.file] = d.value; showCount(w); } })
    .catch(() => {});
}

let current = null;

const fullPath = (w) => `${w.collection}/${w.file}.jpeg`;
const thumbPath = (w) => `thumbs/${w.collection}/${w.file}.webp`;

function render(collection) {
  grid.innerHTML = "";
  WALLPAPERS.filter((w) => collection === "All" || w.collection === collection).forEach((w) => {
    const fig = document.createElement("figure");
    fig.className = "card";

    const frame = document.createElement("button");
    frame.className = "frame";
    frame.type = "button";
    frame.setAttribute("aria-label", `Preview ${w.title}`);
    const img = document.createElement("img");
    img.src = thumbPath(w);
    img.alt = w.title;
    img.loading = "lazy";
    img.width = 900;
    img.height = 506;
    frame.appendChild(img);
    frame.addEventListener("click", () => open(w));

    const cap = document.createElement("figcaption");
    const text = document.createElement("div");
    text.innerHTML = `<div class="title"></div><div class="meta">${w.collection} · ${w.size || "2688×1512"}</div><div class="count" data-count="${w.file}"></div>`;
    text.querySelector(".title").textContent = w.title;
    const dl = document.createElement("a");
    dl.className = "dl";
    dl.href = fullPath(w);
    dl.download = `${w.file}.jpeg`;
    dl.textContent = "Download";
    dl.addEventListener("click", () => hitCount(w));
    cap.append(text, dl);

    fig.append(frame, cap);
    grid.appendChild(fig);
    showCount(w);
  });
}

function open(w) {
  current = w;
  viewerImg.src = fullPath(w);
  viewerImg.alt = w.title;
  viewerTitle.textContent = w.title;
  viewerDl.href = fullPath(w);
  viewerDl.download = `${w.file}.jpeg`;
  viewer.showModal();
}

viewerDl.addEventListener("click", () => { if (current) hitCount(current); });
document.getElementById("viewer-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });

const collections = ["All", ...new Set(WALLPAPERS.map((w) => w.collection))];
collections.forEach((c, i) => {
  const b = document.createElement("button");
  b.className = "chip";
  b.type = "button";
  b.textContent = c;
  b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
  b.addEventListener("click", () => {
    filters.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true");
    render(c);
  });
  filters.appendChild(b);
});

render("All");
WALLPAPERS.forEach(loadCount);
