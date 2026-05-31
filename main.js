"use strict";

const { Plugin, setIcon } = require("obsidian");

// CSS-класс на <body>, управляющий видимостью; пока он есть — пустые папки скрыты.
const HIDE_CLASS = "hef-hide-empty";
// CSS-класс на контейнере .nav-folder, помеченном как пустой.
const EMPTY_CLASS = "hef-empty";

module.exports = class HideEmptyFoldersPlugin extends Plugin {
  async onload() {
    const data = await this.loadData();
    // hideEmpty=true → пустые папки скрыты (состояние по умолчанию, кнопка «отжата»).
    // Кнопку нажали → показать → hideEmpty=false.
    this.hideEmpty = !(data && data.hideEmpty === false);

    this.injectStyle();

    // Кнопка в левом командном меню (ribbon) — переключатель.
    this.ribbonEl = this.addRibbonIcon("folder-x", "Пустые папки", () => this.toggle());
    this.updateRibbon();

    // Дублирующая команда (палитра команд / горячая клавиша).
    this.addCommand({
      id: "toggle-empty-folders",
      name: "Показать / скрыть пустые папки",
      callback: () => this.toggle(),
    });

    this.scheduleApply = debounce(() => this.apply(), 120);

    // Пересчитываем при любых изменениях в хранилище — они меняют «пустоту».
    this.registerEvent(this.app.vault.on("create", this.scheduleApply));
    this.registerEvent(this.app.vault.on("delete", this.scheduleApply));
    this.registerEvent(this.app.vault.on("rename", this.scheduleApply));

    // Проводник виртуализируется и перерисовывается при разворачивании папок —
    // наблюдаем за DOM, чтобы заново помечать появившиеся узлы.
    this.app.workspace.onLayoutReady(() => {
      this.setupObserver();
      this.apply();
    });
  }

  onunload() {
    document.body.classList.remove(HIDE_CLASS);
    document
      .querySelectorAll("." + EMPTY_CLASS)
      .forEach((el) => el.classList.remove(EMPTY_CLASS));
    if (this.styleEl) this.styleEl.remove();
    if (this.observer) this.observer.disconnect();
  }

  toggle() {
    this.hideEmpty = !this.hideEmpty;
    this.saveData({ hideEmpty: this.hideEmpty });
    this.apply();
  }

  injectStyle() {
    this.styleEl = document.createElement("style");
    this.styleEl.id = "hef-style";
    this.styleEl.textContent =
      `body.${HIDE_CLASS} .nav-folder.${EMPTY_CLASS} { display: none !important; }\n` +
      `.side-dock-ribbon-action.hef-showing { color: var(--text-accent); }\n`;
    document.head.appendChild(this.styleEl);
  }

  // Папка «пустая», если во всём её поддереве нет ни одного файла:
  // только пустые подпапки (или ничего). Результат кэшируется по пути.
  isEmpty(folder, cache) {
    const cached = cache.get(folder.path);
    if (cached !== undefined) return cached;
    let empty = true;
    for (const child of folder.children || []) {
      if (child.children === undefined) {
        // это файл — папка не пустая
        empty = false;
        break;
      }
    }
    if (empty) {
      for (const child of folder.children || []) {
        // дочерняя папка с файлами внутри делает родителя непустым
        if (child.children !== undefined && !this.isEmpty(child, cache)) {
          empty = false;
          break;
        }
      }
    }
    cache.set(folder.path, empty);
    return empty;
  }

  computeEmptySet() {
    const cache = new Map();
    const set = new Set();
    const walk = (folder) => {
      for (const child of folder.children || []) {
        if (child.children !== undefined) {
          if (this.isEmpty(child, cache)) set.add(child.path);
          walk(child);
        }
      }
    };
    walk(this.app.vault.getRoot());
    return set;
  }

  // Расставляем/снимаем класс EMPTY_CLASS на отрисованных контейнерах папок.
  markDom(emptySet) {
    const titles = document.querySelectorAll(".nav-folder-title[data-path]");
    titles.forEach((title) => {
      const path = title.getAttribute("data-path");
      const folderEl = title.closest(".nav-folder");
      if (folderEl) folderEl.classList.toggle(EMPTY_CLASS, emptySet.has(path));
    });
  }

  apply() {
    const emptySet = this.computeEmptySet();
    this.markDom(emptySet);
    document.body.classList.toggle(HIDE_CLASS, this.hideEmpty);
    this.updateRibbon(emptySet.size);
  }

  updateRibbon(count) {
    if (!this.ribbonEl) return;
    setIcon(this.ribbonEl, this.hideEmpty ? "folder-x" : "folder-open");
    this.ribbonEl.toggleClass("hef-showing", !this.hideEmpty);
    const suffix = count === undefined ? "" : ` (${count})`;
    this.ribbonEl.setAttribute(
      "aria-label",
      this.hideEmpty
        ? `Пустые папки скрыты${suffix} — нажмите, чтобы показать`
        : `Пустые папки показаны${suffix} — нажмите, чтобы скрыть`
    );
  }

  setupObserver() {
    const container =
      document.querySelector('.workspace-leaf-content[data-type="file-explorer"] .nav-files-container') ||
      document.querySelector(".nav-files-container");
    if (!container) return;
    // Наблюдаем только за childList: markDom меняет лишь атрибут class,
    // что не относится к childList и потому не вызывает зацикливания.
    this.observer = new MutationObserver(() => this.scheduleApply());
    this.observer.observe(container, { childList: true, subtree: true });
    this.register(() => this.observer && this.observer.disconnect());
  }
};

function debounce(fn, ms) {
  let timer = null;
  return function () {
    clearTimeout(timer);
    timer = setTimeout(fn, ms);
  };
}
