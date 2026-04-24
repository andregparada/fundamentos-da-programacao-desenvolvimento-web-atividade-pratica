/* IIFE: escopo isolado — evita poluir o global e permite minificar sem colisão de nomes */
(function () {
  "use strict";

  const SECTION_IDS = ["about", "education", "portfolio", "contact"];
  const DEFAULT_HASH = "#about";

  const doc = document;
  const html = doc.documentElement;

  const menuToggle = doc.getElementById("menuToggle");
  const mainNav = doc.getElementById("mainNav");
  const navLinks = doc.querySelectorAll("[data-nav-link], .main-nav a[href^='#']");
  const themeToggle = doc.getElementById("themeToggle");
  const themeLabel = doc.querySelector("[data-theme-label]");

  const contactForm = doc.getElementById("contactForm");
  const modalBackdrop = doc.getElementById("modalBackdrop");
  const modalTitle = doc.getElementById("modalTitle");
  const modalMessage = doc.getElementById("modalMessage");
  const modalClose = doc.getElementById("modalClose");

  const nameInput = doc.getElementById("contactName");
  const emailInput = doc.getElementById("contactEmail");
  const messageInput = doc.getElementById("contactMessage");
  const errorName = doc.getElementById("errorName");
  const errorEmail = doc.getElementById("errorEmail");
  const errorMessage = doc.getElementById("errorMessage");

  const STORAGE_THEME = "portfolio-theme";

  function applyTheme(theme) {
    html.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch (e) {
      /* armazenamento pode falhar em modo privado */
    }
    if (themeLabel) {
      /* Rótulo indica o tema para o qual o clique vai alternar, não o tema atual */
      themeLabel.textContent = theme === "dark" ? "Tema claro" : "Tema escuro";
    }
  }

  function initTheme() {
    let stored = null;
    try {
      stored = localStorage.getItem(STORAGE_THEME);
    } catch (e) {
      stored = null;
    }
    if (stored === "light" || stored === "dark") {
      applyTheme(stored);
      return;
    }
    /* Preferência do sistema operacional, quando disponível */
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  function toggleTheme() {
    const current = html.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }

  function sectionFromHash() {
    const raw = (window.location.hash || DEFAULT_HASH).replace(/^#/, "").toLowerCase();
    /* Hash manual ou link quebrado: cai na primeira seção; syncHashWithView corrige a URL */
    if (SECTION_IDS.indexOf(raw) === -1) {
      return "about";
    }
    return raw;
  }

  function showSection(sectionId) {
    SECTION_IDS.forEach(function (id) {
      const el = doc.getElementById(id);
      if (!el) return;
      if (id === sectionId) {
        el.hidden = false;
        el.classList.add("is-active");
        /* foco programático melhora o uso com teclado após trocar de página */
        el.focus({ preventScroll: true });
      } else {
        el.hidden = true;
        el.classList.remove("is-active");
      }
    });

    navLinks.forEach(function (link) {
      const href = link.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;
      const target = href.slice(1).toLowerCase();
      if (target === sectionId) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      }
    });

    closeMobileMenu();
    /* Troca de painel não recarrega a página; o scroll antigo faria “pular” no meio do vazio */
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /**
   * Garante hash válido na URL (substitui hash inválido sem recarregar).
   */
  function syncHashWithView() {
    const id = sectionFromHash();
    const expected = "#" + id;
    if (window.location.hash !== expected && window.location.hash !== "") {
      /* replaceState não empilha entrada no histórico (diferente de atribuir location.hash) */
      if (history.replaceState) {
        history.replaceState(null, "", expected);
      } else {
        window.location.hash = expected;
      }
    } else if (!window.location.hash) {
      if (history.replaceState) {
        history.replaceState(null, "", expected);
      }
    }
    showSection(id);
  }

  function closeMobileMenu() {
    if (!mainNav || !menuToggle) return;
    mainNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  function toggleMobileMenu() {
    if (!mainNav || !menuToggle) return;
    const isOpen = mainNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  }

  function openModal(title, message) {
    if (!modalBackdrop) return;
    modalTitle.textContent = title;
    modalMessage.textContent = message;
    modalBackdrop.hidden = false;
    /* Foco no botão: próximo Tab fica preso no diálogo de forma previsível */
    modalClose.focus();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
  }

  function isValidEmail(value) {
    const trimmed = (value || "").trim();
    /* sem espaços; exige @ e pelo menos um ponto no domínio */
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(trimmed);
  }

  function clearErrors() {
    errorName.textContent = "";
    errorEmail.textContent = "";
    errorMessage.textContent = "";
  }

  function validateForm() {
    clearErrors();
    let ok = true;
    const name = (nameInput.value || "").trim();
    const email = (emailInput.value || "").trim();
    const message = (messageInput.value || "").trim();

    if (!name) {
      errorName.textContent = "Informe seu nome.";
      ok = false;
    }
    if (!email) {
      errorEmail.textContent = "Informe seu e-mail.";
      ok = false;
    } else if (!isValidEmail(email)) {
      errorEmail.textContent = "Use um e-mail válido (ex.: usuario@dominio.com).";
      ok = false;
    }
    if (!message) {
      errorMessage.textContent = "Escreva uma mensagem.";
      ok = false;
    }

    return ok;
  }

  function simulateSubmit() {
    contactForm.reset();
    clearErrors();
    openModal("Sucesso", "Mensagem enviada com sucesso!");
  }

  function init() {
    initTheme();

    if (themeToggle) {
      themeToggle.addEventListener("click", toggleTheme);
    }

    if (menuToggle && mainNav) {
      menuToggle.addEventListener("click", function () {
        toggleMobileMenu();
      });
    }

    /* Um único listener no documento substitui “clique fora” em qualquer canto da página */
    doc.addEventListener("click", function (ev) {
      if (!mainNav || !mainNav.classList.contains("is-open")) return;
      if (mainNav.contains(ev.target) || menuToggle.contains(ev.target)) return;
      closeMobileMenu();
    });

    window.addEventListener("hashchange", syncHashWithView);

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        /* Deixa o navegador atualizar o hash antes de fechar o drawer (mobile) */
        window.setTimeout(closeMobileMenu, 0);
      });
    });

    if (modalClose) {
      modalClose.addEventListener("click", closeModal);
    }
    if (modalBackdrop) {
      modalBackdrop.addEventListener("click", function (ev) {
        /* Só o clique no véu escuro fecha; cliques dentro do .modal não propagam como “fundo” */
        if (ev.target === modalBackdrop) {
          closeModal();
        }
      });
    }
    doc.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && modalBackdrop && !modalBackdrop.hidden) {
        closeModal();
      }
    });

    if (contactForm) {
      contactForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        if (validateForm()) {
          simulateSubmit();
        }
      });
    }

    syncHashWithView();
  }

  if (doc.readyState === "loading") {
    doc.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
