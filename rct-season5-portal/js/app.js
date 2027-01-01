/**
 * RCT Season 5 — Frontend Application Controller
 * Vanilla JS with zero external dependencies.
 */
(function () {
  "use strict";

  var CONFIG = window.RCT_CONFIG;
  var V = window.RCTValidators;

  var state = {
    currentView: "welcome",
    isSubmitting: false,
    draft: {
      fullName: "",
      phone: "",
      wing: "",
      flat: "",
      prevSeason: "",
      prevFranchise: "N/A",
      captaincy: "",
      upiRef: ""
    },
    confirmation: null
  };

  function $(id) {
    return document.getElementById(id);
  }

  var views = {
    welcome: $("view-welcome"),
    register: $("view-register"),
    payment: $("view-payment"),
    success: $("view-success")
  };

  var VIEW_TITLES = {
    welcome: "RCT Season 5 | Official Player Registration",
    register: "Step 1: Player Details | RCT Season 5",
    payment: "Step 2: Payment (₹650) | RCT Season 5",
    success: "Registration Submitted | RCT Season 5"
  };

  function init() {
    populateSelect($("wing"), CONFIG.WINGS);
    populateSelect($("prevFranchise"), CONFIG.SEASON_4_FRANCHISES);
    bindEvents();
    handleInitialRoute();
  }

  function populateSelect(selectEl, items) {
    items.forEach(function (item) {
      var opt = document.createElement("option");
      opt.value = item;
      opt.textContent = item;
      selectEl.appendChild(opt);
    });
  }

  function bindEvents() {
    $("header-brand-btn").addEventListener("click", function () {
      clearAlert();
      navigateTo("welcome");
    });

    $("btn-start-registration").addEventListener("click", function () {
      clearAlert();
      navigateTo("register");
    });

    $("btn-back-welcome").addEventListener("click", function () {
      clearAlert();
      navigateTo("welcome");
    });

    $("btn-back-register").addEventListener("click", function () {
      clearAlert();
      navigateTo("register");
    });

    $("alert-close").addEventListener("click", clearAlert);

    var prevRadios = document.querySelectorAll('input[name="prevSeason"]');
    prevRadios.forEach(function (radio) {
      radio.addEventListener("change", updateFranchiseVisibility);
    });

    $("registration-form").addEventListener("input", function (e) {
      if (e.target && e.target.id) setFieldError(e.target.id, "");
    });
    $("registration-form").addEventListener("change", function (e) {
      if (e.target && e.target.name === "prevSeason") setFieldError("prevSeason", "");
      if (e.target && e.target.name === "captaincy") setFieldError("captaincy", "");
      if (e.target && e.target.id) setFieldError(e.target.id, "");
    });
    $("upiRef").addEventListener("input", function () {
      setFieldError("upiRef", "");
    });

    $("registration-form").addEventListener("submit", onRegistrationFormSubmit);
    $("payment-form").addEventListener("submit", onPaymentFormSubmit);

    $("btn-copy-upi").addEventListener("click", function () {
      copyText(CONFIG.UPI_ID, $("copy-upi-feedback"), "UPI ID copied! Open your UPI app to pay ₹650.");
    });

    $("btn-copy-id").addEventListener("click", function () {
      copyText($("success-reg-id").textContent, $("copy-feedback"), "Registration ID copied!");
    });

    $("btn-new-registration").addEventListener("click", resetPortal);

    window.addEventListener("hashchange", function () {
      var hash = window.location.hash.replace("#", "");
      if (!views[hash]) return;
      if (hash === "payment" && !state.draft.phone) {
        navigateTo("register", true);
        return;
      }
      if (hash === "success" && !state.confirmation) {
        navigateTo("welcome", true);
        return;
      }
      showView(hash, false);
    });
  }

  function handleInitialRoute() {
    var hash = window.location.hash.replace("#", "");
    if (hash === "register") {
      showView("register", false);
    } else {
      showView("welcome", false);
    }
  }

  function navigateTo(viewName, replaceHash) {
    if (replaceHash) {
      window.history.replaceState(null, "", "#" + viewName);
    } else if (window.location.hash !== "#" + viewName) {
      window.location.hash = viewName;
    }
    showView(viewName, true);
  }

  function showView(viewName, moveFocus) {
    state.currentView = viewName;
    Object.keys(views).forEach(function (key) {
      views[key].hidden = key !== viewName;
      views[key].classList.toggle("view-active", key === viewName);
    });

    document.title = VIEW_TITLES[viewName] || VIEW_TITLES.welcome;
    updateStepper(viewName);

    window.scrollTo({ top: 0, behavior: "smooth" });
    if (moveFocus) {
      var heading = views[viewName].querySelector("h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        heading.focus({ preventScroll: true });
      }
    }
  }

  function updateStepper(viewName) {
    var stepper = $("stepper");
    if (viewName === "welcome") {
      stepper.hidden = true;
      return;
    }
    stepper.hidden = false;

    var order = ["register", "payment", "success"];
    var currentIdx = order.indexOf(viewName);
    var items = stepper.querySelectorAll(".step-item");

    items.forEach(function (el) {
      var idx = order.indexOf(el.getAttribute("data-step"));
      el.classList.toggle("is-active", idx === currentIdx);
      el.classList.toggle("is-done", idx < currentIdx);
      if (idx === currentIdx) el.setAttribute("aria-current", "step");
      else el.removeAttribute("aria-current");
    });
  }

  function showAlert(title, message, type) {
    var banner = $("alert-banner");
    banner.className = "alert" + (type === "warning" ? " alert-warning" : "");
    $("alert-title").textContent = title;
    $("alert-message").textContent = message;
    banner.hidden = false;
    banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function clearAlert() {
    $("alert-banner").hidden = true;
  }

  function setFieldError(fieldId, message) {
    var errEl = $(fieldId + "-error");
    var inputEl = $(fieldId);
    if (errEl) {
      errEl.textContent = message || "";
      errEl.hidden = !message;
    }
    if (inputEl && (inputEl.tagName === "INPUT" || inputEl.tagName === "SELECT")) {
      inputEl.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function getCheckedRadioValue(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  }

  function updateFranchiseVisibility() {
    var selected = getCheckedRadioValue("prevSeason");
    var group = $("franchise-group");
    var select = $("prevFranchise");
    if (selected === "Yes") {
      group.hidden = false;
      select.required = true;
    } else {
      group.hidden = true;
      select.required = false;
      select.value = "";
      setFieldError("prevFranchise", "");
    }
  }

  // -------------------- Step 1: Registration Form --------------------
  function onRegistrationFormSubmit(event) {
    event.preventDefault();
    clearAlert();

    var fullNameRes = V.validateFullName($("fullName").value);
    var phoneRes = V.validatePhone($("phone").value);
    var wingRes = V.validateWing($("wing").value, CONFIG.WINGS);
    var flatRes = V.validateFlat($("flat").value);
    var prevSeasonRes = V.validateYesNo(
      getCheckedRadioValue("prevSeason"),
      "RCT Season 4 participation"
    );
    var franchiseRes = V.validateFranchise(
      $("prevFranchise").value,
      prevSeasonRes.value,
      CONFIG.SEASON_4_FRANCHISES
    );
    var captaincyRes = V.validateYesNo(
      getCheckedRadioValue("captaincy"),
      "captaincy interest"
    );

    setFieldError("fullName", fullNameRes.error);
    setFieldError("phone", phoneRes.error);
    setFieldError("wing", wingRes.error);
    setFieldError("flat", flatRes.error);
    setFieldError("prevSeason", prevSeasonRes.error);
    setFieldError("prevFranchise", franchiseRes.error);
    setFieldError("captaincy", captaincyRes.error);

    var firstInvalidId = null;
    if (!fullNameRes.valid) firstInvalidId = "fullName";
    else if (!phoneRes.valid) firstInvalidId = "phone";
    else if (!wingRes.valid) firstInvalidId = "wing";
    else if (!flatRes.valid) firstInvalidId = "flat";
    else if (!prevSeasonRes.valid) firstInvalidId = "prevSeason-yes";
    else if (!franchiseRes.valid) firstInvalidId = "prevFranchise";
    else if (!captaincyRes.valid) firstInvalidId = "captaincy-yes";

    if (firstInvalidId) {
      var target = $(firstInvalidId);
      if (target) target.focus();
      showAlert("Please check your details", "Fix the highlighted fields before continuing to payment.");
      return;
    }

    state.draft.fullName = fullNameRes.value;
    state.draft.phone = phoneRes.value;
    state.draft.wing = wingRes.value;
    state.draft.flat = flatRes.value;
    state.draft.prevSeason = prevSeasonRes.value;
    state.draft.prevFranchise = franchiseRes.value;
    state.draft.captaincy = captaincyRes.value;

    $("phone").value = phoneRes.value;
    $("flat").value = flatRes.value;

    $("pay-summary-name").textContent = state.draft.fullName;
    $("pay-summary-phone").textContent = "+91 " + state.draft.phone;
    $("pay-summary-flat").textContent = state.draft.wing + " / " + state.draft.flat;

    navigateTo("payment");
  }

  // -------------------- Step 2: Payment & Submission --------------------
  function onPaymentFormSubmit(event) {
    event.preventDefault();
    clearAlert();

    if (state.isSubmitting) return;

    var upiRes = V.validateUpiRef($("upiRef").value);
    setFieldError("upiRef", upiRes.error);
    if (!upiRes.valid) {
      $("upiRef").focus();
      return;
    }

    state.draft.upiRef = upiRes.value;
    $("upiRef").value = upiRes.value;

    if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL.indexOf("https://script.google.com/") !== 0) {
      showAlert(
        "Backend URL Not Set Yet",
        "The Google Apps Script Web App URL has not been added to js/config.js yet. Once deployed, paste the /exec URL there.",
        "warning"
      );
      return;
    }

    var payload = {
      fullName: state.draft.fullName,
      phone: state.draft.phone,
      wing: state.draft.wing,
      flat: state.draft.flat,
      prevSeason: state.draft.prevSeason,
      prevFranchise: state.draft.prevFranchise,
      captaincy: state.draft.captaincy,
      upiRef: state.draft.upiRef
    };

    submitWithRetry(payload, 0);
  }

  function setSubmitting(loading, statusMsg) {
    state.isSubmitting = loading;
    var btn = $("btn-submit-registration");
    var label = btn.querySelector(".btn-label");
    var spinner = btn.querySelector(".btn-spinner");
    var backBtn = $("btn-back-register");
    var statusText = $("submit-status-text");

    btn.disabled = loading;
    backBtn.disabled = loading;
    spinner.hidden = !loading;
    label.textContent = loading ? "Submitting..." : "Submit Registration";

    if (statusMsg) {
      statusText.textContent = statusMsg;
      statusText.hidden = false;
    } else {
      statusText.hidden = true;
    }
  }

  function submitWithRetry(payload, attempt) {
    setSubmitting(
      true,
      attempt === 0
        ? "Securely saving your registration. Please do not close this page..."
        : "Connection was slow. Retrying automatically (" + attempt + "/" + CONFIG.MAX_RETRIES + ")..."
    );

    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timerId = setTimeout(function () {
      if (controller) controller.abort();
    }, CONFIG.REQUEST_TIMEOUT_MS);

    fetch(CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) {
        clearTimeout(timerId);
        if (!response.ok) throw new Error("Server returned HTTP " + response.status);
        return response.text();
      })
      .then(function (rawText) {
        var result;
        try {
          result = JSON.parse(rawText);
        } catch (parseErr) {
          throw new Error("Unexpected response from server.");
        }

        if (result && result.ok) {
          setSubmitting(false, "");
          renderSuccess(result);
          return;
        }

        setSubmitting(false, "");
        var msg = (result && result.message) || "Registration could not be completed. Please review your details.";
        var title = "Registration Not Completed";
        if (result && result.code === "DUPLICATE_PHONE") title = "Already Registered";
        else if (result && result.code === "DUPLICATE_UTR") title = "Duplicate UPI Reference";
        else if (result && result.code === "SERVER_BUSY") title = "Server Busy — Please Retry";
        showAlert(title, msg, result && result.code === "SERVER_BUSY" ? "warning" : "error");
      })
      .catch(function (err) {
        clearTimeout(timerId);
        if (attempt < CONFIG.MAX_RETRIES) {
          setTimeout(function () { submitWithRetry(payload, attempt + 1); }, 1200);
          return;
        }
        setSubmitting(false, "");
        var isTimeout = err && err.name === "AbortError";
        showAlert(
          isTimeout ? "Request Timed Out" : "Network Error",
          "Could not reach the registration server. Your details are still saved here—please check your internet and tap Submit Registration again.",
          "warning"
        );
      });
  }

  // -------------------- Step 3: Success & WhatsApp Handoff --------------------
  function renderSuccess(result) {
    state.confirmation = {
      registrationId: result.registrationId || "RCT5-PENDING",
      fullName: result.playerName || state.draft.fullName,
      phone: result.phone || state.draft.phone,
      wing: result.wing || state.draft.wing,
      flat: result.flat || state.draft.flat,
      upiRef: result.upiRef || state.draft.upiRef,
      paymentStatus: result.paymentStatus || "Pending Verification",
      fee: result.fee || CONFIG.REGISTRATION_FEE
    };

    var c = state.confirmation;
    $("success-reg-id").textContent = c.registrationId;
    $("success-name").textContent = c.fullName;
    $("success-phone").textContent = "+91 " + c.phone;
    $("success-flat").textContent = c.wing + " / " + c.flat;
    $("success-utr").textContent = c.upiRef;
    $("success-payment-status").textContent = c.paymentStatus;

    var waUrl = buildWhatsAppUrl(c);
    var waBtn = $("btn-whatsapp");
    if (waUrl) {
      waBtn.href = waUrl;
      waBtn.hidden = false;
    }

    navigateTo("success");

    if (waUrl) {
      setTimeout(function () {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }, 900);
    }
  }

  function buildWhatsAppUrl(c) {
    var num = String(CONFIG.ORGANISER_WHATSAPP_NUMBER || "").replace(/\D+/g, "");
    if (!/^\d{10,15}$/.test(num)) return "";

    var message = [
      "Hi Sagar, my RCT Season 5 registration and payment of ₹" + c.fee + " are done! Sharing my payment screenshot below for verification.",
      "",
      "Registration ID: " + c.registrationId,
      "Name: " + c.fullName,
      "Mobile: +91 " + c.phone,
      "Wing / Flat: " + c.wing + " / " + c.flat,
      "UPI ID Paid To: " + CONFIG.UPI_ID,
      "UPI Ref / UTR: " + c.upiRef,
      "Status: " + c.paymentStatus
    ].join("\n");

    return "https://wa.me/" + num + "?text=" + encodeURIComponent(message);
  }

  function copyText(text, feedbackEl, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        feedbackEl.textContent = successMsg;
        setTimeout(function () { feedbackEl.textContent = ""; }, 2800);
      }).catch(function () {
        fallbackCopy(text, feedbackEl, successMsg);
      });
    } else {
      fallbackCopy(text, feedbackEl, successMsg);
    }
  }

  function fallbackCopy(text, feedbackEl, successMsg) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      feedbackEl.textContent = successMsg;
    } catch (e) {
      feedbackEl.textContent = "Please copy manually: " + text;
    }
    document.body.removeChild(ta);
    setTimeout(function () { feedbackEl.textContent = ""; }, 2800);
  }

  function resetPortal() {
    clearAlert();
    $("registration-form").reset();
    $("payment-form").reset();
    updateFranchiseVisibility();
    state.draft = {
      fullName: "",
      phone: "",
      wing: "",
      flat: "",
      prevSeason: "",
      prevFranchise: "N/A",
      captaincy: "",
      upiRef: ""
    };
    state.confirmation = null;
    navigateTo("welcome");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
