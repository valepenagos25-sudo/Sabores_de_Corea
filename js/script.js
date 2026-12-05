/* Funcionalidades dinámicas de Sabores de Corea */
document.addEventListener("DOMContentLoaded", () => {
  const isEnglish = document.documentElement.lang.toLowerCase().startsWith("en");
  // Menú accesible: clic, teclado, ratón y pantallas táctiles.
  document.querySelectorAll(".dropdown").forEach(dropdown => {
    const toggle = dropdown.querySelector(".dropdown-toggle");
    const close = () => { dropdown.classList.remove("is-open"); toggle?.setAttribute("aria-expanded", "false"); };
    const open = () => { dropdown.classList.add("is-open"); toggle?.setAttribute("aria-expanded", "true"); };
    toggle?.addEventListener("click", () => dropdown.classList.contains("is-open") ? close() : open());
    dropdown.addEventListener("mouseenter", open);
    dropdown.addEventListener("mouseleave", close);
    dropdown.addEventListener("focusin", open);
    dropdown.addEventListener("focusout", e => { if (!dropdown.contains(e.relatedTarget)) close(); });
    document.addEventListener("click", e => { if (!dropdown.contains(e.target)) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") { close(); toggle?.focus(); } });
  });

  // Preferencia de tema guardada durante la sesión del navegador.
  const themeButton = document.querySelector(".theme-toggle");
  const applyTheme = dark => {
    document.body.classList.toggle("dark-theme", dark);
    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(dark));
      const span = themeButton.querySelector("span");
      if (span) span.textContent = isEnglish ? (dark ? "Light mode" : "Dark mode") : (dark ? "Modo claro" : "Modo oscuro");
      themeButton.firstChild.textContent = dark ? "☀ " : "◐ ";
    }
  };
  let savedTheme = null;
  try { savedTheme = sessionStorage.getItem("sabores-theme"); } catch (_) {}
  applyTheme(savedTheme === "dark");
  themeButton?.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark-theme");
    applyTheme(dark);
    try { sessionStorage.setItem("sabores-theme", dark ? "dark" : "light"); } catch (_) {}
  });

  // Mensaje personalizado según la hora local y el idioma de la página.
  const welcome = document.querySelector("#welcome-message");
  if (welcome) {
    const hour = new Date().getHours();
    const greeting = isEnglish ? (hour < 12 ? "Good morning" : hour < 19 ? "Good afternoon" : "Good evening") : (hour < 12 ? "¡Buenos días" : hour < 19 ? "¡Buenas tardes" : "¡Buenas noches");
    welcome.textContent = isEnglish ? `${greeting}! Welcome to Flavors of Korea. Explore Korean cuisine with us.` : `${greeting}! Te damos la bienvenida a Sabores de Corea. Explora con nosotros la gastronomía coreana.`;
  }

  // Buscador instantáneo de platos por nombre, descripción o ingredientes.
  const search = document.querySelector("#dish-search");
  if (search) {
    const cards = [...document.querySelectorAll(".dish-grid .card")];
    const noResults = document.querySelector(".no-results");
    const normalize = value => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    search.addEventListener("input", () => {
      const query = normalize(search.value);
      let visible = 0;
      cards.forEach(card => {
        const match = normalize(card.textContent).includes(query);
        card.hidden = !match;
        if (match) visible++;
      });
      if (noResults) noResults.hidden = visible !== 0;
    });
  }

  // Slider automático con navegación manual.
  const slider = document.querySelector(".slider");
  if (slider) {
    const slides = [...slider.querySelectorAll(".slide")];
    const previous = slider.querySelector(".slider-prev");
    const next = slider.querySelector(".slider-next");
    const status = slider.querySelector(".slider-status");
    let current = 0, timer;
    const show = index => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => { slide.hidden = i !== current; slide.setAttribute("aria-hidden", String(i !== current)); });
      if (status) status.textContent = isEnglish ? `Image ${current + 1} of ${slides.length}` : `Imagen ${current + 1} de ${slides.length}`;
    };
    const start = () => { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(() => show(current + 1), 5000); };
    previous?.addEventListener("click", () => { show(current - 1); start(); });
    next?.addEventListener("click", () => { show(current + 1); start(); });
    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", start);
    slider.addEventListener("focusin", () => clearInterval(timer));
    slider.addEventListener("focusout", start);
    show(0); start();
  }
});
