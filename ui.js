const $ = (id) => document.getElementById(id);
const root = document.documentElement;
const theme = () =>
  $("theme").setAttribute(
    "aria-pressed",
    String(root.dataset.theme === "dark"),
  );
theme();
$("theme").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  theme();
  try {
    localStorage.theme = root.dataset.theme;
  } catch {}
};
const menu = $("menu");
const nav = $("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.onclick = () => {
  const open = !nav.classList.contains("open");
  setMenu(open);
  // In the narrow layout the menu button follows the links in the DOM.
  if (open) nav.querySelector("a").focus();
};
function dismissMenu(event) {
  if (
    nav.classList.contains("open") &&
    !menu.contains(event.target) &&
    !nav.contains(event.target)
  )
    setMenu(false);
}
document.addEventListener("focusin", dismissMenu);
document.addEventListener("click", dismissMenu);
if ($("count")) {
  const search = document.querySelector("[type=search]"),
    filters = ["year", "type", "topic"].map($),
    papers = [...document.querySelectorAll(".paper")];
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[.,]/g, " ")
      .replace(/[-‐‑–—]/g, " ");
  function update() {
    const words = normalize(search.value).trim().split(/\s+/);
    let count = 0;
    for (const p of papers) {
      const text = normalize(p.dataset.search);
      p.hidden =
        filters.some(
          (el) => el.value && !p.dataset[el.id].split(",").includes(el.value),
        ) || !words.every((word) => text.includes(word));
      if (!p.hidden) count++;
    }
    $("count").textContent =
      count === 0
        ? "No matches"
        : count + " publication" + (count === 1 ? "" : "s");
  }
  search.oninput = update;
  filters.forEach((f) => (f.onchange = update));
  $("compact").onchange = (e) =>
    $("main").classList.toggle("compact", e.target.checked);
  $("clear").onclick = () => {
    [search, ...filters].forEach((el) => (el.value = ""));
    update();
  };
  document.querySelectorAll("[data-panel]").forEach(
    (b) =>
      (b.onclick = () => {
        const panel = $(b.getAttribute("aria-controls"));
        panel.hidden = !panel.hidden;
        b.setAttribute("aria-expanded", String(!panel.hidden));
      }),
  );
  document.querySelectorAll(".copy-link").forEach((link) => {
    const feedback = link.nextElementSibling;
    let timer;
    link.onclick = async (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      event.preventDefault();
      const url = new URL(link.href);
      url.search = "";
      // A local file URL would expose the visitor's filesystem path.
      const offline = url.protocol === "file:";
      const target = offline ? "publications.html" + url.hash : url.href;
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(target);
        feedback.textContent = offline ? "Relative link copied" : "Link copied";
        timer = setTimeout(() => (feedback.textContent = ""), 2200);
      } catch {
        feedback.textContent = target;
        getSelection()?.selectAllChildren(feedback);
      }
    };
  });
  document.querySelectorAll(".copy").forEach(
    (b) =>
      (b.onclick = async () => {
        let el = b.previousElementSibling;
        try {
          await navigator.clipboard.writeText(el.textContent);
          b.textContent = "Copied";
        } catch {
          getSelection().selectAllChildren(el);
          b.textContent = "Selected · press ⌘C or Ctrl+C";
        }
        setTimeout(() => (b.textContent = "Copy BibTeX"), 2600);
      }),
  );
  update();
}

const reveal = document.querySelector("button.reveal");
if (reveal) {
  const box = $("address"),
    link = box.querySelector("a"),
    copy = box.querySelector("button");
  reveal.onclick = () => {
    const open = box.hidden;
    box.hidden = !open;
    reveal.setAttribute("aria-expanded", String(open));
    const label = reveal.querySelector("span");
    if (label)
      label.textContent = open ? "Hide email address" : "Show email address";
    if (open) {
      const to = ["ashwin", ["iitk", "ac", "in"].join(".")].join("@");
      link.href = "mailto:" + to;
      link.textContent = to;
      link.focus();
    } else {
      link.removeAttribute("href");
      link.textContent = "";
    }
  };
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(link.textContent);
      copy.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(link);
      copy.textContent = "Selected for copying";
    }
    setTimeout(() => (copy.textContent = "Copy address"), 2000);
  };
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  } else if (reveal && !$("address").hidden) {
    reveal.click();
    reveal.focus();
  }
});
