const messages = {
  'zh-CN': ['链接已复制', '复制链接'],
  en: ['Link copied', 'Copy link'],
  ja: ['コピーしました', 'リンクをコピー']
};
const [done, action] = messages[document.documentElement.lang];
for (const button of document.querySelectorAll(".share")) {
  const status = button.closest(".intro")?.querySelector(".notice") || button;
  const label = status.textContent;
  status.setAttribute("aria-live", "polite");
  let timer;
  button.addEventListener("click", async () => {
    const url = button.dataset.link;
    try {
      if (navigator.share && !button.closest("article")) {
        await navigator.share({ title: document.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      status.textContent = done;
      clearTimeout(timer);
      timer = setTimeout(() => status.textContent = label, 2000);
    } catch (error) {
      if (error.name !== "AbortError") window.prompt(action, url);
    }
  });
}

const ask = document.querySelector(".ask");
if (ask) {
  ask.hidden = false;
  const buttons = ask.querySelectorAll(".choices button");
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const expand = button.getAttribute("aria-expanded") === "false";
      for (const option of buttons) {
        const selected = expand && button === option;
        option.setAttribute("aria-expanded", String(selected));
        document.getElementById(option.getAttribute("aria-controls")).hidden = !selected;
      }
      if (expand) ask.scrollIntoView({block: "nearest"});
    });
  }
}
