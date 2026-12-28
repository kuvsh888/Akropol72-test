(function () {
  "use strict";

  const state = {
    calcFormat: "burial",
    calcOptions: new Set(CALC_OPTIONS.filter((o) => o.checked).map((o) => o.id))
  };

  // Render 4 Packages
  function renderPackages() {
    const grid = document.getElementById("packagesGrid");
    grid.innerHTML = PACKAGES.map(
      (pkg) => `
      <article class="package-card ${pkg.featured ? "is-featured" : ""}">
        <div>
          <div class="package-top">
            <span class="package-tier">${pkg.tier}</span>
            ${pkg.badge ? `<span class="package-badge">${pkg.badge}</span>` : ""}
          </div>
          <h3 class="package-name">${pkg.name}</h3>
          <p class="package-desc">${pkg.desc}</p>

          <div class="package-price-box">
            <div class="package-price">${pkg.priceLabel}</div>
            <div class="package-price-note">${pkg.priceNote}</div>
          </div>

          <ul class="package-list">
            ${pkg.items.map((line) => `<li>${line}</li>`).join("")}
          </ul>
        </div>

        <div class="package-actions">
          <button
            type="button"
            class="btn ${pkg.featured ? "btn-primary" : "btn-outline"} btn-full"
            data-package-id="${pkg.id}"
          >
            Уточнить «${pkg.name}» в Telegram
          </button>
          <a href="${COMPANY.phoneMainHref}" class="btn btn-ghost btn-sm btn-full">
            Позвонить: ${COMPANY.phoneMainDisplay}
          </a>
        </div>
      </article>
    `
    ).join("");
  }

  // Render Extra & Free Services
  function renderExtraServices() {
    const grid = document.getElementById("extraServicesGrid");
    grid.innerHTML = EXTRA_SERVICES.map(
      (srv) => `
      <div class="other-service-item">
        <div class="other-service-name">${srv.name}</div>
        <div class="other-service-detail">${srv.detail}</div>
      </div>
    `
    ).join("");
  }

  // Build calculator message text
  function buildCalcMessage() {
    const formatObj = CALC_FORMATS.find((f) => f.id === state.calcFormat) || CALC_FORMATS[0];
    const selectedLabels = CALC_OPTIONS.filter((o) => state.calcOptions.has(o.id)).map((o) => `• ${o.label}`);

    const lines = [
      `Здравствуйте! Обращаюсь с сайта «Акрополь» (Тюмень).`,
      `Направление: ${formatObj.label}.`
    ];

    if (selectedLabels.length) {
      lines.push("Дополнительно:");
      lines.push(...selectedLabels);
    }

    lines.push("Подскажите, пожалуйста, ориентировочную смету и порядок действий.");
    return lines.join("\n");
  }

  // Render Smart Calculator
  function renderCalculator() {
    const formatsWrap = document.getElementById("calcFormats");
    formatsWrap.innerHTML = CALC_FORMATS.map((f) => {
      const active = state.calcFormat === f.id ? "is-active" : "";
      return `
        <button type="button" class="filter-pill ${active}" data-calc-format="${f.id}">
          ${f.label}
        </button>
      `;
    }).join("");

    const optionsWrap = document.getElementById("calcOptions");
    optionsWrap.innerHTML = CALC_OPTIONS.map((o) => {
      const checked = state.calcOptions.has(o.id) ? "checked" : "";
      return `
        <label class="calc-check-row">
          <input type="checkbox" data-calc-opt="${o.id}" ${checked} />
          <span>${o.label}</span>
        </label>
      `;
    }).join("");

    document.getElementById("calcPreviewText").textContent = buildCalcMessage();
  }

  // Render Directions & Photo Showcase
  function renderDirections() {
    const grid = document.getElementById("directionsGrid");
    grid.innerHTML = DIRECTIONS.map(
      (d) => `
      <article class="direction-card">
        <div class="direction-top">
          <span class="direction-num">${d.num}</span>
          <span class="direction-tag">${d.tag}</span>
        </div>
        <h3 class="direction-title">${d.title}</h3>
        <p class="direction-text">${d.text}</p>
      </article>
    `
    ).join("");

    const photoGrid = document.getElementById("photoShowcaseGrid");
    photoGrid.innerHTML = PHOTO_SHOWCASE.map(
      (slot) => `
      <figure class="photo-slot">
        <img src="${slot.src}" alt="${slot.label}" loading="lazy" />
        <figcaption class="photo-slot-caption">
          <div class="photo-slot-label">${slot.label}</div>
          <div class="photo-slot-note">${slot.note}</div>
        </figcaption>
      </figure>
    `
    ).join("");
  }

  // Render Reviews
  function renderReviews() {
    const grid = document.getElementById("reviewsGrid");
    grid.innerHTML = REVIEWS.map(
      (rev) => `
      <article class="review-card">
        <div>
          <div class="review-head">
            <span class="review-author">${rev.author}</span>
            <span class="review-source">${rev.source}</span>
          </div>
          <div class="review-stars" aria-label="Оценка ${rev.rating} из 5">★★★★★</div>
        </div>
        <p class="review-text">«${rev.text}»</p>
      </article>
    `
    ).join("");
  }

  // Build Messenger Text
  function buildInquiryMessage(payload) {
    if (payload && payload.type === "package") {
      const pkg = PACKAGES.find((p) => p.id === payload.id);
      if (pkg) {
        return [
          `Здравствуйте! Обращаюсь с сайта «Акрополь» (Тюмень).`,
          `Интересует комплекс: «${pkg.name}» (${pkg.priceLabel}).`,
          `Подскажите, пожалуйста, порядок действий и точные условия с учётом наших пожеланий.`
        ].join("\n");
      }
    }

    if (payload && payload.type === "calc") {
      return buildCalcMessage();
    }

    return [
      "Здравствуйте! Обращаюсь с сайта «Акрополь» (Тюмень).",
      "Нужна консультация по организации услуг и расчёту стоимости.",
      "Подскажите, пожалуйста, с чего начать."
    ].join("\n");
  }

  // Modals
  let currentMessageText = "";

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeAllModals() {
    document.querySelectorAll(".modal-backdrop.is-open").forEach((m) => {
      m.classList.remove("is-open");
      m.setAttribute("aria-hidden", "true");
    });
    document.body.style.overflow = "";
  }

  function openMessengerModal(payload) {
    currentMessageText = buildInquiryMessage(payload);
    document.getElementById("messengerPreviewText").textContent = currentMessageText;
    document.getElementById("copyStatus").textContent = "";

    const encoded = encodeURIComponent(currentMessageText);
    document.getElementById("linkConfirmTg").href = `${COMPANY.telegramBase}?text=${encoded}`;

    openModal("messengerModal");
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // fallback below
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  // Bind Events
  function bindEvents() {
    document.getElementById("packagesGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-package-id]");
      if (!btn) return;
      openMessengerModal({ type: "package", id: btn.dataset.packageId });
    });

    document.querySelectorAll("[data-open-messenger]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openMessengerModal({ type: "quick" });
      });
    });

    document.getElementById("calcFormats").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-calc-format]");
      if (!btn) return;
      state.calcFormat = btn.dataset.calcFormat;
      renderCalculator();
    });

    document.getElementById("calcOptions").addEventListener("change", (e) => {
      const input = e.target.closest("[data-calc-opt]");
      if (!input) return;
      const id = input.dataset.calcOpt;
      if (input.checked) {
        state.calcOptions.add(id);
      } else {
        state.calcOptions.delete(id);
      }
      document.getElementById("calcPreviewText").textContent = buildCalcMessage();
    });

    document.getElementById("btnCalcOpenMessenger").addEventListener("click", () => {
      openMessengerModal({ type: "calc" });
    });

    function handleCopyFeedback() {
      const statusEl = document.getElementById("copyStatus");
      copyToClipboard(currentMessageText).then((copied) => {
        statusEl.textContent = copied
          ? "✓ Текст скопирован — можно вставить в чат Telegram."
          : "Выделите текст выше вручную и вставьте в чат.";
      });
    }

    document.getElementById("btnCopyOnly").addEventListener("click", handleCopyFeedback);

    document.getElementById("btnOpenPrivacy").addEventListener("click", () => {
      openModal("privacyModal");
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeAllModals);
    });

    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeAllModals();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllModals();
    });
  }

  // Boot
  renderPackages();
  renderExtraServices();
  renderCalculator();
  renderDirections();
  renderReviews();
  bindEvents();
})();
