const grid = document.querySelector("#client-grid");
const panel = document.querySelector("#client-details");
const panelTitle = document.querySelector("#active-client-name");
const panelIndex = document.querySelector("#active-client-index");
const list = document.querySelector("#active-client-pages");
const filter = document.querySelector("#filter");
const count = document.querySelector("#count");
const empty = document.querySelector("#empty");

const clean = (text) => text.toLowerCase().normalize("NFKD")
  .replace(/\p{Diacritic}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();

const clients = [...grid.querySelectorAll(".client-card")].map((card) => {
  const link = card.querySelector(".client-trigger");
  const name = card.querySelector(".client-name").textContent;
  const counter = card.querySelector(".page-count");
  const button = document.createElement("button");
  button.className = link.className;
  button.type = "button";
  button.title = name;
  button.setAttribute("aria-controls", panel.id);
  button.setAttribute("aria-expanded", "false");
  button.append(...link.childNodes);
  link.replaceWith(button);

  const entries = [...card.querySelector("template").content.querySelectorAll("li")]
    .map((row) => ({ row, search: clean(name + " " + row.dataset.search) }));
  const client = { card, button, name, counter, entries, index: link.getAttribute("href"), matches: entries };
  button.addEventListener("click", () => show(active === client ? null : client));
  return client;
});

let active = null;
let visible = clients;

function placePanel() {
  if (!active) return;

  const columns = getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length;
  const position = visible.indexOf(active);
  const rowEnd = Math.min(visible.length - 1, position + columns - position % columns - 1);
  const lastCard = visible[rowEnd].card;
  if (lastCard.nextElementSibling !== panel) lastCard.after(panel);
}

function show(client) {
  if (active) active.button.setAttribute("aria-expanded", "false");
  active = client;
  panel.hidden = !client;

  if (!client) {
    list.replaceChildren();
    return;
  }

  client.button.setAttribute("aria-expanded", "true");
  panelTitle.textContent = client.name;
  panelIndex.href = client.index;
  list.replaceChildren(...client.matches.map(({ row }) => row.cloneNode(true)));
  placePanel();
}

function updateResults() {
  const terms = clean(filter.value).split(" ").filter(Boolean);
  let total = 0;

  visible = clients.filter((client) => {
    client.matches = client.entries.filter(({ search }) => terms.every((term) => search.includes(term)));
    const n = client.matches.length;
    client.card.hidden = n === 0;
    client.counter.textContent = n + (terms.length ? (n === 1 ? " match" : " matches") : (n === 1 ? " page" : " pages"));
    total += n;
    return n > 0;
  });

  count.textContent = total + (total === 1 ? " landing page" : " landing pages")
    + " · " + visible.length + (visible.length === 1 ? " client" : " clients");
  empty.hidden = total !== 0;
  if (active) show(visible.includes(active) ? active : null);
}

filter.addEventListener("input", updateResults);
window.addEventListener("resize", placePanel);
grid.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !active) return;
  const button = active.button;
  show(null);
  button.focus();
});
updateResults();
