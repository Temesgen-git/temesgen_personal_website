document.addEventListener("DOMContentLoaded", () => {
  const nav = document.querySelector(".site-nav");
  const backToTop = document.getElementById("backToTop");
  const year = document.getElementById("year");
  const navLinks = document.querySelectorAll(".navbar-nav .nav-link");
  const sections = document.querySelectorAll("main section[id]");

  const revealOnce = selector => {
    const element = document.querySelector(selector);
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      element.classList.add("is-visible");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        element.classList.add("is-visible");
        observer.disconnect();
      }
    }, { threshold: 0.12 });
    observer.observe(element);
  };

  revealOnce(".projects-section");
  revealOnce(".about-section");

  const projectImages = document.querySelectorAll(".project-visual[role='img']");
  if ("IntersectionObserver" in window) {
    projectImages.forEach(image => image.classList.add("is-deferred"));
    const imageObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("is-deferred");
        imageObserver.unobserve(entry.target);
      });
    }, { rootMargin: "200px" });
    projectImages.forEach(image => imageObserver.observe(image));
  }

  if (year) year.textContent = new Date().getFullYear();

  let ticking = false;
  const updateScrollUI = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      nav?.classList.toggle("scrolled", y > 30);
      backToTop?.classList.toggle("visible", y > 500);
      ticking = false;
    });
  };
  updateScrollUI();
  window.addEventListener("scroll", updateScrollUI, { passive: true });

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Close the mobile menu after a navigation link is selected.
  const menu = document.getElementById("mainNav");
  const menuToggle = document.querySelector("[data-bs-target='#mainNav']");
  let bootstrapLoading;

  const loadBootstrap = () => bootstrapLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js";
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });

  const setMenuOpen = open => {
    menu?.classList.toggle("show", open);
    menuToggle?.setAttribute("aria-expanded", String(open));
  };

  menuToggle?.addEventListener("click", async event => {
    event.preventDefault();
    if (window.bootstrap) {
      bootstrap.Collapse.getOrCreateInstance(menu).toggle();
      return;
    }
    const shouldOpen = !menu?.classList.contains("show");
    setMenuOpen(shouldOpen);
    if (!shouldOpen) return;
    try {
      await loadBootstrap();
      bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false });
    } catch { /* The menu remains usable without the Bootstrap bundle. */ }
  });

  menu?.addEventListener("click", event => {
    if (!event.target.closest(".nav-link") || !menu.classList.contains("show")) return;
    if (window.bootstrap) bootstrap.Collapse.getOrCreateInstance(menu).hide();
    else setMenuOpen(false);
  });

  // Keep the active navigation item aligned with the visible section.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            const active = link.getAttribute("href") === `#${entry.target.id}`;
            link.classList.toggle("active", active);
          });
        }
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => observer.observe(section));
  }
});
