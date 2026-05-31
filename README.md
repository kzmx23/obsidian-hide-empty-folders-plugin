# Hide Empty Folders

An [Obsidian](https://obsidian.md) plugin that hides **empty folders** from the file explorer in the left sidebar, with a one‑click toggle button to bring them back.

> 🇷🇺 Русское описание — ниже.

---

## What counts as an "empty" folder?

A folder is considered **empty** when there are **no files anywhere in its subtree** — not in the folder itself, and not in any nested subfolder.

This means a folder that contains only other folders is still hidden, as long as none of those folders (at any depth) contains a file. As soon as a single file appears somewhere inside, the whole branch becomes visible again.

"File" here means anything Obsidian tracks in its vault model, so the result always matches what you actually see in the explorer.

## Features

- 🙈 Hides empty folders from the file explorer.
- 🔘 A toggle button (ribbon icon) in the left sidebar:
  - **Pressed / active** → empty folders are shown.
  - **Released / inactive** → empty folders are hidden (default).
- 🎨 The button changes its icon and gets an accent color while folders are shown, and its tooltip reports how many empty folders were found.
- ⌨️ A command — **"Показать / скрыть пустые папки"** — for the command palette or a hotkey.
- ♻️ Updates automatically when files are created, deleted or renamed, and when you expand folders in the explorer.
- 💾 Remembers its on/off state across restarts.

## Installation

### Manual

1. Create the folder `<your-vault>/.obsidian/plugins/hide-empty-folders/`.
2. Copy `main.js` and `manifest.json` (from the latest [release](https://github.com/kzmx23/obsidian-hide-empty-folders-plugin/releases) or this repository) into it.
3. In Obsidian, open **Settings → Community plugins**, make sure *Restricted mode* is **off**, then enable **Hide Empty Folders**.

### Via BRAT

1. Install the [BRAT](https://github.com/TfTHacker/obsidian42-brat) community plugin.
2. In BRAT, choose **Add Beta plugin** and paste:
   `https://github.com/kzmx23/obsidian-hide-empty-folders-plugin`
3. Enable **Hide Empty Folders** in **Settings → Community plugins**.

## Usage

Look for the folder icon in the left ribbon:

- Click it once to **show** empty folders (icon turns into an open folder and is highlighted).
- Click it again to **hide** them.

The same action is available from the command palette as *"Показать / скрыть пустые папки"*.

## Note on Obsidian's file model

Obsidian only indexes the files it knows about. Folders that contain *only* files Obsidian doesn't track (and folders Obsidian excludes) appear empty to the plugin and will be hidden — exactly as they already appear empty in the file explorer.

## Development

The plugin is a single `main.js` (plain CommonJS, no build step required). To test changes with the [Obsidian CLI](https://help.obsidian.md/cli):

```bash
obsidian plugin:reload id=hide-empty-folders
obsidian dev:errors
```

## License

[MIT](LICENSE) © kzmx23

---

## 🇷🇺 Описание

Плагин для [Obsidian](https://obsidian.md), который скрывает **пустые папки** из проводника в левой панели, с кнопкой‑переключателем для их быстрого возврата.

### Что считается пустой папкой

Папка считается **пустой**, если во всём её поддереве **нет ни одного файла** — ни в самой папке, ни в одной из вложенных на любом уровне. Папка, в которой есть только другие папки, тоже скрывается, пока ни одна из них (на любой глубине) не содержит файла. Как только где‑то внутри появляется файл — вся ветка снова становится видимой.

### Возможности

- Скрывает пустые папки из проводника.
- Кнопка‑переключатель на боковой панели: **нажата** → папки показаны, **отжата** → скрыты (по умолчанию).
- Кнопка меняет иконку и подсвечивается акцентным цветом, когда папки показаны; в подсказке — число найденных пустых папок.
- Команда **«Показать / скрыть пустые папки»** для палитры команд или горячей клавиши.
- Пересчёт на лету при создании/удалении/переименовании файлов и при разворачивании папок.
- Состояние сохраняется между перезапусками.

### Установка вручную

1. Создайте папку `<хранилище>/.obsidian/plugins/hide-empty-folders/`.
2. Скопируйте в неё `main.js` и `manifest.json`.
3. В Obsidian: **Настройки → Сторонние плагины**, отключите *ограниченный режим* и включите **Hide Empty Folders**.
