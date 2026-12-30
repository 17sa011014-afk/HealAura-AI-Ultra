"use strict";

window.addEventListener("DOMContentLoaded", () => {
  const $ = selector => document.querySelector(selector);
  const menu = $("#side-menu");
  const menuButton = $("#menu-button");
  const backdrop = $("#menu-backdrop");
  const panel = $("#tool-panel");
  const panelContent = $("#tool-content");
  const toast = $("#toast");
  const topicBrowser = $("#topic-browser");
  const topicSearch = $("#topic-search");
  const input = $("#question");
  const clearInput = $("#clear-input");

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function setMenu(open) {
    menu.classList.toggle("open", open);
    menu.setAttribute("aria-hidden", String(!open));
    menuButton.setAttribute("aria-expanded", String(open));
    backdrop.hidden = !open;
  }

  menuButton.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  $("#close-menu").addEventListener("click", () => setMenu(false));
  backdrop.addEventListener("click", () => setMenu(false));

  function openTool(title, html) {
    panelContent.innerHTML = `<h2 id="tool-title">${title}</h2>${html}`;
    panel.hidden = false;
    setMenu(false);
  }
  $("#close-tool").addEventListener("click", () => { panel.hidden = true; });

  function openUnits() {
    openTool("Medical unit converter", `
      <p>Reference conversions only. Follow the units and instructions given by a qualified healthcare professional.</p>
      <div class="tool-fields">
        <input id="unit-value" type="number" inputmode="decimal" value="37" aria-label="Value">
        <select id="unit-kind" aria-label="Conversion type">
          <option value="temp">°C → °F</option>
          <option value="weight">kg → lb</option>
          <option value="length">cm → in</option>
        </select>
      </div>
      <div id="unit-result" class="tool-result">98.6 °F</div>
    `);
    const value = $("#unit-value"), kind = $("#unit-kind"), result = $("#unit-result");
    function convert() {
      const n = Number(value.value);
      if (!Number.isFinite(n) || value.value.trim() === "") { result.textContent = "Enter a number."; return; }
      if (kind.value === "temp") result.textContent = `${((n * 9 / 5) + 32).toFixed(1)} °F`;
      if (kind.value === "weight") result.textContent = `${(n * 2.2046226218).toFixed(1)} lb`;
      if (kind.value === "length") result.textContent = `${(n / 2.54).toFixed(1)} in`;
    }
    value.addEventListener("input", convert);
    kind.addEventListener("change", convert);
  }

  function openCheckIn() {
    openTool("Symptom check-in", `
      <p>This check-in does not diagnose. It helps organise information before speaking with a clinician.</p>
      <div class="tool-fields">
        <select id="check-system" aria-label="Affected area">
          <option>General / whole body</option><option>Head or neck</option><option>Chest or breathing</option>
          <option>Stomach or digestion</option><option>Skin</option><option>Muscles or joints</option>
        </select>
        <select id="check-severity" aria-label="Severity">
          <option>Mild</option><option>Moderate</option><option>Severe or worsening</option>
        </select>
        <select id="check-duration" aria-label="Duration">
          <option>Just started</option><option>Today</option><option>Several days</option><option>More than a week</option>
        </select>
        <select id="check-emergency" aria-label="Emergency sign">
          <option>No emergency signs</option><option>Breathing difficulty</option><option>Seizure or collapse</option>
          <option>Chest pain</option><option>Throat or tongue swelling</option><option>Severe bleeding</option>
        </select>
      </div>
      <button id="check-submit" class="send-button" type="button" style="width:auto;margin-top:12px;padding:0 16px">Review safely</button>
      <div id="check-result" class="tool-result">Complete the fields to organise your notes.</div>
    `);
    $("#check-submit").addEventListener("click", () => {
      const emergency = $("#check-emergency").value;
      const severity = $("#check-severity").value;
      const area = $("#check-system").value;
      const duration = $("#check-duration").value;
      const result = $("#check-result");
      if (emergency !== "No emergency signs") {
        result.textContent = "This may be an emergency. Call your local emergency number now and ask a nearby trusted adult for help. Do not wait for an online response.";
        result.style.borderColor = "#ff315b";
      } else if (severity === "Severe or worsening") {
        result.textContent = `Because the ${area.toLowerCase()} symptoms are severe or worsening (${duration.toLowerCase()}), seek prompt medical assessment.`;
      } else {
        result.textContent = `Your notes: ${severity.toLowerCase()} ${area.toLowerCase()} symptoms for ${duration.toLowerCase()}. Share this information with a parent, guardian or healthcare professional if you are concerned.`;
      }
    });
  }

  function openMedicine() {
    openTool("Medicine Centre", `
      <p>General medicine safety information—not a diagnosis, prescription or dosing guide.</p>
      <div class="tool-fields">
        <button class="topic-choice" type="button" data-medicine="pain">Pain relievers</button>
        <button class="topic-choice" type="button" data-medicine="allergy">Allergy medicines</button>
        <button class="topic-choice" type="button" data-medicine="storage">Medicine storage</button>
        <button class="topic-choice" type="button" data-medicine="children">Children's medicines</button>
      </div>
      <div id="medicine-result" class="tool-result">Choose a topic.</div>
    `);
    const facts = {
      pain: "Read medicine labels carefully and ask a pharmacist or clinician before taking a medicine. Avoid combining products without checking their ingredients.",
      allergy: "Some allergy medicines can cause drowsiness. Ask a pharmacist or clinician which options are appropriate. Severe swelling or breathing difficulty needs emergency help.",
      storage: "Store medicines exactly as the label directs, away from heat and moisture, and out of children's reach.",
      children: "A parent or guardian should check with a pharmacist or paediatric clinician before giving medicine to a child. Never guess a dose."
    };
    panelContent.querySelectorAll("[data-medicine]").forEach(button => {
      button.addEventListener("click", () => { $("#medicine-result").textContent = facts[button.dataset.medicine]; });
    });
  }

  document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
      setMenu(false);
      const action = button.dataset.action;
      if (action === "library") {
        topicBrowser.hidden = false;
        topicSearch.value = "";
        topicSearch.dispatchEvent(new Event("input"));
        topicSearch.focus();
      }
      if (action === "units") openUnits();
      if (action === "check") openCheckIn();
      if (action === "medicine") openMedicine();
      if (action === "shortcuts") openTool("Keyboard shortcuts", "<p><strong>/</strong> — focus the message box<br><strong>Esc</strong> — close panels and navigation<br><strong>Enter</strong> — send a message</p>");
    });
  });

  $("#attachment-button").addEventListener("click", () => openTool("Quick tools", `
    <p>Choose a tool to open.</p>
    <div class="tool-fields">
      <button class="topic-choice" type="button" id="quick-units">Unit converter</button>
      <button class="topic-choice" type="button" id="quick-check">Symptom check-in</button>
    </div>
  `));
  panelContent.addEventListener("click", event => {
    if (event.target.id === "quick-units") openUnits();
    if (event.target.id === "quick-check") openCheckIn();
  });

  $("#theme-button").addEventListener("click", () => {
    document.body.classList.toggle("light-preview");
    showToast(document.body.classList.contains("light-preview") ? "Light preview enabled" : "Neon dark mode enabled");
  });
  $("#menu-more").addEventListener("click", () => showToast("More settings will be added in a later update."));

  $("#voice-button").addEventListener("click", () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { showToast("Voice input is not supported in this browser."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onresult = event => {
      input.value = event.results[0][0].transcript;
      clearInput.hidden = false;
      input.focus();
    };
    recognition.onerror = () => showToast("Voice input could not start.");
    recognition.start();
  });

  input.addEventListener("input", () => { clearInput.hidden = input.value.length === 0; });
  clearInput.addEventListener("click", () => { input.value = ""; clearInput.hidden = true; input.focus(); });
  $("#chat-form").addEventListener("submit", () => {
    document.querySelector("#messages").classList.add("active");
  });

  function updateDateTime() {
    const now = new Date();
    $("#date-display").textContent = new Intl.DateTimeFormat(undefined, {
      weekday: "short", day: "2-digit", month: "short", year: "numeric"
    }).format(now);
    $("#clock").textContent = new Intl.DateTimeFormat(undefined, {
      hour: "2-digit", minute: "2-digit", hour12: false
    }).format(now);
  }
  updateDateTime();
  window.setInterval(updateDateTime, 15000);

  // Subtle pointer glow; disabled for touch devices and reduced-motion preferences.
  const glow = $("#cursor-glow");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (glow && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let frame = 0;
    window.addEventListener("pointermove", event => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        glow.style.left = `${event.clientX}px`;
        glow.style.top = `${event.clientY}px`;
        document.body.classList.add("pointer-active");
      });
    }, { passive: true });
    document.addEventListener("pointerleave", () => document.body.classList.remove("pointer-active"));
  }

  document.addEventListener("keydown", event => {
    if (event.key === "/" && document.activeElement !== input) {
      event.preventDefault();
      input.focus();
    }
    if (event.key === "Escape") {
      setMenu(false);
      topicBrowser.hidden = true;
      panel.hidden = true;
    }
  });

  $("#close-topics").addEventListener("click", () => { topicBrowser.hidden = true; });
});
