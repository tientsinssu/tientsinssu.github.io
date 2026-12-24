/* Mobile navigation drawer. Desktop keeps the sidebar fixed and always interactive. */
(function () {
  var root = document.documentElement;
  var sidebar = document.getElementById("site-sidebar");
  var toggleBtn = document.querySelector("[data-nav-toggle]");
  var closeBtn = document.querySelector("[data-nav-close]");
  var backdrop = document.querySelector("[data-nav-backdrop]");
  if (!sidebar || !toggleBtn) return;

  var mq = matchMedia("(max-width: 860px)");
  var isOpen = function () { return root.classList.contains("nav-open"); };

  var syncInert = function () {
    sidebar.inert = mq.matches && !isOpen();
  };

  var setOpen = function (open, returnFocus) {
    open = mq.matches && open;
    root.classList.toggle("nav-open", open);
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    toggleBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    syncInert();
    if (open && closeBtn) {
      closeBtn.focus();
    } else if (!open && returnFocus) {
      toggleBtn.focus();
    }
  };

  toggleBtn.addEventListener("click", function () {
    setOpen(!isOpen(), false);
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      setOpen(false, true);
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      setOpen(false, true);
    });
  }

  sidebar.addEventListener("click", function (e) {
    if (mq.matches && e.target.closest("a")) {
      setOpen(false, false);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen()) {
      setOpen(false, true);
    }
  });

  mq.addEventListener("change", function () {
    if (!mq.matches && isOpen()) {
      setOpen(false, false);
    } else {
      syncInert();
    }
  });

  syncInert();
})();

/* Right-side presentation TOC scroll-spy: mirrors the active indicator of the left nav. */
(function () {
  var list = document.querySelector("[data-toc-list]");
  if (!list) return;

  var items = Array.prototype.slice.call(list.querySelectorAll('a[href^="#"]'))
    .map(function (link) {
      var id = link.getAttribute("href").slice(1);
      var target = id ? document.getElementById(id) : null;
      return target ? { link: link, target: target } : null;
    })
    .filter(Boolean);

  if (!items.length) return;

  var setActive = function (activeLink) {
    items.forEach(function (item) {
      var isCurrent = item.link === activeLink;
      item.link.classList.toggle("is-active", isCurrent);
      if (isCurrent) {
        item.link.setAttribute("aria-current", "location");
      } else {
        item.link.removeAttribute("aria-current");
      }
    });
  };

  var lockedUntil = 0;
  var ticking = false;

  var update = function () {
    ticking = false;
    if (Date.now() < lockedUntil) return;
    if (window.scrollY < 40) {
      setActive(items[0].link);
      return;
    }
    var nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 12;
    if (nearBottom) {
      setActive(items[items.length - 1].link);
      return;
    }
    var offset = matchMedia("(max-width: 860px)").matches ? 110 : 120;
    var active = items[0].link;
    for (var i = 0; i < items.length; i++) {
      if (items[i].target.getBoundingClientRect().top <= offset) {
        active = items[i].link;
      }
    }
    setActive(active);
  };

  var schedule = function () {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  items.forEach(function (item) {
    item.link.addEventListener("click", function () {
      setActive(item.link);
      lockedUntil = Date.now() + 450;
    });
  });

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("hashchange", function () {
    var hash = location.hash;
    var match = items.find(function (item) { return item.link.getAttribute("href") === hash; });
    if (match) setActive(match.link);
  });

  update();
})();
