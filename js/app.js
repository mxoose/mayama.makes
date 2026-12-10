document.addEventListener("DOMContentLoaded", () => {
  const MEASUREMENTS = [
    { num: "01", name: "Bust / Chest", desc: "Measure around the fullest part of the chest, keeping the tape level across the back.", in: "34.5 in", cm: "87.5 cm" },
    { num: "02", name: "Natural Waist", desc: "Measure around the narrowest part of the torso, typically just above the navel.", in: "27.0 in", cm: "68.5 cm" },
    { num: "03", name: "Full Hip", desc: "Stand with feet together and measure around the widest part of the hips and seat.", in: "37.5 in", cm: "95.0 cm" },
    { num: "04", name: "Hollow to Hem", desc: "Measure straight down from the collarbone hollow to your desired hem length with shoes on.", in: "58.0 in", cm: "147.5 cm" },
    { num: "05", name: "Inseam", desc: "Measure along the inside leg from the crotch seam down to the desired trouser break.", in: "31.0 in", cm: "78.5 cm" }
  ];

  const GARMENT_STEPS = ["Received", "Pinned", "In Sewing", "Ready for Pickup"];
  let currentUnit = "in";
  let compressedPhotos = [];

  // Hydrate static studio details from STUDIO_CONFIG
  document.getElementById("brandName").textContent = STUDIO_CONFIG.brandName;
  document.getElementById("studioLocationEyebrow").textContent = STUDIO_CONFIG.locationLabel;
  document.getElementById("heroImage").src = STUDIO_CONFIG.heroImage;
  document.getElementById("footerLocation").textContent = STUDIO_CONFIG.studioAddress;
  document.getElementById("footerHours").textContent = `Studio Hours: ${STUDIO_CONFIG.pickupHours}`;
  document.getElementById("instagramLink").href = STUDIO_CONFIG.instagramUrl;
  document.getElementById("instagramLink").textContent = `Instagram (${STUDIO_CONFIG.instagramHandle}) ↗`;
  document.getElementById("emailLink").href = `mailto:${STUDIO_CONFIG.contactEmail}`;
  document.getElementById("emailLink").textContent = STUDIO_CONFIG.contactEmail;

  // Render Bespoke Lookbook
  const lookbookGrid = document.getElementById("lookbookGrid");
  lookbookGrid.innerHTML = STUDIO_CONFIG.lookbookItems.map((item) => `
    <article class="look-card">
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" />
      <div class="look-card-body">
        <p class="look-fabric">${escapeHtml(item.fabric)}</p>
        <h3>${escapeHtml(item.title)}</h3>
        <p class="look-desc">${escapeHtml(item.description)}</p>
        <button type="button" class="btn btn-outline btn-sm"
          data-open-drawer="Bespoke Commission"
          data-prefill-item="${escapeHtml(item.title)}">
          Commission Similar
        </button>
      </div>
    </article>
  `).join("");

  // Render Alterations Menu
  const alterationsList = document.getElementById("alterationsList");
  alterationsList.innerHTML = STUDIO_CONFIG.alterationServices.map((svc) => `
    <div class="service-row">
      <div class="service-info">
        <h3>${escapeHtml(svc.name)}</h3>
        <p class="service-meta">${escapeHtml(svc.detail)}</p>
      </div>
      <div class="service-action">
        <span class="service-price">${escapeHtml(svc.startingPrice)}</span>
        <button type="button" class="btn btn-outline btn-sm"
          data-open-drawer="Alterations & Tailoring"
          data-prefill-item="${escapeHtml(svc.name)}">
          Request Quote
        </button>
      </div>
    </div>
  `).join("");

  // Render Measurements
  function renderMeasurements() {
    const grid = document.getElementById("measurementGrid");
    grid.innerHTML = MEASUREMENTS.map((m) => `
      <div class="measure-card">
        <p class="measure-num">${m.num}</p>
        <h3>${m.name}</h3>
        <p>${m.desc}</p>
        <div class="measure-sample">Example: ${m[currentUnit]}</div>
      </div>
    `).join("");
  }
  renderMeasurements();

  document.querySelectorAll(".unit-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".unit-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentUnit = btn.dataset.unit;
      renderMeasurements();
    });
  });

  // Show last generated ticket ID if stored locally
  const savedTicket = localStorage.getItem("mayama_last_ticket");
  const savedLastName = localStorage.getItem("mayama_last_name");
  if (savedTicket && savedLastName) {
    document.getElementById("recentTicketHint").textContent =
      `Recent Ticket on this device: ${savedTicket} (${savedLastName})`;
    document.getElementById("trackTicketId").value = savedTicket;
    document.getElementById("trackLastName").value = savedLastName;
  }

  // Drawer Controls
  const drawer = document.getElementById("bookingDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const serviceTypeSelect = document.getElementById("serviceType");
  const serviceItemInput = document.getElementById("serviceItem");

  function openDrawer(category = "Bespoke Commission", prefillItem = "") {
    if ([...serviceTypeSelect.options].some((o) => o.value === category)) {
      serviceTypeSelect.value = category;
    }
    if (prefillItem) {
      serviceItemInput.value = prefillItem;
    }
    drawer.classList.remove("hidden");
    backdrop.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    serviceItemInput.focus();
  }

  function closeDrawer() {
    drawer.classList.add("hidden");
    backdrop.classList.add("hidden");
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (e) => {
    const trigger = e.target.closest("[data-open-drawer]");
    if (trigger) {
      openDrawer(trigger.dataset.openDrawer, trigger.dataset.prefillItem || "");
    }
  });

  document.getElementById("closeDrawerBtn").addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.classList.contains("hidden")) {
      closeDrawer();
    }
  });

  // Client-side image compression (up to 3 images, max 1200px wide)
  document.getElementById("photoInput").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3);
    const statusEl = document.getElementById("photoStatus");
    compressedPhotos = [];

    if (!files.length) {
      statusEl.textContent = "JPG, PNG, or WebP. Automatically optimized before upload.";
      return;
    }

    statusEl.textContent = `Optimizing ${files.length} photo(s)...`;
    try {
      for (const file of files) {
        const compressed = await compressImageFile(file, 1200, 0.8);
        compressedPhotos.push(compressed);
      }
      statusEl.textContent = `${compressedPhotos.length} photo(s) ready to attach.`;
    } catch {
      statusEl.textContent = "Could not process one of the selected images. Please try standard JPG/PNG files.";
    }
  });

  // Intake Form Submission
  const intakeForm = document.getElementById("intakeForm");
  const feedbackEl = document.getElementById("formFeedback");
  const submitBtn = document.getElementById("submitIntakeBtn");

  intakeForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    feedbackEl.classList.add("hidden");
    feedbackEl.classList.remove("error");

    // Honeypot check
    if (document.getElementById("websiteUrl").value.trim() !== "") {
      return;
    }

    const payload = {
      serviceType: serviceTypeSelect.value,
      serviceItem: serviceItemInput.value.trim(),
      firstName: document.getElementById("firstName").value.trim(),
      lastName: document.getElementById("lastName").value.trim(),
      email: document.getElementById("clientEmail").value.trim(),
      phone: document.getElementById("clientPhone").value.trim(),
      eventDate: document.getElementById("eventDate").value,
      preferredTime: document.getElementById("preferredTime").value,
      isRush: document.getElementById("isRush").checked,
      notes: document.getElementById("notes").value.trim(),
      photos: compressedPhotos
    };

    if (!payload.serviceItem || !payload.firstName || !payload.lastName || !payload.email || !payload.phone) {
      showFeedback("Please complete all required fields marked with *.", true);
      return;
    }

    if (!STUDIO_CONFIG.appsScriptUrl || STUDIO_CONFIG.appsScriptUrl.includes("YOUR_GOOGLE_APPS_SCRIPT")) {
      showFeedback(
        "Backend URL not configured yet. Paste your Google Apps Script Web App URL into js/config.js to activate live submissions.",
        true
      );
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Submitting...";

    try {
      const response = await fetch(STUDIO_CONFIG.appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (!result.ok) {
        throw new Error(result.error || "Submission failed.");
      }

      localStorage.setItem("mayama_last_ticket", result.ticketId);
      localStorage.setItem("mayama_last_name", payload.lastName);
      document.getElementById("trackTicketId").value = result.ticketId;
      document.getElementById("trackLastName").value = payload.lastName;

      showFeedback(
        `Request confirmed. Your Claim Ticket ID is ${result.ticketId}. A confirmation email has been sent to ${payload.email}.`,
        false
      );
      intakeForm.reset();
      compressedPhotos = [];
      document.getElementById("photoStatus").textContent = "JPG, PNG, or WebP. Automatically optimized before upload.";
    } catch (err) {
      showFeedback(
        `Unable to reach the studio server (${err.message}). Please DM ${STUDIO_CONFIG.instagramHandle} or email ${STUDIO_CONFIG.contactEmail}.`,
        true
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Submit Request";
    }
  });

  function showFeedback(message, isError) {
    feedbackEl.textContent = message;
    feedbackEl.classList.toggle("error", isError);
    feedbackEl.classList.remove("hidden");
  }

  // Live Order Status Lookup
  const trackForm = document.getElementById("trackForm");
  const trackResult = document.getElementById("trackResult");
  const trackBtn = document.getElementById("trackSubmitBtn");

  trackForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const ticketId = document.getElementById("trackTicketId").value.trim().toUpperCase();
    const lastName = document.getElementById("trackLastName").value.trim();

    if (!ticketId || !lastName) return;

    if (!STUDIO_CONFIG.appsScriptUrl || STUDIO_CONFIG.appsScriptUrl.includes("YOUR_GOOGLE_APPS_SCRIPT")) {
      trackResult.innerHTML = `<p>Connect your Google Apps Script URL in <code>js/config.js</code> to enable live order tracking.</p>`;
      trackResult.classList.remove("hidden");
      return;
    }

    trackBtn.disabled = true;
    trackBtn.textContent = "Checking...";

    try {
      const url = `${STUDIO_CONFIG.appsScriptUrl}?ticketId=${encodeURIComponent(ticketId)}&lastName=${encodeURIComponent(lastName)}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!data.ok) {
        trackResult.innerHTML = `<p>${escapeHtml(data.error || "No matching order found. Please verify your Ticket ID and Last Name.")}</p>`;
        trackResult.classList.remove("hidden");
        return;
      }

      const activeIdx = GARMENT_STEPS.findIndex(
        (s) => s.toLowerCase() === String(data.garmentStatus || "").toLowerCase()
      );

      const stepsHtml = GARMENT_STEPS.map((step, idx) => {
        let cls = "step-pill";
        if (idx < activeIdx) cls += " done";
        if (idx === activeIdx) cls += " current";
        return `<div class="${cls}">${step}</div>`;
      }).join("");

      trackResult.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
          <div>
            <p class="eyebrow" style="margin-bottom:4px;">TICKET ${escapeHtml(data.ticketId)}</p>
            <h3>${escapeHtml(data.serviceItem)}</h3>
          </div>
          <span class="step-pill current">${escapeHtml(data.garmentStatus)}</span>
        </div>
        <div class="status-steps">${stepsHtml}</div>
        <div class="track-meta-grid">
          <div><strong>Payment Status:</strong><br>${escapeHtml(data.paymentStatus || "Deposit Due")}</div>
          <div><strong>Balance Due:</strong><br>${escapeHtml(data.balanceDue || "TBD at Fitting")}</div>
          <div><strong>Pickup Hours:</strong><br>${escapeHtml(STUDIO_CONFIG.pickupHours)}</div>
        </div>
      `;
      trackResult.classList.remove("hidden");
    } catch {
      trackResult.innerHTML = `<p>Could not retrieve order status right now. Please try again shortly.</p>`;
      trackResult.classList.remove("hidden");
    } finally {
      trackBtn.disabled = false;
      trackBtn.textContent = "Check Status";
    }
  });

  function compressImageFile(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve({
            name: file.name.replace(/\.[^.]+$/, "") + ".jpg",
            mimeType: "image/jpeg",
            base64: dataUrl.split(",")[1]
          });
        };
        img.onerror = reject;
        img.src = event.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
});