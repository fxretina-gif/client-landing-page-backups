/* Lure'ay — interactions */
(function () {
  "use strict";

  // ----- Lead webhook (Albato) -----
  // All form submissions are POSTed here, then the user is sent to thank-you.html
  var WEBHOOK_URL = "about:blank";

  // Footer year
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sticky header shadow
  var header = document.getElementById("header");
  var onScroll = function () { if (header) header.classList.toggle("scrolled", window.scrollY > 8); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Reveal on scroll
  var revealEls = document.querySelectorAll(
    ".section-head, .service-card, .treatment-card, .why-item, .review, .about-img, .about-copy, .hero-copy, .lead-form, .faq-item, .reviews-badge"
  );
  revealEls.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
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
    modal.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    var first = modal.querySelector("input, select, textarea");
    if (first) setTimeout(function () { first.focus(); }, 60);
  }
  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll(".js-book").forEach(function (b) { b.addEventListener("click", openModal); });
  if (modal) {
    var closeBtn = document.getElementById("modalClose");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !modal.hidden) closeModal(); });
  }

  // ----- Lead forms (hero inline + popup) -----
  document.querySelectorAll(".lead-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = Object.fromEntries(new FormData(form).entries());
      var payload = {
        name: data.name || "",
        phone: data.phone || "",
        service: data.service || "",
        Page_URL: window.location.href
      };

      var submitBtn = form.querySelector("button[type=submit]");
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }

      var done = function () { window.location.href = "thank-you.html"; };

      if (WEBHOOK_URL) {
        fetch(WEBHOOK_URL, { method: "POST", mode: "no-cors", keepalive: true, body: new URLSearchParams(payload) })
          .catch(function (err) { console.error("Webhook error:", err); })
          .finally(done);
      } else {
        console.log("Lead captured (no webhook set):", payload);
        done();
      }
    });
  });
})();
