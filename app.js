(() => {
  "use strict";

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const progress = document.querySelector(".page-progress");
  const header = document.querySelector(".site-header");
  const motionButton = document.querySelector("button.motion-toggle");
  const revealItems = [...document.querySelectorAll(".reveal")];
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));
  const clock = document.querySelector("#hk-time");
  if (clock) {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Hong_Kong", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    });
    const updateClock = () => { clock.textContent = formatter.format(new Date()); };
    updateClock();
    window.setInterval(updateClock, 15000);
  }

  let motionRequested = !navigator.connection?.saveData;
  try {
    const preference = localStorage.getItem("portfolio-motion");
    if (preference !== null) motionRequested = preference !== "off";
  } catch {
    // The page still works when site storage is unavailable.
  }
  let motionEnabled = !reducedMotion.matches;
  let revealObserver;
  let updateArtwork = () => {};

  function syncMotion() {
    motionEnabled = motionRequested && !reducedMotion.matches;
    root.classList.toggle("motion-paused", !motionEnabled);
    root.dataset.motion = motionEnabled ? "on" : "off";
    if (motionButton) {
      motionButton.setAttribute("aria-pressed", String(motionEnabled));
      motionButton.textContent = motionEnabled ? "Motion on" : "Motion off";
      motionButton.disabled = reducedMotion.matches;
      motionButton.title = reducedMotion.matches
        ? "Animation is off to follow your device's reduced motion preference."
        : "Toggle decorative animation";
    }
    if (!motionEnabled) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      revealObserver?.disconnect();
    }
    updateArtwork();
  }
  syncMotion();
  root.classList.add("js");
  motionButton?.addEventListener("click", () => {
    motionRequested = !motionEnabled;
    try {
      localStorage.setItem("portfolio-motion", motionRequested ? "on" : "off");
    } catch {
      // Keep the setting for this visit.
    }
    syncMotion();
  });
  if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", syncMotion);
  else reducedMotion.addListener(syncMotion);

  if (motionEnabled && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else revealItems.forEach((item) => item.classList.add("is-visible"));

  const sections = navLinks.map((link) => {
    try {
      return { link, section: document.getElementById(decodeURIComponent(link.getAttribute("href").slice(1))) };
    } catch { return { link, section: null }; }
  }).filter((entry) => entry.section);
  let scrollFrame = null;
  function syncScroll() {
    scrollFrame = null;
    const scrollTop = window.scrollY || root.scrollTop;
    const available = root.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = `scaleX(${clamp(available > 0 ? scrollTop / available : 0, 0, 1)})`;
    header?.classList.toggle("is-scrolled", scrollTop > 24);
    const readingLine = Math.max(110, Math.min(window.innerHeight * 0.28, 250));
    let current = null;
    sections.forEach((entry) => {
      if (entry.section.getBoundingClientRect().top <= readingLine) current = entry;
    });
    if (available > 0 && scrollTop >= available - 4) current = sections.at(-1) || current;
    navLinks.forEach((link) => {
      const active = current?.link === link;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function requestScrollSync() {
    if (scrollFrame === null) scrollFrame = requestAnimationFrame(syncScroll);
  }
  if (header) window.addEventListener("scroll", requestScrollSync, { passive: true });
  window.addEventListener("resize", requestScrollSync, { passive: true });
  window.addEventListener("load", requestScrollSync, { once: true });
  syncScroll();

  const menuToggle = document.querySelector("button.menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  function setMenu(open, restoreFocus = false) {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    primaryNav.classList.toggle("is-open", open);
    if (restoreFocus) menuToggle.focus();
  }
  if (menuToggle && primaryNav) {
    setMenu(false);
    menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("focusin", event => {
      if (!primaryNav.contains(event.target) && event.target !== menuToggle) setMenu(false);
    });
    window.matchMedia("(max-width: 940px)").addEventListener("change", () => setMenu(false));
    primaryNav.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link || menuToggle.getAttribute("aria-expanded") !== "true") return;
      setMenu(false);
      const target = document.getElementById(link.hash.slice(1));
      if (target) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
    document.addEventListener("click", (event) => {
      if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") setMenu(false, true);
    });
  }

  const filterButtons = [...document.querySelectorAll(".project-filter button[data-filter]")];
  const projectCards = [...document.querySelectorAll("article.project-card[data-category]")];
  function filterProjects(filter, reveal = false) {
    let visibleCount = 0;
    projectCards.forEach((card) => {
      const visible = filter === "all" || (card.dataset.category || "").split(/[\s,]+/).includes(filter);
      card.hidden = !visible;
      if (visible) {
        visibleCount += 1;
        if (reveal) card.classList.add("is-visible");
      }
    });
    filterButtons.forEach((button) => {
      const selected = button.dataset.filter === filter;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-active", selected);
    });
    document.querySelectorAll("[data-project-count]").forEach((element) => {
      element.textContent = `${visibleCount} project${visibleCount === 1 ? "" : "s"}`;
    });
    requestScrollSync();
  }
  if (filterButtons.length) {
    function filterFromHash() {
      if (location.hash === "#reports") filterProjects("reports", true);
      else if (location.hash === "#projects" || projectCards.some(card => card.id && "#" + card.id === location.hash)) {
        filterProjects("all", true);
      }
    }
    filterButtons.forEach((button) => button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterProjects(filter, true);
      if (filter === "reports" || location.hash === "#reports" || projectCards.some(card => card.id && "#" + card.id === location.hash)) {
        history.replaceState(history.state, "", filter === "reports" ? "#reports" : "#projects");
      }
    }));
    filterFromHash();
    window.addEventListener("hashchange", filterFromHash);
  }
  document.querySelectorAll(".project-details").forEach(item => item.addEventListener("toggle", requestScrollSync));
  const experienceEntries = [...document.querySelectorAll("details.experience-entry")];
  if (experienceEntries.length && !experienceEntries.some((entry) => entry.open)) experienceEntries[0].open = true;
  experienceEntries.forEach((entry) => entry.addEventListener("toggle", requestScrollSync));

  document.querySelectorAll(".copy-email button, button.copy-email").forEach((button) => {
    let feedbackTimer;
    button.addEventListener("click", async () => {
      const email = button.dataset.email || button.closest(".copy-email")?.dataset.email;
      if (!email) return;
      const status = button.closest(".copy-email")?.querySelector(".copy-status") || document.querySelector(".copy-status");
      window.clearTimeout(feedbackTimer);
      if (status) status.textContent = "";
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(email);
        button.dataset.copyState = "copied";
        if (status) status.textContent = "Email copied to clipboard.";
        feedbackTimer = window.setTimeout(() => {
          delete button.dataset.copyState;
          if (status) status.textContent = "";
        }, 4500);
      } catch {
        button.dataset.copyState = "unavailable";
        if (status) status.textContent = `Copy this email address: ${email}`;
      }
    });
  });

  const film = document.getElementById("theme-film");
  if (!film) return;
  let inView = !("IntersectionObserver" in window);
  // Show the complete tagline while the page entrance finishes.
  let posterHold = true;
  const releasePoster = () => {
    posterHold = false;
    updateArtwork();
  };
  window.setTimeout(releasePoster, 1250);
  motionButton?.addEventListener("click", releasePoster, { once: true });
  updateArtwork = () => {
    if (posterHold || !motionEnabled || !inView || document.hidden) {
      film.pause();
      return;
    }
    if (!film.hasAttribute("src")) film.src = film.dataset.src;
    film.play().catch(() => { /* The poster stays visible if playback is unavailable. */ });
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateArtwork();
    }).observe(film);
  }
  document.addEventListener("visibilitychange", updateArtwork);
  updateArtwork();
})();
