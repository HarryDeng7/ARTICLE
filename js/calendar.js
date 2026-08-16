/**
 * 日历页逻辑：按周显示文章，点击文章进入阅读页。
 */

(function () {
  "use strict";

  var WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];
  var WEEKDAY_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  var today = new Date();
  var viewYear = today.getFullYear();
  var viewMonth = today.getMonth(); // 0-11

  // dateStr("2026-08-17") -> 文章对象（只包含当前读者能看的）
  function buildArticlesByDate() {
    var map = {};
    Session.articlesForUser().forEach(function (a) {
      map[a.date] = a;
    });
    return map;
  }

  function pad(n) {
    return n < 10 ? "0" + n : "" + n;
  }

  function dateStr(y, m, d) {
    return y + "-" + pad(m + 1) + "-" + pad(d);
  }

  // 该日期属于第几周（用于判断同一周内的文章数量）
  function getWeekMonday(y, m, d) {
    var dt = new Date(y, m, d);
    var diff = (dt.getDay() + 6) % 7; // 周一为 0
    dt.setDate(dt.getDate() - diff);
    return dt;
  }

  function renderWeekdays() {
    document.getElementById("cal-weekdays").innerHTML = WEEKDAYS
      .map(function (w) { return '<span class="cal-weekday">' + w + "</span>"; })
      .join("");
  }

  function renderCalendar() {
    var title = document.getElementById("cal-title");
    title.textContent = viewYear + "年" + (viewMonth + 1) + "月";

    var grid = document.getElementById("cal-grid");
    grid.innerHTML = "";

    var articlesByDate = buildArticlesByDate();

    var firstDay = new Date(viewYear, viewMonth, 1);
    var startOffset = (firstDay.getDay() + 6) % 7; // 周一开头
    var gridStart = new Date(viewYear, viewMonth, 1 - startOffset);

    var thisWeekMonday = getWeekMonday(
      today.getFullYear(), today.getMonth(), today.getDate()
    );

    var weekRow = null;
    for (var i = 0; i < 42; i++) {
      var cellDate = new Date(gridStart);
      cellDate.setDate(gridStart.getDate() + i);

      if (i % 7 === 0) {
        weekRow = document.createElement("div");
        weekRow.className = "cal-week";
        grid.appendChild(weekRow);
      }

      var y = cellDate.getFullYear();
      var m = cellDate.getMonth();
      var d = cellDate.getDate();
      var key = dateStr(y, m, d);
      var article = articlesByDate[key];

      var cell = document.createElement("div");
      cell.className = "cal-cell";
      if (m !== viewMonth) cell.classList.add("is-outside");

      var isToday = y === today.getFullYear() && m === today.getMonth() && d === today.getDate();
      if (isToday) cell.classList.add("is-today");

      var sameWeek = getWeekMonday(y, m, d).getTime() === thisWeekMonday.getTime();
      if (sameWeek) cell.classList.add("is-current-week");

      var num = document.createElement("span");
      num.className = "cal-day-num";
      num.textContent = d;

      cell.appendChild(num);

      if (article) {
        cell.classList.add("has-article");

        var chip = document.createElement("a");
        chip.className = "article-chip";
        chip.href = "article.html?id=" + article.id;
        chip.title = article.title + "（" + WEEKDAY_NAMES[cellDate.getDay()] + "）";
        chip.textContent = article.title;
        chip.addEventListener("click", function (e) {
          e.stopPropagation();
        });
        cell.appendChild(chip);
      }

      weekRow.appendChild(cell);
    }
  }

  /**
   * 展板：展示最新一期的文章（按发布日期取最新）
   */
  function renderBillboard() {
    var el = document.getElementById("billboard");
    if (!el) return;

    var list = Session.articlesForUser();

    if (list.length === 0) {
      el.innerHTML =
        '<div class="billboard-inner">' +
        '<span class="billboard-badge">最新一期</span>' +
        '<h2 class="billboard-title">还没有文章</h2>' +
        '<p class="billboard-excerpt">发给你文章后，会展示在这里。</p>' +
        "</div>";
      return;
    }

    var latest = list.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : -1;
    })[0];
    var parts = latest.date.split("-");
    var label = parseInt(parts[1], 10) + "月" + parseInt(parts[2], 10) + "日";

    el.innerHTML =
      '<a class="billboard-link" href="article.html?id=' + latest.id + '">' +
      '<div class="billboard-inner">' +
      '<span class="billboard-badge">最新一期</span>' +
      '<h2 class="billboard-title">' + escapeHtml(latest.title) + "</h2>" +
      '<p class="billboard-meta">' + label + " 发布</p>" +
      (latest.excerpt
        ? '<p class="billboard-excerpt">' + escapeHtml(latest.excerpt) + "</p>"
        : "") +
      "</div></a>";
  }

  function renderMonthArticles() {
    // 移动端：日历格子太小，文章以列表形式展示在本月文章里
    var listEl = document.getElementById("month-articles");

    var monthArticles = Session.articlesForUser().filter(function (a) {
      var parts = a.date.split("-");
      return parseInt(parts[0], 10) === viewYear && parseInt(parts[1], 10) === viewMonth + 1;
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });

    if (monthArticles.length === 0) {
      listEl.innerHTML = '<h2 class="month-articles-title">本月文章</h2><p class="empty-tip">本月还没有文章，下个月再来看看吧。</p>';
      return;
    }

    var html = '<h2 class="month-articles-title">本月文章</h2><ul class="month-articles-list">';
    monthArticles.forEach(function (a) {
      var parts = a.date.split("-");
      var label = parseInt(parts[1], 10) + "月" + parseInt(parts[2], 10) + "日";
      html += '<li><a class="month-article-link" href="article.html?id=' + a.id + '">' +
        '<span class="month-article-date">' + label + "</span>" +
        '<span class="month-article-title">' + escapeHtml(a.title) + "</span></a></li>";
    });
    html += "</ul>";
    listEl.innerHTML = html;
  }

  function renderAll() {
    renderBillboard();
    renderCalendar();
    renderMonthArticles();
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderWeekdays();
    Session.renderChip(function () { renderAll(); });
    Session.requireUser(renderAll);

    document.getElementById("prev-month").addEventListener("click", function () {
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderAll();
    });

    document.getElementById("next-month").addEventListener("click", function () {
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderAll();
    });

    document.getElementById("today-btn").addEventListener("click", function () {
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
      renderAll();
    });
  });
})();
