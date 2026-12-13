const filters = document.querySelector(".filters");
const articles = [...document.querySelectorAll(".entries article")];
const more = document.querySelector(".more button");
let expanded = false;

function render(key) {
  let count = 0;
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.key === key));
  }
  for (const article of articles) {
    const match = key === filters.dataset.all || article.dataset.topic === key;
    if (match) count++;
    article.hidden = !match || (more && !expanded && count > 4);
  }
  if (more) more.hidden = expanded || count <= 4;
}
filters.hidden = false;
filters.addEventListener("click", event => {
  const selected = event.target.closest("button");
  if (!selected) return;
  expanded = false;
  render(selected.dataset.key);
});
more?.addEventListener("click", () => {
  expanded = true;
  render(filters.querySelector('[aria-pressed="true"]').dataset.key);
  articles.filter(a => !a.hidden)[4]?.querySelector("a").focus();
});
render(filters.dataset.all);

function openNote() {
  const article = document.getElementById(location.hash.slice(1));
  if (!article?.matches(".entries article[id]")) return;
  render(filters.dataset.all);
  article.querySelector("details").open = true;
  for (const link of document.querySelectorAll(".lang a")) link.hash = location.hash;
  article.scrollIntoView();
}
window.addEventListener("hashchange", openNote);
openNote();
