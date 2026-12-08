/* =========================================================
   流水断崖的分享屋 · 交互脚本
   无第三方依赖，直接双击 index.html 即可运行
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "lsdy-theme";

  /* ---------- 主题切换 ---------- */
  function currentTheme() {
    return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function setTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch (err) {
        /* 隐私模式下忽略 */
      }
    }
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        theme === "dark" ? "切换到浅色模式" : "切换到深色模式"
      );
      btn.setAttribute("title", theme === "dark" ? "切换到浅色模式" : "切换到深色模式");
    });
  }

  setTheme(currentTheme(), false);

  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark", true);
    });
  });

  /* ---------- 收藏本站 ---------- */
  var bookmarkBtn = document.querySelector("[data-bookmark]");
  if (bookmarkBtn) {
    bookmarkBtn.addEventListener("click", function () {
      var title = document.title;
      var url = window.location.href;
      try {
        if (window.sidebar && typeof window.sidebar.addPanel === "function") {
          window.sidebar.addPanel(title, url, "");
          showToast("已添加收藏");
          return;
        }
        if (window.external && typeof window.external.AddFavorite === "function") {
          window.external.AddFavorite(url, title);
          showToast("已添加收藏");
          return;
        }
      } catch (err) {
        /* 现代浏览器不允许脚本直接写收藏夹 */
      }
      var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
      showToast(
        "请按 " + (isMac ? "Command + D" : "Ctrl + D") + " 收藏本站，可在收藏夹中拖到最前"
      );
    });
  }

  /* 跟随系统主题变化（仅当用户没有手动选择过、且没有通过 ?theme= 强制指定时） */
  var forcedTheme = null;
  try {
    forcedTheme = new URLSearchParams(window.location.search).get("theme");
  } catch (err) {
    forcedTheme = null;
  }

  if (!forcedTheme && window.matchMedia) {
    var media = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function (event) {
      var saved = null;
      try {
        saved = localStorage.getItem(THEME_KEY);
      } catch (err) {
        saved = null;
      }
      if (!saved) {
        setTheme(event.matches ? "dark" : "light", false);
      }
    };
    if (typeof media.addEventListener === "function") {
      media.addEventListener("change", onChange);
    }
  }

  /* ---------- 轻提示 ---------- */
  var toast = document.querySelector("[data-toast]");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  /* ---------- 下载占位提示 ---------- */
  document.querySelectorAll("[data-demo-download]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      var name = link.getAttribute("data-app-name") || "软件";
      showToast("演示站点：" + name + " 的下载地址请在 data/apps.json 中填写");
    });
  });

  /* ---------- 复制联系方式 ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy") || "";
      var done = function () {
        showToast("已复制：" + text);
        var old = btn.innerHTML;
        btn.textContent = "已复制";
        window.setTimeout(function () {
          btn.innerHTML = old;
        }, 1600);
      };

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
      } else {
        fallbackCopy();
      }

      function fallbackCopy() {
        try {
          var area = document.createElement("textarea");
          area.value = text;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          document.execCommand("copy");
          document.body.removeChild(area);
          done();
        } catch (err) {
          showToast("复制失败，请手动选择文本");
        }
      }
    });
  });

  /* ---------- 下载页：返回上一页 / 未配置下载地址提示 ---------- */
  document.querySelectorAll("[data-back]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var fallback = btn.getAttribute("data-fallback") || "../index.html";
      if (window.history.length > 1) {
        window.history.back();
      } else {
        window.location.href = fallback;
      }
    });
  });

  document.querySelectorAll("[data-download-missing]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      showToast("下载地址还未配置，请在 data/apps.json 中填写");
    });
  });

  /* ---------- 顶栏滚动状态 ---------- */
  var topbar = document.querySelector(".topbar");
  function onScroll() {
    if (topbar) {
      topbar.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    var backtop = document.querySelector("[data-backtop]");
    if (backtop) {
      backtop.classList.toggle("is-visible", window.scrollY > 560);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 返回顶部 ---------- */
  var backtop = document.querySelector("[data-backtop]");
  if (backtop) {
    backtop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 滚动入场 ---------- */
  var revealItems = document.querySelectorAll(".reveal");
  revealItems.forEach(function (item, index) {
    if (!item.style.getPropertyValue("--delay")) {
      var group = item.parentElement ? item.parentElement.children : [];
      var i = Array.prototype.indexOf.call(group, item);
      item.style.setProperty("--delay", Math.min(i, 5) * 0.055 + "s");
    }
  });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });

    /* 兜底：某些浏览器 / 截图环境下 IntersectionObserver 回调不会触发，
       保证所有内容在 1.8 秒后一定可见，避免出现永久空白 */
    window.setTimeout(function () {
      revealItems.forEach(function (item) {
        item.classList.add("is-visible");
      });
    }, 1800);
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- 页脚年份 ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- 快捷键：按 T 切换主题 ---------- */
  document.addEventListener("keydown", function (event) {
    if (event.key.toLowerCase() !== "t") return;
    var tag = (event.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || event.target.isContentEditable) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    setTheme(currentTheme() === "dark" ? "light" : "dark", true);
  });
})();
