/* ==========================================================================
   STE N'DJAMAWE SARL
   Navigation, reveal, lightbox and contact form behaviour
   ========================================================================== */

(function () {
  "use strict";

  const WHATSAPP_MESSAGE = "Bonjour STE N'DJAMAWE SARL, je suis intéressé(e) par vos produits forestiers et vos services de transformation du bois. Veuillez me fournir plus d'informations.";
  const WHATSAPP_NUMBER = "22996070918";
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Sticky header state ---------------------------------------------------- */

  const header = document.getElementById("siteHeader");
  const backToTop = document.getElementById("backToTop");

  function updateScrollUI() {
    const scrolled = window.scrollY > 24;
    if (header) header.classList.toggle("is-scrolled", scrolled);
    if (backToTop) backToTop.classList.toggle("is-visible", window.scrollY > 520);
  }

  updateScrollUI();
  window.addEventListener("scroll", updateScrollUI, { passive: true });

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }

  /* Navigation ------------------------------------------------------------- */

  const navLinks = Array.from(document.querySelectorAll(".nav-links .nav-link"));
  const navSections = navLinks
    .map(function (link) {
      const target = document.querySelector(link.getAttribute("href"));
      return target ? { link: link, section: target } : null;
    })
    .filter(Boolean);

  function setActiveLink(id) {
    navLinks.forEach(function (link) {
      const active = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", active);
      if (active) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && navSections.length) {
    const navObserver = new IntersectionObserver(
      function (entries) {
        const visible = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });

        if (visible.length) setActiveLink(visible[0].target.id);
      },
      { rootMargin: "-38% 0px -52% 0px", threshold: [0, 0.15, 0.5, 1] }
    );

    navSections.forEach(function (item) { navObserver.observe(item.section); });
  }

  const navCollapse = document.getElementById("mainNav");
  if (navCollapse) {
    const collapse = bootstrap.Collapse.getOrCreateInstance(navCollapse, { toggle: false });
    navCollapse.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (navCollapse.classList.contains("show")) collapse.hide();
      });
    });
  }

  /* Scroll reveal ---------------------------------------------------------- */

  const revealItems = Array.from(document.querySelectorAll(".reveal"));

  revealItems.forEach(function (item) {
    const siblings = item.parentElement
      ? Array.from(item.parentElement.children).filter(function (child) {
          return child.classList.contains("reveal");
        })
      : [item];
    const index = siblings.indexOf(item);
    item.style.setProperty("--reveal-delay", Math.min(Math.max(index, 0) * 0.075, 0.3) + "s");
  });

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  }

  /* Gallery lightbox ------------------------------------------------------- */

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const galleryCards = Array.from(document.querySelectorAll("[data-lightbox]"));
  let currentImage = 0;
  let lastFocusedElement = null;

  function openLightbox(index) {
    if (!lightbox || !lightboxImage || !galleryCards.length) return;
    currentImage = (index + galleryCards.length) % galleryCards.length;
    const card = galleryCards[currentImage];
    const sourceImage = card.querySelector("img");
    const source = card.getAttribute("data-src");
    const caption = card.getAttribute("data-caption") || "";

    lightboxImage.src = source;
    lightboxImage.alt = sourceImage ? sourceImage.alt : "";
    if (lightboxCaption) lightboxCaption.textContent = caption;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lastFocusedElement = document.activeElement;

    const closeButton = lightbox.querySelector(".lightbox-close");
    if (closeButton) closeButton.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lightboxImage) {
      lightboxImage.src = "";
      lightboxImage.alt = "";
    }
    if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
  }

  function stepLightbox(direction) {
    openLightbox(currentImage + direction);
  }

  galleryCards.forEach(function (card, index) {
    card.addEventListener("click", function () { openLightbox(index); });
  });

  if (lightbox) {
    lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (control) {
      control.addEventListener("click", closeLightbox);
    });

    const prevButton = lightbox.querySelector("[data-lightbox-prev]");
    const nextButton = lightbox.querySelector("[data-lightbox-next]");
    if (prevButton) prevButton.addEventListener("click", function () { stepLightbox(-1); });
    if (nextButton) nextButton.addEventListener("click", function () { stepLightbox(1); });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;

      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        stepLightbox(1);
      } else if (event.key === "Tab") {
        const focusable = Array.from(
          lightbox.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")
        ).filter(function (element) { return !element.disabled && element.offsetParent !== null; });

        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* Contact form ----------------------------------------------------------- */

  const form = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  function setStatus(message, isError) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.classList.toggle("is-error", Boolean(isError));
  }

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      event.stopPropagation();

      form.classList.add("was-validated");

      if (!form.checkValidity()) {
        setStatus("Veuillez compléter les champs mis en évidence.", true);
        const firstInvalid = form.querySelector(":invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const formData = new FormData(form);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const phone = String(formData.get("phone") || "").trim();
      const message = String(formData.get("message") || "").trim();

      const fullMessage = [
        WHATSAPP_MESSAGE,
        "",
        "Nom : " + name,
        "E-mail : " + email,
        "Téléphone : " + phone,
        "Message : " + message
      ].join("\n");

      const whatsappURL = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(fullMessage);
      const opened = window.open(whatsappURL, "_blank", "noopener,noreferrer");

      if (opened) {
        opened.opener = null;
        setStatus("WhatsApp s'ouvre avec votre demande. Envoyez le message pour continuer.", false);
      } else {
        setStatus("Votre navigateur a bloqué la fenêtre WhatsApp. Veuillez utiliser le bouton WhatsApp ci-dessus.", true);
      }
    });

    form.querySelectorAll(".form-control").forEach(function (field) {
      field.addEventListener("input", function () {
        if (form.classList.contains("was-validated") && field.checkValidity()) {
          field.classList.remove("is-invalid");
        }
        if (formStatus && formStatus.classList.contains("is-error")) {
          setStatus("", false);
        }
      });
    });
  }
})();
