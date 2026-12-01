const grid = document.querySelector("#client-grid");
const panel = document.querySelector("#client-details");
const panelTitle = document.querySelector("#active-client-name");
const panelIndex = document.querySelector("#active-client-index");
const list = document.querySelector("#active-client-pages");
const filter = document.querySelector("#filter");
const count = document.querySelector("#count");
const empty = document.querySelector("#empty");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const collapsedFrame = {
  height: "0px", opacity: 0, paddingTop: "0px", paddingBottom: "0px",
  borderTopWidth: "0px", borderBottomWidth: "0px"
};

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
  button.addEventListener("click", () => show(requested === client ? null : client));
  return client;
});

let active = null;
let requested = null;
let visible = clients;
let movement = null;

function placePanel() {
  if (!active) return;

  const columns = getComputedStyle(grid).gridTemplateColumns.split(/\s+/).length;
  const position = visible.indexOf(active);
  const rowEnd = Math.min(visible.length - 1, position + columns - position % columns - 1);
  const lastCard = visible[rowEnd].card;
  if (lastCard.nextElementSibling !== panel) lastCard.after(panel);
}

function renderPanel(client) {
  if (active) active.button.setAttribute("aria-expanded", "false");
  active = client;
  panel.hidden = !client;
  panel.inert = false;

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

function panelFrame() {
  const style = getComputedStyle(panel);
  return {
    height: panel.getBoundingClientRect().height + "px",
    opacity: style.opacity,
    paddingTop: style.paddingTop,
    paddingBottom: style.paddingBottom,
    borderTopWidth: style.borderTopWidth,
    borderBottomWidth: style.borderBottomWidth
  };
}

function animatePanel(from, to, duration, onFinish) {
  panel.classList.add("is-moving");
  const animation = panel.animate([from, to], {
    duration, easing: "cubic-bezier(.22, .72, .28, 1)", fill: "both"
  });
  movement = animation;
  animation.onfinish = () => {
    if (movement !== animation) return;
    movement = null;
    animation.cancel();
    panel.classList.remove("is-moving");
    onFinish?.();
  };
}

function show(client, animate = true) {
  requested = client;
  const from = active ? panelFrame() : collapsedFrame;
  movement?.cancel();
  movement = null;
  panel.classList.remove("is-moving");

  if (!animate || reducedMotion.matches || !panel.animate) {
    renderPanel(client);
    return;
  }

  const open = (start) => {
    renderPanel(client);
    if (client) animatePanel(start, panelFrame(), 320);
  };
  if (active && active !== client) {
    active.button.setAttribute("aria-expanded", "false");
    panel.inert = true;
    animatePanel(from, collapsedFrame, 220, () => open(collapsedFrame));
  } else {
    open(from);
  }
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
  if (active || requested) show(visible.includes(requested) ? requested : null, false);
}

filter.addEventListener("input", updateResults);
window.addEventListener("resize", () => {
  if (movement) show(requested, false);
  else placePanel();
});
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches && movement) show(requested, false);
});
grid.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !active || !requested) return;
  const button = active.button;
  show(null);
  button.focus();
});
updateResults();
