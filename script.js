// Links and the inline video remain available with scripting turned off.
const header = document.querySelector(".site-header");
const menuButton = header.querySelector(".menu-toggle");
const nav = header.querySelector(".site-nav");

function setMenu(open) {
  header.classList.toggle("is-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
}

menuButton.hidden = false;
menuButton.addEventListener("click", () => setMenu(!header.classList.contains("is-open")));
document.addEventListener("click", event => {
  if (header.classList.contains("is-open") && !menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (header.classList.contains("is-open") && !header.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("is-open")) {
    setMenu(false);
    menuButton.focus();
  }
});
matchMedia("(max-width: 760px)").addEventListener("change", () => setMenu(false));

if (document.body.classList.contains("home")) {
  const links = Array.from(nav.querySelectorAll("a"));
  const sections = links.map(link => document.querySelector(link.hash));
  let current = -1;

  function updateHeader() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const threshold = header.offsetHeight + window.innerHeight * .2;
    let active = -1;
    sections.forEach((section, index) => {
      if (atBottom || section.getBoundingClientRect().top <= threshold) active = index;
    });
    if (active === current) return;
    links[current]?.removeAttribute("aria-current");
    links[active]?.setAttribute("aria-current", "location");
    current = active;
  }

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", updateHeader);
  window.addEventListener("pageshow", updateHeader);
}

// Play once on entry, then replay each study on hover or keyboard focus.
if ("IntersectionObserver" in window && document.body.classList.contains("home")) {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const drawings = document.querySelectorAll(".paper-art, .features .icon");
  const play = drawing => {
    if (!reducedMotion.matches) drawing.classList.add("is-playing");
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < .4) continue;
      play(entry.target);
      observer.unobserve(entry.target);
    }
  }, { threshold: .4 });

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      for (const drawing of drawings) drawing.classList.remove("is-playing");
    }
  });
  for (const drawing of drawings) {
    observer.observe(drawing);
    drawing.addEventListener("animationend", () => drawing.classList.remove("is-playing"));
    const paper = drawing.closest(".paper-item");
    if (!paper) continue;
    paper.addEventListener("pointerenter", () => play(drawing));
    paper.addEventListener("focusin", () => play(drawing));
  }
}

const dialog = document.querySelector(".film-dialog");
if (dialog?.showModal) {
  const video = document.querySelector(".film video");
  const playButton = document.querySelector(".film-play");
  const watchLink = document.querySelector(".watch-link");
  dialog.append(video);
  playButton.hidden = false;
  watchLink.setAttribute("aria-haspopup", "dialog");
  playButton.setAttribute("aria-haspopup", "dialog");

  function playFilm(event) {
    event.preventDefault();
    dialog.showModal();
    // If playback requires another gesture, native controls are already visible.
    video.play().catch(() => video.focus());
  }

  playButton.addEventListener("click", playFilm);
  watchLink.addEventListener("click", playFilm);
  dialog.querySelector(".film-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => video.pause());
}
