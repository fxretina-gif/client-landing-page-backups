/* Shyam Hair Replacement Salon — interactions */
(function () {
  "use strict";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header shadow on scroll
  var header = document.getElementById("header");
  var onScroll = function () {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Reveal-on-scroll for sections, cards and frames
  var revealEls = document.querySelectorAll(
    ".section-head, .service-card, .frame, .hero-copy, .lead-form, .founder-copy, .contact-card"
  );
  revealEls.forEach(function (el) { el.classList.add("reveal"); });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  // ----- Booking popup -----
  var modal = document.getElementById("bookingModal");
  var lastFocus = null;

  function openModal(e) {
    if (e) e.preventDefault();
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    // Reveal-on-scroll never fires for the hidden modal, so force it visible
    modal.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    var firstInput = modal.querySelector("input, textarea");
    if (firstInput) setTimeout(function () { firstInput.focus(); }, 60);
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  // Any element with .js-book opens the popup
  document.querySelectorAll(".js-book").forEach(function (btn) {
    btn.addEventListener("click", openModal);
  });

  if (modal) {
    var closeBtn = document.getElementById("modalClose");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    // Click on the dark backdrop (outside the dialog) closes it
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  // ----- Lead forms (hero inline + popup) -----
  // All submissions are sent to the Albato webhook.
  var WEBHOOK_URL = "about:blank";

  document.querySelectorAll(".lead-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = Object.fromEntries(new FormData(form).entries());
      var payload = {
        name: data.name || "",
        phone: data.phone || "",
        message: data.message || "",
        Page_URL: window.location.href
      };

      var submitBtn = form.querySelector("button[type=submit]");
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

      // Form-encoded + no-cors + keepalive so it delivers even as we redirect away
      fetch(WEBHOOK_URL, {
        method: "POST",
        mode: "no-cors",
        keepalive: true,
        body: new URLSearchParams(payload)
      }).catch(function (err) {
        console.error("Webhook error:", err);
      }).finally(function () {
        // Redirect to the thank-you page after submission
        window.location.href = "thank-you.html";
      });
    });
  });
})();
