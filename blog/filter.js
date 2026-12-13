const filters = document.querySelector(".filters");
const articles = document.querySelectorAll(".entries article");
filters.hidden = false;
filters.addEventListener("click", (event) => {
  const selected = event.target.closest("button");
  if (!selected) return;
  for (const button of filters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button === selected));
  }
  const topic = selected.dataset.key;
  for (const article of articles) {
    article.hidden = topic !== "全部" && article.dataset.topic !== topic;
  }
});
