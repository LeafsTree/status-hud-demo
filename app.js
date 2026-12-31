/*
 * Status HUD. Read-only: it shows HUD_DATA (data.js) and never sends anything.
 *
 * How the controls work on the glasses:
 * - The highlight follows the browser's own focus, on <summary>s. They are not
 *   <button>s on purpose: with those, the Neural Band kept disconnecting.
 * - Enter is left to the browser, which clicks the focused button once.
 * - The glasses' Back gesture calls history.back(). So opening details adds
 *   one history entry, and going back always means history.back().
 *   Changing screen adds none (Meta allows only five entries in total).
 */
(function () {
  "use strict";

  const ICONS = { ok: "✓", warn: "!", down: "✕" };
  const screens = HUD_DATA.screens;
  const titleEl = document.getElementById("title");
  const viewEl = document.getElementById("view");
  const updatedEl = document.getElementById("updated");
  const dotsEl = document.getElementById("dots");

  const selected = screens.map(() => 0); // remembered highlight on each screen
  let screen = 0;
  let detailsOpen = false;
  let goingBack = false; // stops a double press from going back twice

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // A line you can select. It needs a <details> around it to work like a button.
  function addSelectable(node) {
    const box = el("details");
    box.append(node);
    viewEl.append(box);
  }

  function clock(time) {
    return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function age(time) {
    const minutes = Math.max(0, Math.floor((Date.now() - time) / 60000));
    if (minutes < 1) return "just now";
    if (minutes < 60) return minutes + " min ago";
    const hours = Math.floor(minutes / 60);
    return hours < 24 ? hours + " hr ago" : Math.floor(hours / 24) + " d ago";
  }

  function statusEl(item) {
    const word = item.word || item.status.toUpperCase();
    return el("span", "status " + item.status, ICONS[item.status] + " " + word);
  }

  // Text that contains an age gets refreshed by updateTimes().
  function timeEl(className, time, before) {
    const node = el("span", className);
    node.dataset.time = time;
    node.dataset.before = before;
    return node;
  }

  function updateTimes() {
    for (const node of viewEl.querySelectorAll("[data-time]")) {
      node.textContent = node.dataset.before + age(Number(node.dataset.time));
    }
    const time = HUD_DATA.updatedAt;
    const old = Date.now() - time >= HUD_DATA.oldAfterMinutes * 60000;
    updatedEl.className = old ? "old" : "";
    updatedEl.textContent =
      (old ? "! OLD DATA, " : "Last updated ") + clock(time) + ", " + age(time);
  }

  function showList() {
    titleEl.textContent = screens[screen].title;
    screens[screen].items.forEach((item, index) => {
      const row = el("summary");
      const words = el("span", "words");
      const name = el("div", "name", item.name);
      let note;
      if (item.time) note = timeEl("note", item.time, item.place + " · ");
      else note = el("span", "note", item.note);
      note.style.display = "block";
      words.append(name, note);
      row.append(words, statusEl(item));
      row.addEventListener("focus", () => {
        selected[screen] = index;
        highlight(row);
      });
      row.addEventListener("click", () => openDetails(index));
      addSelectable(row);
    });
  }

  function showDetails() {
    const item = screens[screen].items[selected[screen]];
    titleEl.textContent = item.name;

    const statusRow = el("div", "fact");
    statusRow.append(el("span", "label", "Status"), statusEl(item));
    viewEl.append(statusRow);

    for (const [label, value] of item.facts) {
      const row = el("div", "fact");
      const valueEl = value.time
        ? timeEl("value", value.time, clock(value.time) + ", ")
        : el("span", "value", value);
      row.append(el("span", "label", label), valueEl);
      viewEl.append(row);
    }

    const close = el("summary", "close", "Close");
    close.addEventListener("click", goBack);
    addSelectable(close);
  }

  function render() {
    viewEl.replaceChildren();
    if (detailsOpen) showDetails();
    else showList();
    dotsEl.replaceChildren(...screens.map((_, i) => el("i", i === screen ? "on" : "")));
    updateTimes();
    focusCurrent();
  }

  function highlight(button) {
    for (const other of viewEl.querySelectorAll(".selected")) other.classList.remove("selected");
    button.classList.add("selected");
  }

  function focusCurrent() {
    const buttons = viewEl.querySelectorAll("summary");
    const target = detailsOpen ? buttons[0] : buttons[selected[screen]];
    if (!target) return;
    highlight(target);
    target.focus();
  }

  function state() {
    return { screen, index: selected[screen], detailsOpen };
  }

  function openDetails(index) {
    selected[screen] = index;
    history.replaceState(state(), ""); // so Back returns to this same line
    detailsOpen = true;
    history.pushState(state(), "");
    render();
  }

  function goBack() {
    if (!detailsOpen || goingBack) return;
    goingBack = true;
    history.back(); // the popstate handler below redraws
  }

  function restore(saved) {
    if (!saved || !screens[saved.screen]) return;
    screen = saved.screen;
    selected[screen] = Math.min(saved.index, screens[screen].items.length - 1);
    detailsOpen = saved.detailsOpen;
  }

  window.addEventListener("popstate", (event) => {
    goingBack = false;
    restore(event.state);
    render();
  });

  function changeScreen(step) {
    if (detailsOpen) return;
    screen = (screen + step + screens.length) % screens.length;
    history.replaceState(state(), "");
    render();
  }

  function moveHighlight(step) {
    if (detailsOpen) return;
    const last = screens[screen].items.length - 1;
    selected[screen] = Math.min(last, Math.max(0, selected[screen] + step));
    focusCurrent();
  }

  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        event.preventDefault();
        if (!event.repeat) changeScreen(event.key === "ArrowRight" ? 1 : -1);
        break;
      case "ArrowUp":
      case "ArrowDown":
        event.preventDefault();
        moveHighlight(event.key === "ArrowDown" ? 1 : -1);
        break;
      case "Enter":
        // Normally the browser clicks the focused button for us. Block it only
        // when the key is held down, or it would open and close over and over.
        if (event.repeat) event.preventDefault();
        else if (!viewEl.contains(document.activeElement)) {
          event.preventDefault();
          focusCurrent();
        }
        break;
      case "Escape":
      case "Backspace":
        if (detailsOpen) {
          event.preventDefault();
          if (!event.repeat) goBack();
        }
        break;
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) updateTimes();
  });
  setInterval(updateTimes, 15000);

  document.getElementById("demo").hidden = !HUD_DATA.demo;
  restore(history.state);
  history.replaceState(state(), "");
  render();
})();
