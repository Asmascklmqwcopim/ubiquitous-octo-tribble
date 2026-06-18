"use strict";

(() => {
  const STORAGE_KEY = "taskflow.tasks.v1";

  const form = document.getElementById("task-form");
  const input = document.getElementById("task-input");
  const prioritySelect = document.getElementById("task-priority");
  const list = document.getElementById("task-list");
  const emptyMsg = document.getElementById("empty-msg");
  const stats = document.getElementById("stats");
  const search = document.getElementById("search");
  const clearDoneBtn = document.getElementById("clear-done");
  const filterButtons = document.querySelectorAll(".filter-btn");

  let tasks = load();
  let currentFilter = "all";
  let query = "";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function addTask(text, priority) {
    tasks.unshift({
      id: Date.now() + Math.random().toString(16).slice(2),
      text: text.trim(),
      priority,
      done: false,
      created: new Date().toISOString(),
    });
    save();
    render();
  }

  function toggleTask(id) {
    const t = tasks.find((t) => t.id === id);
    if (t) {
      t.done = !t.done;
      save();
      render();
    }
  }

  function deleteTask(id) {
    tasks = tasks.filter((t) => t.id !== id);
    save();
    render();
  }

  function editTask(id) {
    const t = tasks.find((t) => t.id === id);
    if (!t) return;
    const next = prompt("Изменить задачу:", t.text);
    if (next !== null && next.trim()) {
      t.text = next.trim();
      save();
      render();
    }
  }

  function clearDone() {
    if (!tasks.some((t) => t.done)) return;
    if (confirm("Удалить все выполненные задачи?")) {
      tasks = tasks.filter((t) => !t.done);
      save();
      render();
    }
  }

  function getVisible() {
    return tasks.filter((t) => {
      const byFilter =
        currentFilter === "all" ||
        (currentFilter === "active" && !t.done) ||
        (currentFilter === "done" && t.done);
      const byQuery = t.text.toLowerCase().includes(query.toLowerCase());
      return byFilter && byQuery;
    });
  }

  function render() {
    list.innerHTML = "";
    const visible = getVisible();

    visible.forEach((t) => {
      const li = document.createElement("li");
      li.className = `task-item priority-${t.priority}${t.done ? " done" : ""}`;
      li.dataset.id = t.id;

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = t.done;
      checkbox.dataset.action = "toggle";

      const span = document.createElement("span");
      span.className = "task-text";
      span.textContent = t.text;
      span.dataset.action = "toggle";
      span.title = `Приоритет: ${t.priority}`;

      const actions = document.createElement("div");
      actions.className = "task-actions";
      const editBtn = document.createElement("button");
      editBtn.textContent = "✏️";
      editBtn.title = "Редактировать";
      editBtn.dataset.action = "edit";
      const delBtn = document.createElement("button");
      delBtn.className = "del";
      delBtn.textContent = "🗑️";
      delBtn.title = "Удалить";
      delBtn.dataset.action = "delete";
      actions.append(editBtn, delBtn);

      li.append(checkbox, span, actions);
      list.appendChild(li);
    });

    const total = tasks.length;
    const doneCount = tasks.filter((t) => t.done).length;
    stats.textContent = total
      ? `Всего: ${total} · Выполнено: ${doneCount} · Осталось: ${total - doneCount}`
      : "";
    emptyMsg.style.display = visible.length ? "none" : "block";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (input.value.trim()) {
      addTask(input.value, prioritySelect.value);
      input.value = "";
      input.focus();
    }
  });

  list.addEventListener("click", (e) => {
    const item = e.target.closest(".task-item");
    if (!item) return;
    const id = item.dataset.id;
    const action = e.target.dataset.action;
    if (e.target.type === "checkbox") return;
    if (action === "toggle") toggleTask(id);
    else if (action === "edit") editTask(id);
    else if (action === "delete") deleteTask(id);
  });
  list.addEventListener("change", (e) => {
    if (e.target.dataset.action === "toggle") {
      const item = e.target.closest(".task-item");
      if (item) toggleTask(item.dataset.id);
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.dataset.filter;
      render();
    });
  });

  search.addEventListener("input", (e) => {
    query = e.target.value;
    render();
  });

  clearDoneBtn.addEventListener("click", clearDone);

  render();
})();
