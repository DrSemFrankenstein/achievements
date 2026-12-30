# Beat Crew — Incredibox-style HTML POC

Оригинальный proof of concept в духе Incredibox: семь персонажей, drag-and-drop звуков, синхронные лупы (Web Audio API), анимация под бит.

## На телефоне (после merge в `main`)

1. Смержи [PR #1](https://github.com/DrSemFrankenstein/achievements/pull/1) в `main`.
2. Дождись workflow **Deploy beat-poc to GitHub Pages** (вкладка Actions).
3. Открой в браузере на телефоне:

   **https://drsemfrankenstein.github.io/achievements/beat-poc/**

   (Нужен интернет; для звука один раз нажми **«Включить звук»** — так требует iOS/Android.)

Репозиторий должен публиковать сайт с ветки `gh-pages` (как у основного приложения). Workflow кладёт POC в подпапку `beat-poc/` и **не затирает** корень сайта (`keep_files: true`).

## Локально на компьютере

```bash
cd beat-poc
npx --yes serve -l 4173
```

Открой [http://localhost:4173](http://localhost:4173), нажми **«Включить звук»**, затем **Play**. Перетащи иконку на персонажа; потяни персонажа вниз, чтобы убрать дорожку.

Звуки синтезируются в браузере — без ассетов Incredibox.