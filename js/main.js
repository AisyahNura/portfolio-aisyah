document.addEventListener("DOMContentLoaded", () => {
  const slides = [...document.querySelectorAll(".slide")];
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const dotsContainer = document.querySelector(".navigation-dots");
  const count = document.querySelector(".slide-count strong");
  const progress = document.querySelector(".progress-fill");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  let current = 0;
  let transitioning = false;

  slides.forEach((slide, index) => {
    const dot = document.createElement("button");
    dot.className = `dot${index === 0 ? " active" : ""}`;
    dot.type = "button";
    dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
    dot.addEventListener("click", () => goTo(index));
    dotsContainer.appendChild(dot);
  });
  const dots = [...dotsContainer.children];

  function goTo(index) {
    if (transitioning || index < 0 || index >= slides.length || index === current) return;
    transitioning = true;
    slides[current].classList.remove("active");
    slides[index].classList.add("active");
    navLinks[current].classList.remove("active");
    navLinks[index].classList.add("active");
    dots[current].classList.remove("active");
    dots[index].classList.add("active");
    count.textContent = String(index + 1).padStart(2, "0");
    progress.style.height = `${((index + 1) / slides.length) * 100}%`;
    current = index;
    history.replaceState(null, "", `#${slides[index].id}`);
    setTimeout(() => { transitioning = false; }, 830);
  }
  function next() { goTo(current + 1 < slides.length ? current + 1 : 0); }
  function previous() { goTo(current - 1 >= 0 ? current - 1 : slides.length - 1); }

  document.querySelector(".next").addEventListener("click", next);
  document.querySelector(".previous").addEventListener("click", previous);
  document.querySelector(".next-trigger").addEventListener("click", next);
  navLinks.forEach(link => link.addEventListener("click", event => {
    event.preventDefault();
    goTo(Number(link.dataset.section));
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" || event.key === " ") { event.preventDefault(); next(); }
    if (event.key === "ArrowLeft") { event.preventDefault(); previous(); }
  });
  let wheelLock = false;
  document.querySelector(".story").addEventListener("wheel", event => {
    if (Math.abs(event.deltaY) < 20 || wheelLock) return;
    const activeSlide = slides[current];
    const isScrollable = activeSlide.scrollHeight > activeSlide.clientHeight;
    const atTop = activeSlide.scrollTop <= 1;
    const atBottom = activeSlide.scrollTop + activeSlide.clientHeight >= activeSlide.scrollHeight - 1;
    const movingDown = event.deltaY > 0;
    const mayChangeSlide = !isScrollable || (movingDown ? atBottom : atTop);

    if (!mayChangeSlide) return;

    event.preventDefault();
    wheelLock = true;
    movingDown ? next() : previous();
    setTimeout(() => { wheelLock = false; }, 900);
  }, { passive: false });
  let touchStartY = 0;
  document.querySelector(".story").addEventListener("touchstart", event => {
    touchStartY = event.changedTouches[0].clientY;
  }, { passive: true });
  document.querySelector(".story").addEventListener("touchend", event => {
    const distance = touchStartY - event.changedTouches[0].clientY;
    if (Math.abs(distance) < 45 || wheelLock) return;
    const activeSlide = slides[current];
    const atTop = activeSlide.scrollTop <= 1;
    const atBottom = activeSlide.scrollTop + activeSlide.clientHeight >= activeSlide.scrollHeight - 1;
    const movingDown = distance > 0;
    if ((movingDown && !atBottom) || (!movingDown && !atTop)) return;
    wheelLock = true;
    movingDown ? next() : previous();
    setTimeout(() => { wheelLock = false; }, 900);
  }, { passive: true });

  function applyLanguage(language) {
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach(element => {
      const keys = element.dataset.i18n.split(".");
      let value = translations[language];
      keys.forEach(key => { value = value?.[key]; });
      if (value) element.innerHTML = value;
    });
    document.querySelectorAll(".language-option").forEach(option => option.classList.toggle("active", option.dataset.language === language));
    localStorage.setItem("portfolio-language", language);
  }
  document.querySelector(".language-switch").addEventListener("click", () => {
    applyLanguage(localStorage.getItem("portfolio-language") === "en" ? "id" : "en");
  });
  document.querySelectorAll("[data-placeholder-link]").forEach(link => link.addEventListener("click", event => event.preventDefault()));
  const initialId = window.location.hash.slice(1);
  const initialIndex = slides.findIndex(slide => slide.id === initialId);
  if (initialIndex > 0) {
    current = 0;
    goTo(initialIndex);
  }
  applyLanguage(localStorage.getItem("portfolio-language") || "id");
});
