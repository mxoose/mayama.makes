(function () {
  const cfg = window.STUDIO_CONFIG || {};
  const STORAGE_KEY = "mayama_last_ticket";
  const STAGE_ORDER = ["Received", "Pinned", "In Sewing", "Ready for Pickup", "Picked Up"];

  let currentStep = 1;
  let currentUnit = "in";
  let selectedPhotos = [];

  const drawer = document.getElementById("intakeDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const intakeForm = document.getElementById("intakeForm");
  const stepBar = document.getElementById("stepBar");
  const claimTicketPane = document.getElementById("claimTicketPane");
  const serviceSelect = document.getElementById("serviceItem");
  const eventDateInput = document.getElementById("eventDate");
  const photoInput = document.getElementById("photoInput");
  const photoPreviewList = document.getElementById("photoPreviewList");

  function init() {
    applyBranding();
    renderLookbook();
    renderServices();
    populateServiceSelect();
    setMinEventDate();
    restoreLastTicket();
    bindEvents();
  }

  function applyBranding() {
    document.getElementById("footerYear").textContent = new Date().getFullYear();
    if (cfg.brandName) document.getElementById("brandWordmark").textContent = cfg.brandName;
    if (cfg.locationLabel) document.getElementById("studioLocation").textContent = cfg.locationLabel;
    if (cfg.heroImage) document.getElementById("heroImage").src = cfg.heroImage;
    if (cfg.logoUrl) {
      const logoImg = document.getElementById("brandLogo");
      logoImg.src = cfg.logoUrl;
      logoImg.classList.remove("hidden");
    }
  }

  function renderLookbook() {
    const grid = document.getElementById("lookbookGrid");
    grid.innerHTML = (cfg.lookbookItems || [])
      .map((item) => {
        const mediaHtml = item.video
          ? `<video
               src="${escapeHtml(item.video)}"
               ${item.poster ? `poster="${escapeHtml(item.poster)}"` : ""}
               autoplay muted loop playsinline preload="metadata"
               aria-label="${escapeHtml(item.title)}"
             ></video>`
          : `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />`;

        return `
        <article class="lookbook-card">
          ${mediaHtml}
          <div class="lookbook-body">
            <p class="lookbook-fabric">${escapeHtml(item.fabric)}</p>
            <h3>${escapeHtml(item.title)}</h3>
            <p class="lookbook-desc">${escapeHtml(item.description)}</p>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderServices() {
    const grid = document.getElementById("servicesGrid");
    grid.innerHTML = (cfg.services || [])
      .map(
        (srv) => `
        <article class="service-card">
          <div>
            <div class="service-top">
              <h3>${escapeHtml(srv.name)}</h3>
              <span class="service-price">${escapeHtml(srv.price)}</span>
            </div>
            <p class="service-desc">${escapeHtml(srv.description)}</p>
          </div>
          <div class="service-footer">
            <span>${escapeHtml(srv.turnaround)}</span>
            <button type="button" class="btn btn-ghost btn-sm" data-book-service="${escapeHtml(srv.id)}">
              Select Service
            </button>
          </div>
        </article>`
      )
      .join("");
  }

  function populateServiceSelect() {
    serviceSelect.innerHTML = (cfg.services || [])
      .map((srv) => `<option value="${escapeHtml(srv.id)}">${escapeHtml(srv.name)} (${escapeHtml(srv.price)})</option>`)
      .join("");
  }

  function setMinEventDate() {
    eventDateInput.min = new Date().toISOString().split("T")[0];
  }

  function bindEvents() {
    document.querySelectorAll("[data-open-drawer]").forEach((btn) => {
      btn.addEventListener("click", () => openDrawer());
    });

    document.getElementById("servicesGrid").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-book-service]");
      if (btn) openDrawer(btn.getAttribute("data-book-service"));
    });

    const track = document.getElementById("lookbookGrid");
    const prevBtn = document.getElementById("archivePrevBtn");
    const nextBtn = document.getElementById("archiveNextBtn");
    if (track && prevBtn && nextBtn) {
      const getStep = () => {
        const firstCard = track.querySelector(".lookbook-card");
        return firstCard ? firstCard.getBoundingClientRect().width + 24 : 320;
      };
      prevBtn.addEventListener("click", () => track.scrollBy({ left: -getStep(), behavior: "smooth" }));
      nextBtn.addEventListener("click", () => track.scrollBy({ left: getStep(), behavior: "smooth" }));
    }

    document.getElementById("closeDrawerBtn").addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !drawer.classList.contains("hidden")) closeDrawer();
    });

    drawer.addEventListener("click", (e) => {
      const nextBtnEl = e.target.closest("[data-next-step]");
      if (nextBtnEl) {
        const target = Number(nextBtnEl.getAttribute("data-next-step"));
        if (validateStep(currentStep)) goToStep(target);
      }
      const prevBtnEl = e.target.closest("[data-prev-step]");
      if (prevBtnEl) goToStep(Number(prevBtnEl.getAttribute("data-prev-step")));
      const jumpTab = e.target.closest("[data-step-jump]");
      if (jumpTab) {
        const target = Number(jumpTab.getAttribute("data-step-jump"));
        if (target < currentStep || validateStep(currentStep)) goToStep(target);
      }
    });

    document.querySelectorAll(".unit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextUnit = btn.getAttribute("data-unit");
        if (nextUnit === currentUnit) return;
        convertMeasurements(currentUnit, nextUnit);
        currentUnit = nextUnit;
        document.querySelectorAll(".unit-btn").forEach((b) => b.classList.toggle("active", b === btn));
        document.querySelectorAll(".unit-label").forEach((el) => (el.textContent = currentUnit));
      });
    });

    document.querySelectorAll("[data-time-pill]").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll("[data-time-pill]").forEach((p) => p.setAttribute("aria-pressed", "false"));
        pill.setAttribute("aria-pressed", "true");
        document.getElementById("preferredTime").value = pill.getAttribute("data-time-pill");
      });
    });

    document.getElementById("phone").addEventListener("input", (e) => {
      const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
      if (digits.length > 6) e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
      else if (digits.length > 3) e.target.value = `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      else e.target.value = digits;
    });

    photoInput.addEventListener("change", handlePhotoSelection);
    intakeForm.addEventListener("submit", handleIntakeSubmit);

    document.getElementById("copyTicketBtn").addEventListener("click", () => {
      const id = document.getElementById("ticketDisplayId").textContent;
      navigator.clipboard?.writeText(id);
      const btn = document.getElementById("copyTicketBtn");
      btn.textContent = "Copied";
      setTimeout(() => (btn.textContent = "Copy ID"), 1800);
    });

    document.getElementById("trackNewTicketBtn").addEventListener("click", () => {
      closeDrawer();
      document.getElementById("track").scrollIntoView({ behavior: "smooth" });
      document.getElementById("trackForm").dispatchEvent(new Event("submit", { cancelable: true }));
    });

    document.getElementById("newRequestBtn").addEventListener("click", resetIntakeForm);
    document.getElementById("trackForm").addEventListener("submit", handleTrackSubmit);
  }

  function openDrawer(preselectedService) {
    resetIntakeForm();
    if (preselectedService) serviceSelect.value = preselectedService;
    backdrop.classList.remove("hidden");
    drawer.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    backdrop.classList.add("hidden");
    drawer.classList.add("hidden");
    document.body.style.overflow = "";
    resetIntakeForm();
  }

  function goToStep(stepNumber) {
    currentStep = stepNumber;
    document.querySelectorAll(".form-step").forEach((el) => {
      el.classList.toggle("hidden", Number(el.getAttribute("data-step")) !== stepNumber);
    });
    document.querySelectorAll(".step-tab").forEach((tab) => {
      tab.classList.toggle("active", Number(tab.getAttribute("data-step-jump")) === stepNumber);
    });
  }

  function validateStep(stepNumber) {
    const stepEl = document.querySelector(`.form-step[data-step="${stepNumber}"]`);
    for (const input of stepEl.querySelectorAll("[required]")) {
      if (!input.checkValidity()) {
        input.reportValidity();
        return false;
      }
    }
    return true;
  }

  function convertMeasurements(fromUnit, toUnit) {
    const factor = fromUnit === "in" && toUnit === "cm" ? 2.54 : 1 / 2.54;
    ["bust", "waist", "hips"].forEach((id) => {
      const el = document.getElementById(id);
      const val = parseFloat(el.value);
      if (!Number.isNaN(val) && val > 0) el.value = (val * factor).toFixed(1);
    });
  }

  async function handlePhotoSelection(e) {
    const files = Array.from(e.target.files || []).slice(0, 3 - selectedPhotos.length);
    for (const file of files) {
      if (!file.type.startsWith("image/")) continue;
      const base64 = await resizeAndEncodeImage(file, 1200, 0.82);
      selectedPhotos.push({ name: file.name, mimeType: "image/jpeg", data: base64 });
    }
    photoInput.value = "";
    renderPhotoPreviews();
  }

  function renderPhotoPreviews() {
    photoPreviewList.innerHTML = selectedPhotos
      .map(
        (photo, idx) => `
        <div class="photo-thumb">
          <img src="data:${photo.mimeType};base64,${photo.data}" alt="Reference ${idx + 1}" />
          <button type="button" class="photo-remove" data-remove-photo="${idx}" aria-label="Remove photo">&times;</button>
        </div>`
      )
      .join("");

    photoPreviewList.querySelectorAll("[data-remove-photo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedPhotos.splice(Number(btn.getAttribute("data-remove-photo")), 1);
        renderPhotoPreviews();
      });
    });
  }

  function resizeAndEncodeImage(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality).split(",")[1]);
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handleIntakeSubmit(e) {
    e.preventDefault();
    if (!validateStep(3)) return;

    const errorEl = document.getElementById("intakeError");
    const submitBtn = document.getElementById("intakeSubmitBtn");
    errorEl.classList.add("hidden");

    if (!cfg.appsScriptUrl || cfg.appsScriptUrl.includes("YOUR_APPS_SCRIPT")) {
      errorEl.textContent = "Backend URL is not configured yet in js/config.js.";
      errorEl.classList.remove("hidden");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    const payload = {
      website: document.getElementById("hpWebsite").value,
      serviceItem: serviceSelect.value,
      eventDate: eventDateInput.value,
      isRush: document.getElementById("isRush").checked,
      notes: document.getElementById("notes").value.trim(),
      measurementUnit: currentUnit,
      bust: document.getElementById("bust").value,
      waist: document.getElementById("waist").value,
      hips: document.getElementById("hips").value,
      firstName: document.getElementById("firstName").value.trim(),
      lastName: document.getElementById("lastName").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      preferredTime: document.getElementById("preferredTime").value,
      photos: selectedPhotos
    };

    try {
      const res = await fetch(cfg.appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Unable to submit request.");

      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ticketId: data.ticketId, lastName: payload.lastName }));
      document.getElementById("trackTicketId").value = data.ticketId;
      document.getElementById("trackLastName").value = payload.lastName;

      document.getElementById("drawerEyebrow").textContent = "Confirmed";
      document.getElementById("drawerTitle").textContent = "Claim Ticket Issued";
      document.getElementById("ticketDisplayId").textContent = data.ticketId;
      document.getElementById("ticketClientEmail").textContent = payload.email;
      document.getElementById("ticketClientName").textContent = `${payload.firstName} ${payload.lastName}`;
      document.getElementById("ticketServiceName").textContent = payload.serviceItem;
      document.getElementById("ticketTargetDate").textContent = payload.eventDate;
      document.getElementById("ticketFittingWindow").textContent = payload.preferredTime;

      intakeForm.classList.add("hidden");
      stepBar.classList.add("hidden");
      claimTicketPane.classList.remove("hidden");
    } catch (err) {
      errorEl.textContent = err.message || "Submission failed. Please try again.";
      errorEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Request";
    }
  }

  function resetIntakeForm() {
    intakeForm.reset();
    selectedPhotos = [];
    renderPhotoPreviews();
    currentUnit = "in";
    document.querySelectorAll(".unit-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-unit") === "in"));
    document.querySelectorAll(".unit-label").forEach((el) => (el.textContent = "in"));
    document.querySelectorAll("[data-time-pill]").forEach((p, idx) => p.setAttribute("aria-pressed", idx === 0 ? "true" : "false"));
    document.getElementById("preferredTime").value = "Morning (9am–12pm)";
    const errorEl = document.getElementById("intakeError");
    if (errorEl) errorEl.classList.add("hidden");
    goToStep(1);
    document.getElementById("drawerEyebrow").textContent = "Studio Intake";
    document.getElementById("drawerTitle").textContent = "Start a Request";
    claimTicketPane.classList.add("hidden");
    stepBar.classList.remove("hidden");
    intakeForm.classList.remove("hidden");
  }

  function restoreLastTicket() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (saved && saved.ticketId) {
        document.getElementById("trackTicketId").value = saved.ticketId;
        document.getElementById("trackLastName").value = saved.lastName || "";
      }
    } catch (_) {}
  }

  async function handleTrackSubmit(e) {
    e.preventDefault();
    const ticketId = document.getElementById("trackTicketId").value.trim().toUpperCase();
    const lastName = document.getElementById("trackLastName").value.trim();
    const errorEl = document.getElementById("trackError");
    const resultEl = document.getElementById("trackResult");
    const btn = document.getElementById("trackSubmitBtn");

    errorEl.classList.add("hidden");
    if (!ticketId || !lastName) {
      errorEl.textContent = "Please enter both your Ticket ID and Last Name.";
      errorEl.classList.remove("hidden");
      return;
    }

    if (!cfg.appsScriptUrl || cfg.appsScriptUrl.includes("YOUR_APPS_SCRIPT")) {
      errorEl.textContent = "Backend URL is not configured yet in js/config.js.";
      errorEl.classList.remove("hidden");
      return;
    }

    btn.disabled = true;
    btn.textContent = "Checking...";

    try {
      const url = `${cfg.appsScriptUrl}?ticketId=${encodeURIComponent(ticketId)}&lastName=${encodeURIComponent(lastName)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || "Order not found.");

      const hasQuote = Number(data.totalAmount || 0) > 0;
      const rushFee = Number(data.rushFee || 0);

      document.getElementById("resTicketId").textContent = data.ticketId;
      document.getElementById("resServiceItem").textContent = data.serviceItem;
      document.getElementById("resGarmentStatus").textContent = data.garmentStatus;
      document.getElementById("resEventDate").textContent = data.eventDate || "—";
      document.getElementById("resPaymentStatus").textContent = data.paymentStatus || "Pending Quote";

      document.getElementById("resQuoteRow")?.classList.toggle("hidden", !hasQuote);
      if (hasQuote) document.getElementById("resQuoteAmount").textContent = formatUsd(data.quoteAmount);

      document.getElementById("resRushRow")?.classList.toggle("hidden", !(hasQuote && rushFee > 0));
      if (hasQuote && rushFee > 0) document.getElementById("resRushFee").textContent = formatUsd(rushFee);

      document.getElementById("resTotalAmount").textContent = hasQuote ? formatUsd(data.totalAmount) : "Pending Review";
      document.getElementById("resDepositDue").textContent = hasQuote ? formatUsd(data.depositDue) : "—";
      document.getElementById("resBalanceDue").textContent = hasQuote ? formatUsd(data.balanceDue) : "—";

      document.getElementById("resRushBadge").classList.toggle("hidden", !data.isRush);
      updateProgressStepper(data.garmentStatus);
      resultEl.classList.remove("hidden");
    } catch (err) {
      resultEl.classList.add("hidden");
      errorEl.textContent = err.message || "Could not locate that order.";
      errorEl.classList.remove("hidden");
    } finally {
      btn.disabled = false;
      btn.textContent = "Check Status";
    }
  }

  function updateProgressStepper(status) {
    const activeIndex = STAGE_ORDER.indexOf(status);
    document.querySelectorAll("#progressStepper li").forEach((li, idx) => {
      li.classList.remove("done", "current");
      if (idx < activeIndex) li.classList.add("done");
      if (idx === activeIndex) li.classList.add("current");
    });
  }

  function formatUsd(val) {
    const num = Number(val);
    if (Number.isNaN(num)) return "$0.00";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(num);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  init();
})();