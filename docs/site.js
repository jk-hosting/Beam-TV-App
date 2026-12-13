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
  if (sub && "IntersectionObserver" in window) {
    var bar = sub.querySelector(".wrap");
    var links = Array.prototype.slice.call(sub.querySelectorAll('a[href^="#"]'));
    var byId = {};
    links.forEach(function (a) {
      var el = document.getElementById(a.getAttribute("href").slice(1));
      if (el) byId[el.id] = a;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var a = byId[e.target.id];
        links.forEach(function (l) { l.classList.toggle("on", l === a); });
        if (a.offsetLeft < bar.scrollLeft || a.offsetLeft + a.offsetWidth > bar.scrollLeft + bar.clientWidth) {
          bar.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) { io.observe(document.getElementById(id)); });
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
