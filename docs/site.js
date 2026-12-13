/* Beam site: menu, gallery tabs, section bar highlight, collapsible setup sections, back to top. */
(function () {
  var nav = document.querySelector("nav");
  var btn = document.querySelector(".menu-btn");
  if (nav && btn) {
    var guides = nav.querySelector(".setup-guides");
    var productLinks = nav.querySelector(".navlinks");
    var setOpen = function (open) {
      nav.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    btn.addEventListener("click", function (event) {
      var opening = !nav.classList.contains("open");
      if (guides) guides.open = false;
      setOpen(opening);
      if (opening && event.detail === 0) productLinks.querySelector("a").focus();
    });
    if (guides) {
      guides.addEventListener("toggle", function () {
        if (guides.open) setOpen(false);
      });
    }
    var dismissOutside = function (event) {
      if (guides && guides.open && !guides.contains(event.target)) guides.open = false;
      if (nav.classList.contains("open") && !productLinks.contains(event.target) && !btn.contains(event.target)) setOpen(false);
    };
    document.addEventListener("click", dismissOutside);
    document.addEventListener("focusin", dismissOutside);
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setOpen(false);
        if (guides) guides.open = false;
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (guides && guides.open) {
        guides.open = false;
        guides.querySelector("summary").focus();
      } else if (nav.classList.contains("open")) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  document.querySelectorAll(".gallery").forEach(function (g) {
    var tabs = g.querySelectorAll(".gtab");
    var panels = g.querySelectorAll(".gpanel");
    var show = function (i) {
      tabs.forEach(function (t, j) {
        t.setAttribute("aria-selected", j === i ? "true" : "false");
        t.tabIndex = j === i ? 0 : -1;
      });
      panels.forEach(function (p, j) { p.hidden = j !== i; });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { show(i); });
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var n = (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        show(n);
        tabs[n].focus();
      });
    });
    show(0);
  });

  var sub = document.querySelector(".subnav");
  if (sub) {
    var bar = sub.querySelector(".wrap");
    var sections = [];
    bar.querySelectorAll('a[href^="#"]').forEach(function (link) {
      var target = document.getElementById(link.hash.slice(1));
      if (target) sections.push({ link: link, target: target });
    });

    var active = -1;
    var lastY = window.scrollY;
    var pending = false;
    var updateSection = function () {
      pending = false;
      if (!sections.length) return;
      // Use the section just below the sticky bar, even after a jump over several sections.
      var edge = sub.getBoundingClientRect().bottom;
      var atEnd = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      var index = 0;
      for (var i = 0; i < sections.length; i++) {
        var y = sections[i].target.getBoundingClientRect().top;
        if (y > edge + 24 && !atEnd) break;
        index = i;
        // On tall screens two final shortcuts may land at the same scroll position.
        if (atEnd && y >= edge && sections[i].link.hash === location.hash) break;
      }
      var returning = window.scrollY < lastY || window.scrollY <= 0;
      lastY = window.scrollY;
      if (index === active) {
        // Leave horizontal swipes alone until the reader scrolls back up.
        if (index === 0 && returning && bar.scrollLeft) bar.scrollLeft = 0;
        return;
      }

      active = index;
      var link = sections[index].link;
      sections.forEach(function (section) {
        section.link.classList.toggle("on", section.link === link);
        if (section.link === link) section.link.setAttribute("aria-current", "location");
        else section.link.removeAttribute("aria-current");
      });
      if (index === 0) {
        bar.scrollLeft = 0;
        return;
      }

      // Compare both rectangles in viewport coordinates. The bar may be centred.
      var bounds = bar.getBoundingClientRect();
      var rect = link.getBoundingClientRect();
      var shift = Math.min(0, rect.left - bounds.left - 16) + Math.max(0, rect.right - bounds.right + 16);
      bar.scrollBy({ left: shift, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    };
    var scheduleSection = function () {
      if (!pending) {
        pending = true;
        window.requestAnimationFrame(updateSection);
      }
    };
    window.addEventListener("scroll", scheduleSection, { passive: true });
    window.addEventListener("resize", function () { active = -1; scheduleSection(); });
    window.addEventListener("pageshow", scheduleSection);
    window.addEventListener("hashchange", scheduleSection);
    document.addEventListener("toggle", scheduleSection, true);
    scheduleSection();
  }

  // A link to a collapsed setup section (#mega, #receiver, ...) opens it.
  var openTarget = function () {
    var id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    if (!id) return;
    var el = document.getElementById(id);
    if (!el || el.matches("body, main")) return;
    var d = el.matches("details") ? el : el.querySelector("details.acc");
    if (d && !d.open) {
      d.open = true;
      el.scrollIntoView();
    }
  };
  // Reopening the same shortcut after closing its panel doesn't fire hashchange.
  if (document.querySelector(".guide-links")) {
    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#"]');
      if (link && link.hash === location.hash && !event.defaultPrevented &&
          !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) openTarget();
    });
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();

  var top = document.querySelector(".totop");
  if (top) {
    var onScroll = function () { top.classList.toggle("show", window.scrollY > 900); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
