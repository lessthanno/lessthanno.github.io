const messages = {
  'zh-CN': ['链接已复制', '复制链接'],
  en: ['Link copied', 'Copy link'],
  ja: ['コピーしました', 'リンクをコピー']
};
const [done, action] = messages[document.documentElement.lang];
for (const button of document.querySelectorAll(".share")) {
  const label = button.textContent;
  button.setAttribute("aria-live", "polite");
  let timer;
  button.addEventListener("click", async () => {
    const url = button.dataset.link;
    try {
      if (navigator.share && !button.closest("article")) {
        await navigator.share({ title: document.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      button.textContent = done;
      clearTimeout(timer);
      timer = setTimeout(() => button.textContent = label, 2000);
    } catch (error) {
      if (error.name !== "AbortError") window.prompt(action, url);
    }
  });
}
