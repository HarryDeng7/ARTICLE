/**
 * 会话逻辑：读者身份选择（localStorage 记忆）、按读者过滤文章。
 * 依赖：data/users.js（window.USERS）、data/articles.js（window.ARTICLES）
 */

window.Session = (function () {
  "use strict";

  var KEY = "weekly-journal-user";

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** 当前读者（localStorage 里记住的），没选过或已失效返回 null */
  function getCurrentUser() {
    if (!window.USERS || USERS.length === 0) return null;
    var id = localStorage.getItem(KEY);
    var found = null;
    USERS.forEach(function (u) {
      if (u.id === id) found = u;
    });
    return found;
  }

  /** 当前读者能看到的文章列表 */
  function articlesForUser() {
    var user = getCurrentUser();
    var hasUsers = window.USERS && USERS.length > 0;
    return ARTICLES.filter(function (a) {
      // 没有配置读者，或读者身份未确定：不限制
      if (!hasUsers || !user) return true;
      var aud = a.audience;
      // 没写 audience 的文章所有人都能看到
      if (!aud) return true;
      var list = Array.isArray(aud) ? aud : [aud];
      return list.indexOf(user.id) !== -1;
    });
  }

  /** 顶部显示当前读者的小徽章，点击可切换 */
  function renderChip(onSwitch) {
    var wrap = document.getElementById("user-chip");
    if (!wrap) return;
    var user = getCurrentUser();
    if (!user) {
      wrap.innerHTML = "";
      return;
    }
    wrap.innerHTML =
      '<button class="user-chip" id="user-chip-btn" title="点击切换读者">' +
      '<span class="user-dot" style="background:' + escapeHtml(user.color) + '"></span>' +
      '<span class="user-name">' + escapeHtml(user.name) + "</span>" +
      '<span class="user-switch">切换</span>' +
      "</button>";
    wrap.querySelector("#user-chip-btn").addEventListener("click", function () {
      showPicker(onSwitch);
    });
  }

  /** 弹出“选择你的名字”选择器，选中后写入 localStorage */
  function showPicker(onDone) {
    if (!window.USERS || USERS.length === 0) return;

    var overlay = document.createElement("div");
    overlay.className = "user-picker-overlay";

    var options = USERS.map(function (u) {
      return '<button class="user-option" data-id="' + u.id + '">' +
        '<span class="user-dot big" style="background:' + escapeHtml(u.color) + '"></span>' +
        '<span class="user-option-name">' + escapeHtml(u.name) + "</span>" +
        "</button>";
    }).join("");

    overlay.innerHTML =
      '<div class="user-picker-card">' +
      "<h2 class=\"user-picker-title\">欢迎来到每周一文</h2>" +
      '<p class="user-picker-sub">选择你的名字，查看发给你的文章</p>' +
      '<div class="user-options">' + options + "</div>" +
      '<p class="user-picker-hint">每位读者只能看到属于自己的文章</p>' +
      "</div>";

    document.body.appendChild(overlay);

    overlay.addEventListener("click", function (e) {
      var btn = e.target.closest(".user-option");
      if (!btn) return;
      localStorage.setItem(KEY, btn.getAttribute("data-id"));
      overlay.remove();
      renderChip(onDone);
      if (onDone) onDone();
    });
  }

  /** 入口：没有读者配置直接继续；否则必须选一个读者后才执行 onReady */
  function requireUser(onReady) {
    if (!window.USERS || USERS.length === 0 || getCurrentUser()) {
      onReady();
      return;
    }
    showPicker(onReady);
  }

  return {
    getCurrentUser: getCurrentUser,
    articlesForUser: articlesForUser,
    renderChip: renderChip,
    showPicker: showPicker,
    requireUser: requireUser
  };
})();
