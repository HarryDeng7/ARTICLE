/**
 * 阅读页逻辑：根据 URL 中的 id 渲染文章，支持上一篇/下一篇与往期列表。
 */

(function () {
  "use strict";

  var WEEKDAY_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function formatDate(dateStr) {
    var parts = dateStr.split("-");
    var dt = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    return parseInt(parts[1], 10) + "月" + parseInt(parts[2], 10) + "日 · " +
      WEEKDAY_NAMES[dt.getDay()] + " · " + parts[0] + "年";
  }

  function renderBlocks(blocks) {
    return blocks.map(function (b) {
      switch (b.type) {
        case "h2":
          return "<h2 class=\"block-h2\">" + escapeHtml(b.text) + "</h2>";
        case "quote":
          return "<blockquote class=\"block-quote\">" + escapeHtml(b.text) + "</blockquote>";
        case "list":
          return "<ul class=\"block-list\">" +
            b.items.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("") +
            "</ul>";
        case "p":
        default:
          return "<p class=\"block-p\">" + escapeHtml(b.text) + "</p>";
      }
    }).join("");
  }

  function renderArticle(article) {
    var panel = document.getElementById("article-panel");
    panel.innerHTML =
      "<header class=\"article-head\">" +
      "<h1 class=\"article-title\">" + escapeHtml(article.title) + "</h1>" +
      "<p class=\"article-meta\">" + formatDate(article.date) + "</p>" +
      (article.excerpt ? "<p class=\"article-excerpt\">" + escapeHtml(article.excerpt) + "</p>" : "") +
      "</header>" +
      "<div class=\"article-body\">" + renderBlocks(article.blocks) + "</div>";

    document.title = article.title + " · 每周一文";
  }

  function renderNav(articles, currentId) {
    var sorted = articles.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var idx = sorted.findIndex(function (a) { return a.id === currentId; });

    var nav = document.getElementById("article-nav");
    var prevBtn = "";
    var nextBtn = "";

    if (idx > 0) {
      var prev = sorted[idx - 1];
      prevBtn = '<a class="nav-article prev" href="article.html?id=' + prev.id + '">' +
        '<span class="nav-dir">‹ 上一篇</span><span class="nav-title">' + escapeHtml(prev.title) + "</span></a>";
    } else {
      prevBtn = '<span class="nav-article prev is-disabled"><span class="nav-dir">‹ 已经是第一篇</span></span>';
    }

    if (idx < sorted.length - 1) {
      var next = sorted[idx + 1];
      nextBtn = '<a class="nav-article next" href="article.html?id=' + next.id + '">' +
        '<span class="nav-dir">下一篇 ›</span><span class="nav-title">' + escapeHtml(next.title) + "</span></a>";
    } else {
      nextBtn = '<span class="nav-article next is-disabled"><span class="nav-dir">已经是最后一篇 ›</span></span>';
    }

    nav.innerHTML = prevBtn + nextBtn;
  }

  function renderArchive(articles, currentId) {
    var list = document.getElementById("archive-list");
    var others = articles.filter(function (a) { return a.id !== currentId; })
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; });

    if (others.length === 0) {
      list.innerHTML = '<li class="empty-tip">还没有其他文章，这是第一篇。</li>';
      return;
    }

    list.innerHTML = others.map(function (a) {
      var parts = a.date.split("-");
      var label = parseInt(parts[1], 10) + "月" + parseInt(parts[2], 10) + "日";
      return '<li><a class="archive-link" href="article.html?id=' + a.id + '">' +
        '<span class="archive-date">' + label + "</span>" +
        '<span class="archive-title">' + escapeHtml(a.title) + "</span></a></li>";
    }).join("");
  }

  function showNotFound(restricted) {
    document.getElementById("article-panel").innerHTML =
      "<div class=\"not-found\">" +
      "<h1 class=\"article-title\">" + (restricted ? "这篇文章不向你开放" : "文章不存在") + "</h1>" +
      "<p class=\"block-p\">" + (restricted ? "这篇文章是发给其他读者的。" : "这篇文章可能还没有发布，或者链接有误。") + "</p>" +
      '<p><a class="back-btn inline" href="index.html">‹ 返回日历</a></p>' +
      "</div>";
    document.getElementById("article-nav").innerHTML = "";
    document.getElementById("archive-list").innerHTML = "";
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    var id = parseInt(params.get("id"), 10);

    var visibleArticles = Session.articlesForUser();
    var article = visibleArticles.find(function (a) { return a.id === id; });
    var exists = ARTICLES.some(function (a) { return a.id === id; });

    // 切换读者后重新加载，按新身份重新判断
    Session.renderChip(function () { location.reload(); });

    if (!article) {
      showNotFound(exists);
      return;
    }

    renderArticle(article);
    renderNav(visibleArticles, article.id);
    renderArchive(visibleArticles, article.id);
  });
})();
