// Add new wallpapers here. Full image: <collection>/<file>.jpeg, thumbnail: thumbs/<collection>/<file>.webp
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
];

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const viewer = document.getElementById("viewer");
const viewerImg = document.getElementById("viewer-img");
const viewerTitle = document.getElementById("viewer-title");
const viewerDl = document.getElementById("viewer-dl");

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
    text.innerHTML = `<div class="title"></div><div class="meta">${w.collection} · 2688×1512</div>`;
    text.querySelector(".title").textContent = w.title;
    const dl = document.createElement("a");
    dl.className = "dl";
    dl.href = fullPath(w);
    dl.download = `${w.file}.jpeg`;
    dl.textContent = "Download";
    cap.append(text, dl);

    fig.append(frame, cap);
    grid.appendChild(fig);
  });
}

function open(w) {
  viewerImg.src = fullPath(w);
  viewerImg.alt = w.title;
  viewerTitle.textContent = w.title;
  viewerDl.href = fullPath(w);
  viewerDl.download = `${w.file}.jpeg`;
  viewer.showModal();
}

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
