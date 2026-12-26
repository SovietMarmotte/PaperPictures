// Add new wallpapers here. Full image: <collection>/<file>.jpeg, thumbnail: thumbs/<collection>/<file>.webp
// Color variants (made by tools/recolor.py): <collection>/colors/<file>-<color>.jpeg
// and thumbs/<collection>/<file>-<color>.webp.
// Optional fields: size (resolution label, defaults to 2688×1512),
// variants: false (no color variants, the red original is shown for every color).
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
  { collection: "Pokemon", file: "clefairy-lamp-bench", title: "Clefairy · Lamp Bench" },
  { collection: "Pokemon", file: "umbreon-red-aurora", title: "Umbreon · Red Aurora" },
  { collection: "Pokemon", file: "umbreon-lake-reflection", title: "Umbreon · Lake Reflection" },
  { collection: "Pokemon", file: "lapras-cloudy-sea", title: "Lapras · Cloudy Sea" },
  { collection: "Pokemon", file: "lapras-mountain-lake", title: "Lapras · Mountain Lake" },
  { collection: "Pokemon", file: "lapras-red-sun", title: "Lapras · Red Sun" },
  { collection: "DC", file: "batman-rooftop", title: "Batman · Rooftop" },
  { collection: "DC", file: "flash-city-run", title: "Flash · City Run" },
  { collection: "DC", file: "superman-city-skyline", title: "Superman · City Skyline" },
  { collection: "DC", file: "superman-shattered-glass", title: "Superman · Shattered Glass", variants: false },
  { collection: "DC", file: "joker-red-sun", title: "Joker · Red Sun", size: "2560×1600" },
];

// Accent colors, sampled from the Paper Launcher color picker. Red is the original image.
// Must match COLORS in tools/recolor.py.
const COLORS = [
  { name: "red", hex: "#D23029" },
  { name: "teal", hex: "#1E797B" },
  { name: "yellow", hex: "#D5991E" },
  { name: "blue", hex: "#2E5DA8" },
  { name: "green", hex: "#4E7D3B" },
  { name: "purple", hex: "#8A3F7A" },
];

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const swatches = document.getElementById("swatches");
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

let color = "red";
let current = null;

// The file shown for the selected color: the original for red, or when the wallpaper has no variants.
const slug = (w) => (color === "red" || w.variants === false ? w.file : `${w.file}-${color}`);
const fullPath = (w) =>
  slug(w) === w.file ? `${w.collection}/${w.file}.jpeg` : `${w.collection}/colors/${slug(w)}.jpeg`;
const thumbPath = (w) => `thumbs/${w.collection}/${slug(w)}.webp`;

// One counter per file: red keeps the original key, so its earlier counts stay.
function showCount(key) {
  document.querySelectorAll(`[data-count="${key}"]`).forEach((el) => {
    el.textContent = typeof counts[key] === "number" ? countLabel(counts[key]) : "";
  });
}

async function loadCount(key) {
  if (key in counts) return showCount(key);
  counts[key] = null;
  try {
    const r = await fetch(`${COUNTER_API}/get/${COUNTER_NS}/${key}`, { cache: "no-store" });
    counts[key] = r.ok ? (await r.json()).value : 0;
  } catch {
    return; // counter unavailable: hide it
  }
  showCount(key);
}

function hitCount(key) {
  if (typeof counts[key] === "number") counts[key] += 1;
  showCount(key);
  fetch(`${COUNTER_API}/hit/${COUNTER_NS}/${key}`, { keepalive: true, cache: "no-store" })
    .then((r) => r.json())
    .then((d) => { if (typeof d.value === "number") { counts[key] = d.value; showCount(key); } })
    .catch(() => {});
}

let collection = "All";

function render() {
  grid.innerHTML = "";
  WALLPAPERS.filter((w) => collection === "All" || w.collection === collection).forEach((w) => {
    const key = slug(w);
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
    text.innerHTML = `<div class="title"></div><div class="meta">${w.collection} · ${w.size || "2688×1512"}</div><div class="count" data-count="${key}"></div>`;
    text.querySelector(".title").textContent = w.title;
    const dl = document.createElement("a");
    dl.className = "dl";
    dl.href = fullPath(w);
    dl.download = `${key}.jpeg`;
    dl.textContent = "Download";
    dl.addEventListener("click", () => hitCount(key));
    cap.append(text, dl);

    fig.append(frame, cap);
    grid.appendChild(fig);
    loadCount(key);
  });
}

function open(w) {
  current = w;
  viewerImg.src = fullPath(w);
  viewerImg.alt = w.title;
  viewerTitle.textContent = w.title;
  viewerDl.href = fullPath(w);
  viewerDl.download = `${slug(w)}.jpeg`;
  viewer.showModal();
}

viewerDl.addEventListener("click", () => { if (current) hitCount(slug(current)); });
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
    collection = c;
    render();
  });
  filters.appendChild(b);
});

// Color swatches. The choice is kept in the URL hash (#teal) so a link can be shared.
function setColor(name) {
  color = COLORS.some((c) => c.name === name) ? name : "red";
  document.documentElement.style.setProperty("--sun", COLORS.find((c) => c.name === color).hex);
  swatches.querySelectorAll(".swatch").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.color === color)));
}

COLORS.forEach((c) => {
  const b = document.createElement("button");
  b.className = "swatch";
  b.type = "button";
  b.dataset.color = c.name;
  b.style.background = c.hex;
  b.title = c.name[0].toUpperCase() + c.name.slice(1);
  b.setAttribute("aria-label", `${b.title} accent`);
  b.addEventListener("click", () => {
    setColor(c.name);
    history.replaceState(null, "", c.name === "red" ? location.pathname + location.search : `#${c.name}`);
    render();
  });
  swatches.appendChild(b);
});

setColor(location.hash.slice(1));
render();
