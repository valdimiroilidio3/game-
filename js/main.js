/* ============================================================
   ELEVN — Moda minimalista · interactions
   Keyboard-first: every handler preserves focus management,
   aria state, and the focus-visible contract from tokens.css.
   ============================================================ */

(function () {
  "use strict";

  /* ── Full-screen hero: exact header offset ──────────────
     --header-height feeds calc(100dvh - var(--header-height))
     in .hero. Measure the real header so the hero ends exactly
     at the fold (fonts, zoom, and viewport changes re-sync).   */

  var siteHeader = document.querySelector(".site-header");

  var syncHeaderHeight = function () {
    if (!siteHeader) return;
    document.documentElement.style.setProperty(
      "--header-height",
      siteHeader.offsetHeight + "px"
    );
  };

  syncHeaderHeight();
  window.addEventListener("resize", syncHeaderHeight);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncHeaderHeight);
  }

  /* ── Mobile navigation disclosure ────────────────────────
     AC-N2: aria-expanded + aria-controls, Escape closes and
     restores focus to the trigger, natural Tab order (panel
     is non-modal), click-outside closes (pointer only).      */

  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    var openMenu = function () {
      toggle.setAttribute("aria-expanded", "true");
      nav.hidden = false;
      document.addEventListener("keydown", onKeydown);
      document.addEventListener("pointerdown", onOutside);
    };

    var closeMenu = function (returnFocus) {
      toggle.setAttribute("aria-expanded", "false");
      nav.hidden = true;
      document.removeEventListener("keydown", onKeydown);
      document.removeEventListener("pointerdown", onOutside);
      if (returnFocus) toggle.focus();
    };

    var onKeydown = function (event) {
      if (event.key === "Escape") closeMenu(true);
    };

    var onOutside = function (event) {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu(false);
      }
    };

    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    // Sync with viewport: panel becomes static ≥768px (CSS), so
    // clear the hidden state when the desktop layout takes over.
    var desktop = window.matchMedia("(min-width: 768px)");
    var syncViewport = function () {
      if (desktop.matches) {
        nav.hidden = false;
        toggle.setAttribute("aria-expanded", "false");
        document.removeEventListener("keydown", onKeydown);
        document.removeEventListener("pointerdown", onOutside);
      } else if (toggle.getAttribute("aria-expanded") !== "true") {
        nav.hidden = true;
      }
    };
    desktop.addEventListener("change", syncViewport);
    syncViewport();
  }

  /* ── Newsletter form ─────────────────────────────────────
     States: default, focus-visible, active, disabled,
     loading (aria-busy + reserved width), error (aria-invalid
     + role="alert"), success (role="status").               */

  var form = document.querySelector("[data-newsletter]");

  if (form) {
    var input = form.querySelector("input[type='email']");
    var submit = form.querySelector("button[type='submit']");
    var errorEl = form.querySelector(".field__error");
    var statusEl = form.querySelector(".form-status");
    var defaultLabel = submit.textContent;
    var busy = false;

    var showError = function (message) {
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute("aria-describedby", "email-hint " + errorEl.id);
    };

    var clearError = function () {
      input.removeAttribute("aria-invalid");
      errorEl.hidden = true;
      errorEl.textContent = "";
      input.setAttribute("aria-describedby", "email-hint");
    };

    var setLoading = function (isLoading) {
      busy = isLoading;
      submit.setAttribute("aria-busy", isLoading ? "true" : "false");
      submit.disabled = isLoading;
      if (isLoading) {
        // Reserve resting width so the button never resizes (AC-B2)
        submit.style.minWidth = submit.getBoundingClientRect().width + "px";
        submit.innerHTML =
          '<span class="btn__spinner" aria-hidden="true"></span> A subscrever…';
      } else {
        submit.textContent = defaultLabel;
        submit.style.minWidth = "";
      }
    };

    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") clearError();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (busy) return;

      statusEl.innerHTML = "";
      var value = input.value.trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      if (!value) {
        showError("Escreve o teu endereço de email.");
        input.focus();
        return;
      }
      if (!valid) {
        showError("Escreve um endereço de email válido, por exemplo nome@exemplo.pt.");
        input.focus();
        return;
      }

      clearError();
      setLoading(true);

      // Simulated request: demo fails for addresses @erro.example so
      // the error state is testable on demand (AC-B5).
      var willFail = /@erro\.example$/i.test(value);

      window.setTimeout(function () {
        setLoading(false);
        if (willFail) {
          statusEl.innerHTML =
            '<p class="alert" role="alert">' +
            '<span class="alert__icon" aria-hidden="true">!</span>' +
            "<span>Não foi possível subscrever. Tenta novamente em instantes.</span></p>";
          submit.textContent = "Tentar novamente";
        } else {
          statusEl.innerHTML =
            '<p class="alert alert--success" role="status">' +
            '<span class="alert__icon" aria-hidden="true">✓</span>' +
            "<span>Subscrição confirmada. Obrigado!</span></p>";
          form.reset();
          clearError();
          submit.textContent = defaultLabel;
        }
      }, 900);
    });
  }

  /* ── Article filters + load more ─────────────────────────
     Chips use aria-pressed; filtering updates a polite live
     region; empty category shows the empty state (AC-LI3).
     Load more shows skeletons, announces count, then disables
     with a descriptive label when exhausted.                */

  var listing = document.querySelector("[data-listing]");

  if (listing) {
    var grid = listing.querySelector("[data-grid]");
    var chips = Array.prototype.slice.call(listing.querySelectorAll(".chip"));
    var empty = listing.querySelector("[data-empty]");
    var loadMore = listing.querySelector("[data-load-more]");
    var live = listing.querySelector("[data-live]");
    var allCards = Array.prototype.slice.call(grid.querySelectorAll(".card"));
    var visibleLimit = 6;
    var currentFilter = "all";

    var cardMatches = function (card) {
      return currentFilter === "all" || card.dataset.category === currentFilter;
    };

    var render = function () {
      var matches = allCards.filter(cardMatches);
      allCards.forEach(function (card) {
        var match = matches.indexOf(card) !== -1;
        var withinLimit = matches.indexOf(card) < visibleLimit;
        card.hidden = !(match && withinLimit);
      });

      var shown = Math.min(matches.length, visibleLimit);
      empty.hidden = matches.length !== 0;
      grid.hidden = matches.length === 0;

      if (loadMore) {
        var remaining = matches.length - shown;
        loadMore.hidden = remaining <= 0;
        loadMore.setAttribute("aria-disabled", "false");
        if (remaining <= 0 && matches.length > 0) {
          // exhausted → disabled with descriptive label
          loadMore.textContent = "Todos os artigos carregados";
          loadMore.setAttribute("aria-disabled", "true");
        } else if (remaining > 0) {
          loadMore.textContent = "Carregar mais artigos (" + remaining + ")";
          loadMore.removeAttribute("aria-disabled");
        }
      }

      if (live) {
        live.textContent =
          matches.length === 0
            ? "Nenhum artigo nesta categoria."
            : shown + " de " + matches.length + " artigos apresentados.";
      }
    };

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (other) {
          other.setAttribute("aria-pressed", other === chip ? "true" : "false");
        });
        currentFilter = chip.dataset.filter;
        visibleLimit = 6;
        // Reset exhausted label when filter changes
        if (loadMore) loadMore.textContent = "Carregar mais artigos";
        render();
      });
    });

    // Empty state action: back to "Todos" (descriptive label, AC-5)
    var emptyReset = listing.querySelector("[data-empty-reset]");
    if (emptyReset) {
      emptyReset.addEventListener("click", function () {
        chips.forEach(function (chip) {
          chip.setAttribute("aria-pressed", chip.dataset.filter === "all" ? "true" : "false");
        });
        currentFilter = "all";
        visibleLimit = 6;
        if (loadMore) loadMore.textContent = "Carregar mais artigos";
        render();
        // Move focus back into the restored content
        var firstVisible = allCards.find(function (card) { return !card.hidden; });
        var firstLink = firstVisible && firstVisible.querySelector(".card__title a");
        if (firstLink) firstLink.focus();
      });
    }

    if (loadMore) {
      loadMore.addEventListener("click", function () {
        if (loadMore.getAttribute("aria-disabled") === "true") return;

        loadMore.setAttribute("aria-busy", "true");
        loadMore.disabled = true;
        var label = loadMore.textContent;
        loadMore.innerHTML =
          '<span class="btn__spinner" aria-hidden="true"></span> A carregar…';

        // Skeleton rows while "fetching" (AC-C2: geometry preserved)
        var skeletonCount = Math.min(3, allCards.length - visibleLimit);
        var skeletons = [];
        for (var i = 0; i < Math.max(skeletonCount, 0); i++) {
          var li = document.createElement("li");
          li.className = "card card--skeleton";
          li.setAttribute("aria-hidden", "true");
          li.innerHTML =
            '<div class="skeleton card__skeleton-media"></div>' +
            '<div class="card__body">' +
            '<div class="skeleton skeleton--eyebrow"></div>' +
            '<div class="skeleton skeleton--title"></div>' +
            '<div class="skeleton skeleton--text"></div>' +
            "</div>";
          grid.appendChild(li);
          skeletons.push(li);
        }

        window.setTimeout(function () {
          skeletons.forEach(function (li) {
            li.remove();
          });
          visibleLimit += 3;
          loadMore.removeAttribute("aria-busy");
          loadMore.disabled = false;
          loadMore.textContent = label;
          render();
        }, 900);
      });
    }

    render();
  }

  /* ── Image error fallback (card media) ────────────────────
     Failed image → keeps layout, shows alt text as caption. */

  document.querySelectorAll(".card__media img").forEach(function (img) {
    img.addEventListener("error", function () {
      var media = img.closest(".card__media");
      media.classList.add("is-error");
      media.textContent = img.alt || "Imagem indisponível";
    });
  });
})();
