(function () {
  'use strict';
  var config = window.MELASMA_CONFIG || {endpoint: '', phone: '919718009271'};
  var overlay = document.getElementById('booking-modal');
  var dialog = overlay.querySelector('.modal-box');
  var previousFocus = null;
  var oldOverflow = '';
  function openModal(event) {
    previousFocus = event.currentTarget;
    oldOverflow = document.body.style.overflow;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () {dialog.querySelector('input:not([type="hidden"])').focus();});
  }
  function closeModal() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = oldOverflow;
    if (previousFocus) previousFocus.focus();
  }
  document.querySelectorAll('[data-book]').forEach(function (button) {button.addEventListener('click', openModal);});
  overlay.querySelector('.modal-close').addEventListener('click', closeModal);
  overlay.addEventListener('click', function (event) {if (event.target === overlay) closeModal();});
  document.addEventListener('keydown', function (event) {
    if (!overlay.classList.contains('open')) return;
    if (event.key === 'Escape') {event.preventDefault(); closeModal();}
    if (event.key === 'Tab') {
      var focusable = Array.from(dialog.querySelectorAll('button,a[href],input:not([type="hidden"]),select,textarea,summary')).filter(function (el) {return !el.disabled && el.getClientRects().length;});
      var first = focusable[0], last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last.focus();}
      else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first.focus();}
    }
  });
  document.querySelectorAll('.melasma-form').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var urlInput = form.elements.namedItem('URL');
    var phoneInput = form.elements.namedItem('Number');
    urlInput.value = window.location.href;
    phoneInput.addEventListener('input', function () {phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);});
    var button = form.querySelector('[type="submit"]');
    if (config.endpoint) {
      button.replaceChildren(document.createTextNode('Request Consultation '), document.querySelector('.m-hero [data-book] svg').cloneNode(true));
      form.querySelector('.form-note').textContent = 'Your details are shared with the clinic.';
    }
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (form.dataset.sending === '1' || !form.reportValidity()) return;
      var payload = {
        URL: window.location.href,
        Name: form.elements.namedItem('Name').value.trim(),
        Number: '+91' + phoneInput.value.trim(),
        'Your Concern': form.elements.namedItem('Your Concern').value
      };
      urlInput.value = payload.URL;
      if (!config.endpoint) {
        var message = 'Hi DermaRoots, I would like to request a melasma consultation.\n\nName: ' + payload.Name + '\nNumber: ' + payload.Number + '\nConcern: ' + payload['Your Concern'];
        message += '\nPage: ' + payload.URL;
        var link = 'https://wa.me/' + config.phone + '?text=' + encodeURIComponent(message);
        window.open(link, '_blank', 'noopener');
        status.textContent = 'Your details are ready in WhatsApp. Send the message there to request your appointment.';
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({event: 'contact_click', contact_type: 'whatsapp_form', treatment: 'melasma', form_location: form.dataset.form});
        return;
      }
      var original = button.innerHTML;
      form.dataset.sending = '1'; button.disabled = true; button.textContent = 'Sending…'; status.textContent = '';
      fetch(config.endpoint, {method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)})
        .then(function (response) {return response.json().then(function (data) {if (!response.ok || !data.ok) throw new Error(data.message || 'Please try again or call the clinic.'); return data;});})
        .then(function (data) {status.style.color = '#197442'; status.textContent = data.message || 'Your request has been received. The clinic team will contact you.'; button.textContent = 'Request Sent'; window.dataLayer = window.dataLayer || []; window.dataLayer.push({event: 'generate_lead', treatment: 'melasma', form_location: form.dataset.form}); window.location.assign('thank-you/');})
        .catch(function (error) {button.disabled = false; button.innerHTML = original; status.style.color = '#b42318'; status.textContent = error.message;})
        .finally(function () {form.dataset.sending = '0';});
    });
  });
})();
