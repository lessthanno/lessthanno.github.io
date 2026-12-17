# Zihao Xiao · 肖子浩

I lead an AI product team and build the interfaces our customers use.

| Language | Portfolio | Writing | PDF |
| --- | --- | --- | --- |
| English | [Profile](https://lessthanno.github.io/) | [Writing](https://lessthanno.github.io/blog/) | [Résumé](https://lessthanno.github.io/resume.pdf) |
| 中文 | [个人主页](https://lessthanno.github.io/zh/) | [技术博客](https://lessthanno.github.io/zh/blog/) | [简历](https://lessthanno.github.io/zh/resume.pdf) |
| 日本語 | [プロフィール](https://lessthanno.github.io/ja/) | [技術ブログ](https://lessthanno.github.io/ja/blog/) | [職務経歴書](https://lessthanno.github.io/ja/resume.pdf) |

GitHub Pages serves this static site from the repository root. To preview locally, run `python3 -m http.server 8000` and visit http://localhost:8000/.

The three languages share `site.css`, `blog/filter.js` and `social.js`. Keep article IDs stable when editing translations so shared links and language switching continue to work. Activity entries reflect dated public posts and repositories and are maintained manually.

The English homepage lives at `/`. The profile questions open prewritten answers in the browser. No visitor data is submitted by those buttons.

## Design and sources

[Digital Anqi](https://digitalanqi.com/) inspired the typography and interactive prints. `portfolio/studio.js` renders the prints locally using Canvas. The original AI-generated mecha artwork extends across the cover, experience panels, engineering blog, archive, and contact section. The three experience scenes are arranged vertically in `portfolio/scenes.webp` and framed by CSS. Select ASCII to switch from full color to a character drawing. Move a pointer over a print or touch it to see the underlying artwork. The images and page content also work without JavaScript.

Artwork credits for earlier versions and the current project assets follow.

- Caspar David Friedrich, [Wanderer above the Sea of Fog](https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg)
- Johannes Vermeer, [The Geographer](https://commons.wikimedia.org/wiki/File:Jan_Vermeer_-_The_Geographer.JPG)
- Katsushika Hokusai, [The Great Wave off Kanagawa](https://commons.wikimedia.org/wiki/File:Great_Wave_off_Kanagawa2.jpg)
- Project previews from [Layntra](https://github.com/lessthanno/Layntra), [Morning Tab](https://github.com/lessthanno/codex-morning-tab) and [Engram Agent](https://github.com/lessthanno/engram-agent)
- [Inter Tight](https://fonts.google.com/specimen/Inter+Tight) under the [SIL Open Font License](portfolio/inter-tight-OFL.txt)
