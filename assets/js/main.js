/**
 * Personal Digital CV — Main Interactive Script
 * Pure modern Vanilla JS (no external dependencies or backend required)
 */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     Project Details Data (Sinkron dengan Section 06: Projects)
     ------------------------------------------------------------------------ */
  const PROJECTS_DATA = {};

  /* ------------------------------------------------------------------------
     1. Preloader Handler
     ------------------------------------------------------------------------ */
  function initPreloader(onFinish) {
    const preloader = document.getElementById("preloader");
    if (!preloader) {
      if (typeof onFinish === "function") onFinish();
      return;
    }

    let dismissed = false;
    const startTime = performance.now();
    const minDisplayMs = 450;

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;

      const elapsed = performance.now() - startTime;
      const delay = Math.max(0, minDisplayMs - elapsed);

      window.setTimeout(() => {
        preloader.classList.add("is-hidden");
        if (typeof onFinish === "function") onFinish();
      }, delay);
    };

    if (document.readyState === "complete") {
      dismiss();
    } else {
      window.addEventListener("load", dismiss, { once: true });
      window.setTimeout(dismiss, 2200);
    }
  }

  /* ------------------------------------------------------------------------
     2. Light / Dark Mode Toggle (Default Wajib Light Mode Putih)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const htmlEl = document.documentElement;
    const toggleBtn = document.getElementById("theme-toggle");
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const STORAGE_KEY = "portfolio-theme";

    const applyTheme = (theme) => {
      const isDark = theme === "dark";
      htmlEl.setAttribute("data-theme", isDark ? "dark" : "light");

      if (toggleBtn) {
        toggleBtn.setAttribute("aria-pressed", String(isDark));
        toggleBtn.setAttribute(
          "aria-label",
          isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap",
        );
      }

      if (themeMeta) {
        themeMeta.setAttribute("content", isDark ? "#0B0D11" : "#FFFFFF");
      }
    };

    // Default wajib Light Mode jika belum ada preferensi tersimpan
    let savedTheme = "light";
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "dark" || stored === "light") {
        savedTheme = stored;
      }
    } catch {
      savedTheme = "light";
    }
    applyTheme(savedTheme);

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const nextTheme =
          htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        try {
          localStorage.setItem(STORAGE_KEY, nextTheme);
        } catch {
          // Abaikan jika storage tidak tersedia
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Floating Pill Dropdown Navigation, Custom Smooth Scroll & Active Tracking
     ------------------------------------------------------------------------ */
  function createSmoothScroller(defaultOffset = 104, defaultDuration = 980) {
    let rafId = null;
    const passiveListenerOptions = { passive: true };

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const cancel = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      window.removeEventListener("wheel", cancel, passiveListenerOptions);
      window.removeEventListener("touchstart", cancel, passiveListenerOptions);
      window.removeEventListener("touchmove", cancel, passiveListenerOptions);
      window.removeEventListener("keydown", onUserKeyScroll);
    };

    const onUserKeyScroll = (event) => {
      const scrollKeys = [
        "ArrowUp",
        "ArrowDown",
        "PageUp",
        "PageDown",
        "Home",
        "End",
        " ",
      ];
      if (scrollKeys.includes(event.key)) {
        cancel();
      }
    };

    const scrollToTarget = (targetEl, duration = defaultDuration) => {
      if (!targetEl) return;

      cancel();

      const startY = window.scrollY || window.pageYOffset;
      const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const rawTargetY =
        targetEl.getBoundingClientRect().top + startY - defaultOffset;
      const targetY = Math.min(Math.max(0, rawTargetY), maxScrollY);
      const distance = targetY - startY;

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (prefersReducedMotion || Math.abs(distance) < 1 || duration <= 0) {
        window.scrollTo(0, targetY);
        return;
      }

      window.addEventListener("wheel", cancel, passiveListenerOptions);
      window.addEventListener("touchstart", cancel, passiveListenerOptions);
      window.addEventListener("touchmove", cancel, passiveListenerOptions);
      window.addEventListener("keydown", onUserKeyScroll);

      const startTime = performance.now();

      const step = () => {
        const elapsed = performance.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = easeInOutCubic(progress);

        window.scrollTo(0, startY + distance * easedProgress);

        if (progress < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          window.scrollTo(0, targetY);
          cancel();
        }
      };

      rafId = requestAnimationFrame(step);
    };

    return { scrollToTarget, cancel };
  }

  function initNavigation() {
    const menuBtn = document.getElementById("menu-toggle");
    const dropdown = document.getElementById("nav-dropdown");
    const navPill = document.querySelector(".navbar-pill");
    const navLinks = Array.from(document.querySelectorAll(".dropdown-link"));
    const anchorLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
    const { scrollToTarget } = createSmoothScroller(104, 980);

    if (!menuBtn || !dropdown) return;

    let closeTimer = null;

    const closeMenu = () => {
      if (dropdown.hidden) return;
      dropdown.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "Buka menu navigasi");
      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        if (!dropdown.classList.contains("is-open")) {
          dropdown.hidden = true;
        }
      }, 350);
    };

    const openMenu = () => {
      window.clearTimeout(closeTimer);
      dropdown.hidden = false;
      menuBtn.setAttribute("aria-expanded", "true");
      menuBtn.setAttribute("aria-label", "Tutup menu navigasi");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          dropdown.classList.add("is-open");
        });
      });
    };

    menuBtn.addEventListener("click", () => {
      const isExpanded = menuBtn.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    anchorLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;

        const targetId = href.slice(1);
        const targetEl = document.getElementById(targetId);
        if (!targetEl) return;

        event.preventDefault();
        if (link.classList.contains("dropdown-link")) {
          closeMenu();
        }
        scrollToTarget(targetEl);

        if (
          targetId !== "main-content" &&
          window.history &&
          typeof window.history.pushState === "function"
        ) {
          window.history.pushState(null, "", href);
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (navPill && !navPill.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    // Sorot bagian aktif & perbarui status navbar saat halaman di-scroll (rAF throttled)
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    let ticking = false;

    const updateScrollState = () => {
      ticking = false;

      // Batch semua pembacaan DOM terlebih dahulu untuk mencegah layout thrashing
      const scrollY = window.scrollY || window.pageYOffset;
      const triggerY = scrollY + 140;
      let activeId = sections.length > 0 ? sections[0].getAttribute("id") : null;

      for (let i = 0; i < sections.length; i += 1) {
        if (sections[i].offsetTop <= triggerY) {
          activeId = sections[i].getAttribute("id");
        } else {
          break;
        }
      }

      // Lakukan penulisan DOM setelah semua pembacaan selesai
      if (navPill) {
        navPill.classList.toggle("is-scrolled", scrollY > 24);
      }

      if (activeId) {
        navLinks.forEach((link) => {
          const isMatch = link.getAttribute("href") === `#${activeId}`;
          link.classList.toggle("is-active", isMatch);
        });
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollState);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateScrollState();
  }

  /* ------------------------------------------------------------------------
     4. Profile Image Graceful Fallback
     ------------------------------------------------------------------------ */
  function initProfileFallback() {
    const img = document.getElementById("profile-photo");
    const fallback = document.getElementById("profile-fallback");
    if (!img || !fallback) return;

    const showFallback = () => {
      img.hidden = true;
      fallback.hidden = false;
    };

    const showImage = () => {
      img.hidden = false;
      fallback.hidden = true;
    };

    img.addEventListener("error", showFallback);
    img.addEventListener("load", () => {
      if (img.naturalWidth > 0) {
        showImage();
      } else {
        showFallback();
      }
    });

    if (img.complete) {
      if (img.naturalWidth === 0) {
        showFallback();
      } else {
        showImage();
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. Blur-to-Sharp Scroll Reveal
     ------------------------------------------------------------------------ */
  function initBlurToSharpReveal() {
    const elements = Array.from(document.querySelectorAll(".reveal-blur"));
    if (elements.length === 0) return;

    const revealAll = () => {
      elements.forEach((el) => el.classList.add("is-visible"));
    };

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -36px 0px",
      },
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     Certificates Details Data (Sinkron dengan Section 07: Certificates)
     ------------------------------------------------------------------------ */
  const CERTIFICATES_DATA = {
    "01": {
      number: "01",
      imagePath: "assets/images/cert-1.jpg",
      category: "SERTIFIKAT PELATIHAN",
      year: "Dec 2024",
      title: "Linux Unhatched",
      role: "Cisco",
      description:
        "A quick introduction to the popular operating system, Linux.",
      highlights: [
        "Pengenalan sistem operasi Linux",
        "Mengetahui Shortcut beserta fungsinya",
        "Peran Linux dalam networking",
      ],
      tags: ["Dec 2024", "NETWORKING", "Linux"],
      links: [
        {
          label: "VERIFIKASI SERTIFIKAT",
          url: "https://drive.google.com/file/d/1v2NQITRXxkQNm5X_u3P63CP72Zlc9EgL/view?usp=drive_link",
        },
      ],
    },
    "02": {
      number: "02",
      imagePath: "assets/images/cert-2.jpg",
      category: "SERTIFIKAT KOMPETENSI",
      year: "June 2025",
      title: "CCNA: Switching, Routing, and Wireless Essentials",
      role: "Cisco",
      description:
        "The second in a three-course series to build your networking skills and get ready for CCNA certification and associate-level jobs.",
      highlights: ["Routing pada server", "Networking"],
      tags: ["June 2025", "ROUTING"],
      links: [
        {
          label: "VERIFIKASI SERTIFIKAT",
          url: "https://drive.google.com/file/d/1Cj1EpjApCbfrHXFcbd4rxb18SqWp2gzl/view?usp=drive_link",
        },
      ],
    },
    "03": {
      number: "03",
      imagePath: "assets/images/cert-3.jpg",
      category: "SERTIFIKAT PELATIHAN",
      year: "Feb 2026",
      title: "CCNA: Enterprise Networking, Security, and Automation",
      role: "Cisco",
      description:
        "The third in a three-course series to build your networking skills and get ready for CCNA certification and associate-level jobs.",
      highlights: [
        "Routing pada alat-alat network",
        "Mempelajari bagaimana membuat topologi jaringan",
      ],
      tags: ["Feb 2026", "TOPOLOGI", "ROUTING"],
      links: [
        {
          label: "VERIFIKASI SERTIFIKAT",
          url: "https://drive.google.com/file/d/1pj0SEX7oeA6krfjz5poYe1z7R4ekmjhq/view?usp=drive_link",
        },
      ],
    },
    "04": {
      number: "04",
      imagePath: "assets/images/cert-4.jpg",
      category: "SERTIFIKAT PELATIHAN",
      year: "2026",
      title: "CCNA : Introduction to Networks",
      role: "Cisco",
      description:
        "The First in a three-course series to build your networking skills and get ready for CCNA certification and associate-level jobs.",
      highlights: [
        "Perkenalan dalam membuat suatu network",
        "Mempelajari dasar Routing",
      ],
      tags: ["April 2026", "ROUTING"],
      links: [
        {
          label: "VERIFIKASI SERTIFIKAT",
          url: "https://drive.google.com/file/d/1Y0UxNcXJskJ0Q4z_PbHOoYzGO8XksWLj/view?usp=sharing",
        },
      ],
    },
  };

  /* ------------------------------------------------------------------------
     4a. Certificate Marquee Card Cloning
     ------------------------------------------------------------------------ */
  function initCertificateMarquee() {
    const certGrid = document.querySelector(".cert-grid");
    if (!certGrid) return;

    const originalCards = Array.from(certGrid.querySelectorAll(".cert-card"));
    if (originalCards.length === 0) return;

    const fragment = document.createDocumentFragment();
    originalCards.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.classList.add("is-visible");
      fragment.appendChild(clone);
    });
    certGrid.appendChild(fragment);
  }

  /* ------------------------------------------------------------------------
     4b. Certificate Images Graceful Fallback
     ------------------------------------------------------------------------ */
  function initCertificateFallbacks() {
    const certPhotos = Array.from(document.querySelectorAll(".cert-photo"));
    certPhotos.forEach((img) => {
      const container = img.closest(".cert-preview");
      const fallback = container
        ? container.querySelector(".cert-fallback")
        : null;
      if (!fallback) return;

      const showFallback = () => {
        img.hidden = true;
        fallback.hidden = false;
      };

      const showImage = () => {
        img.hidden = false;
        fallback.hidden = true;
      };

      img.addEventListener("error", showFallback);
      img.addEventListener("load", () => {
        if (img.naturalWidth > 0) showImage();
        else showFallback();
      });

      if (img.complete) {
        if (img.naturalWidth === 0) showFallback();
        else showImage();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Shared Details Popup / Modal (Certificates w/ Full Photo & Projects)
     ------------------------------------------------------------------------ */
  function initProjectModal() {
    const modal = document.getElementById("project-modal");
    const closeBtn = document.getElementById("modal-close");
    const certGrid = document.querySelector(".cert-grid");
    const projectCards = Array.from(
      document.querySelectorAll(".project-card[data-project-id]"),
    );

    if (!modal || !closeBtn) return;

    const modalPreview = document.getElementById("modal-preview");
    const modalImg = document.getElementById("modal-image");
    const modalFallback = document.getElementById("modal-fallback");
    const modalFallbackHint = document.getElementById("modal-fallback-hint");
    const modalNum = document.getElementById("modal-number");
    const modalCategory = document.getElementById("modal-category");
    const modalYear = document.getElementById("modal-year");
    const modalTitle = document.getElementById("modal-title");
    const modalRole = document.getElementById("modal-role");
    const modalDesc = document.getElementById("modal-description");
    const modalHighlightsHeading = document.getElementById(
      "modal-highlights-heading",
    );
    const modalHighlights = document.getElementById("modal-highlights");
    const modalTags = document.getElementById("modal-tags");
    const modalLinks = document.getElementById("modal-links");

    let lastTrigger = null;

    if (modalImg && modalFallback) {
      modalImg.addEventListener("error", () => {
        modalImg.hidden = true;
        modalFallback.hidden = false;
      });
      modalImg.addEventListener("load", () => {
        if (modalImg.naturalWidth > 0) {
          modalImg.hidden = false;
          modalFallback.hidden = true;
        }
      });
    }

    const closeModal = () => {
      if (modal.hidden) return;
      modal.classList.remove("is-open");
      document.body.classList.remove("modal-open");
      window.setTimeout(() => {
        if (!modal.classList.contains("is-open")) {
          modal.hidden = true;
          if (lastTrigger && typeof lastTrigger.focus === "function") {
            lastTrigger.focus();
          }
        }
      }, 240);
    };

    const populateCommon = (data, headingLabel) => {
      if (modalCategory) modalCategory.textContent = data.category;
      if (modalYear) modalYear.textContent = data.year;
      if (modalTitle) modalTitle.textContent = data.title;
      if (modalRole) modalRole.textContent = data.role;
      if (modalDesc) modalDesc.textContent = data.description;
      if (modalHighlightsHeading)
        modalHighlightsHeading.textContent = headingLabel;

      if (modalHighlights) {
        modalHighlights.innerHTML = "";
        data.highlights.forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          modalHighlights.appendChild(li);
        });
      }

      if (modalTags) {
        modalTags.innerHTML = "";
        data.tags.forEach((tag) => {
          const span = document.createElement("span");
          span.className = "pill-tag hover-lift";
          span.textContent = tag;
          modalTags.appendChild(span);
        });
      }

      if (modalLinks) {
        modalLinks.innerHTML = "";
        (data.links || []).forEach((linkItem, index) => {
          const a = document.createElement("a");
          a.href = linkItem.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.className =
            index === 0
              ? "btn btn-primary hover-lift"
              : "btn btn-secondary hover-lift";
          a.textContent = linkItem.label;
          modalLinks.appendChild(a);
        });
      }
    };

    const openModalWithEffect = (triggerEl) => {
      lastTrigger = triggerEl;
      modal.hidden = false;
      document.body.classList.add("modal-open");
      requestAnimationFrame(() => {
        modal.classList.add("is-open");
        closeBtn.focus();
      });
    };

    const openCertificateModal = (certId, triggerBtn) => {
      const data = CERTIFICATES_DATA[certId];
      if (!data) return;

      if (modalPreview) modalPreview.hidden = false;
      if (modalNum) modalNum.textContent = data.number;
      if (modalFallbackHint) {
        modalFallbackHint.textContent = `Simpan foto sertifikat di ${data.imagePath}`;
      }
      if (modalImg && modalFallback) {
        modalFallback.hidden = true;
        modalImg.hidden = false;
        modalImg.src = data.imagePath;
        modalImg.alt = `Foto sertifikat ukuran penuh: ${data.title}`;
        if (modalImg.complete && modalImg.naturalWidth === 0) {
          modalImg.hidden = true;
          modalFallback.hidden = false;
        }
      }

      populateCommon(data, "POIN UTAMA & KOMPETENSI");
      openModalWithEffect(triggerBtn);
    };

    const openProjectModal = (projectId, triggerCard) => {
      const data = PROJECTS_DATA[projectId];
      if (!data) return;

      // Tanpa elemen gambar untuk modal detail proyek
      if (modalPreview) modalPreview.hidden = true;
      if (modalImg) {
        modalImg.removeAttribute("src");
        modalImg.alt = "";
      }

      populateCommon(data, "POIN UTAMA & FITUR");
      openModalWithEffect(triggerCard);
    };

    if (certGrid) {
      certGrid.addEventListener("click", (event) => {
        const btn = event.target.closest(".btn-details[data-cert-id]");
        if (!btn || !certGrid.contains(btn)) return;
        const certId = btn.getAttribute("data-cert-id");
        openCertificateModal(certId, btn);
      });
    }

    projectCards.forEach((card) => {
      card.addEventListener("click", () => {
        const projectId = card.getAttribute("data-project-id");
        openProjectModal(projectId, card);
      });
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          const projectId = card.getAttribute("data-project-id");
          openProjectModal(projectId, card);
        }
      });
    });

    closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Email Compose Panel & Direct AJAX Submission
     ------------------------------------------------------------------------ */
  function initEmailCompose() {
    const openBtn = document.getElementById("open-compose-btn");
    const closeBtn = document.getElementById("close-compose-btn");
    const panel = document.getElementById("email-compose-panel");
    const form = document.getElementById("email-compose-form");
    const nameInput = document.getElementById("compose-name");
    const fromInput = document.getElementById("compose-from");
    const subjectInput = document.getElementById("compose-subject");
    const messageInput = document.getElementById("compose-message");
    const sendBtn = document.getElementById("send-email-btn");
    const sendBtnText = document.getElementById("send-email-text");
    const statusEl = document.getElementById("compose-status");

    if (!openBtn || !closeBtn || !panel || !form) return;

    const { scrollToTarget } = createSmoothScroller(104, 650);
    let hideTimer = null;

    const setStatus = (type, message, withRetry = false) => {
      if (!statusEl) return;
      statusEl.className = "compose-status";
      statusEl.textContent = "";

      if (!type || !message) return;

      statusEl.classList.add(type === "success" ? "is-success" : "is-error");

      if (type === "success") {
        statusEl.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>';
      }

      const textSpan = document.createElement("span");
      textSpan.textContent = message;
      statusEl.appendChild(textSpan);

      if (withRetry) {
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "compose-retry-btn";
        retryBtn.textContent = "Coba lagi";
        retryBtn.addEventListener("click", () => {
          if (typeof form.requestSubmit === "function") {
            form.requestSubmit();
          } else {
            sendBtn?.click();
          }
        });
        statusEl.appendChild(retryBtn);
      }
    };

    const openComposePanel = () => {
      window.clearTimeout(hideTimer);

      if (panel.hidden) {
        panel.hidden = false;
        // Force reflow so the CSS transition plays from closed to open state
        void panel.offsetWidth;
      }

      panel.classList.add("is-open");
      openBtn.setAttribute("aria-expanded", "true");
      scrollToTarget(panel);

      if (nameInput) {
        nameInput.focus({ preventScroll: true });
      }
    };

    const closeComposePanel = () => {
      panel.classList.remove("is-open");
      openBtn.setAttribute("aria-expanded", "false");

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      window.clearTimeout(hideTimer);
      if (prefersReducedMotion) {
        panel.hidden = true;
        return;
      }

      hideTimer = window.setTimeout(() => {
        if (!panel.classList.contains("is-open")) {
          panel.hidden = true;
        }
      }, 300);
    };

    openBtn.addEventListener("click", openComposePanel);
    closeBtn.addEventListener("click", closeComposePanel);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!sendBtn || !sendBtnText) return;

      setStatus(null, "");
      sendBtn.disabled = true;
      sendBtnText.textContent = "Mengirim pesan...";

      const payload = {
        name: nameInput ? nameInput.value.trim() : "",
        email: fromInput ? fromInput.value.trim() : "",
        _subject: subjectInput ? subjectInput.value.trim() : "",
        message: messageInput ? messageInput.value.trim() : "",
        _captcha: "false",
        _template: "table",
      };

      try {
        const response = await fetch(
          "https://formsubmit.co/ajax/daffafaizsavero10@gmail.com",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          },
        );

        const result = await response.json().catch(() => ({}));

        if (
          !response.ok ||
          result.success === "false" ||
          result.success === false
        ) {
          throw new Error(
            result && result.message
              ? result.message
              : "Gagal mengirim pesan. Silakan coba lagi.",
          );
        }

        setStatus(
          "success",
          "Pesan telah terkirim! Terima kasih telah menghubungi.",
        );

        if (nameInput) nameInput.value = "";
        if (fromInput) fromInput.value = "";
        if (subjectInput) subjectInput.value = "";
        if (messageInput) messageInput.value = "";
      } catch (error) {
        const errorMessage =
          error instanceof Error &&
          error.message &&
          error.message !== "Failed to fetch"
            ? error.message
            : "Gagal mengirim pesan. Periksa koneksi internet Anda dan silakan coba lagi.";
        setStatus("error", errorMessage, true);
      } finally {
        sendBtn.disabled = false;
        sendBtnText.textContent = "Kirim Pesan";
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Hero Role Staggered Letter Animation
     ------------------------------------------------------------------------ */
  function initHeroRoleAnimation() {
    const roleEl = document.querySelector(".hero-role");
    if (!roleEl) return;

    const originalText = roleEl.textContent.trim();
    if (!originalText) return;

    roleEl.setAttribute("aria-label", originalText);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const chars = Array.from(originalText).map((char) => {
      const span = document.createElement("span");
      span.className = "role-char";
      span.setAttribute("aria-hidden", "true");
      span.textContent = char === " " ? "\u00A0" : char;
      return span;
    });

    roleEl.textContent = "";
    const fragment = document.createDocumentFragment();
    chars.forEach((span) => fragment.appendChild(span));
    roleEl.appendChild(fragment);

    const IN_STAGGER = 35;
    const IN_DURATION = 350;
    const HOLD_DURATION = 4000;
    const OUT_STAGGER = 25;
    const OUT_DURATION = 280;
    const LOOP_PAUSE = 500;

    const lastIndex = chars.length - 1;
    const totalInTime = lastIndex * IN_STAGGER + IN_DURATION;
    const totalOutTime = lastIndex * OUT_STAGGER + OUT_DURATION;

    let holdTimer = null;
    let resetTimer = null;
    let loopTimer = null;
    let rafId = null;

    const clearAllTimers = () => {
      clearTimeout(holdTimer);
      clearTimeout(resetTimer);
      clearTimeout(loopTimer);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const runCycle = () => {
      if (motionQuery.matches) return;

      chars.forEach((span, index) => {
        span.classList.remove("is-exiting");
        span.style.transitionDelay = `${index * IN_STAGGER}ms`;
        span.classList.add("is-entering");
      });

      holdTimer = setTimeout(() => {
        chars.forEach((span, index) => {
          span.classList.remove("is-entering");
          span.style.transitionDelay = `${index * OUT_STAGGER}ms`;
          span.classList.add("is-exiting");
        });

        resetTimer = setTimeout(() => {
          chars.forEach((span) => {
            span.classList.remove("is-exiting");
            span.style.transitionDelay = "";
          });
          void roleEl.offsetWidth;

          loopTimer = setTimeout(() => {
            rafId = requestAnimationFrame(runCycle);
          }, LOOP_PAUSE);
        }, totalOutTime);
      }, totalInTime + HOLD_DURATION);
    };

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", (event) => {
        if (event.matches) {
          clearAllTimers();
        } else {
          clearAllTimers();
          rafId = requestAnimationFrame(runCycle);
        }
      });
    }

    rafId = requestAnimationFrame(runCycle);
  }

  /* ------------------------------------------------------------------------
     9. Footer Year & Initialization
     ------------------------------------------------------------------------ */
  function initFooterYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initNavigation();
    initProfileFallback();
    initCertificateMarquee();
    initCertificateFallbacks();
    initProjectModal();
    initEmailCompose();
    initFooterYear();
    initPreloader(() => {
      initBlurToSharpReveal();
      initHeroRoleAnimation();
    });
  });
})();
