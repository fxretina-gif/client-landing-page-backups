(function () {
  'use strict';
  var header = document.querySelector('.site-header');
  function sizeHeader() {
    if (header) document.documentElement.style.setProperty('--site-header-height', header.offsetHeight + 'px');
  }
  sizeHeader();
  if (header && window.ResizeObserver) new ResizeObserver(sizeHeader).observe(header);
  window.addEventListener('resize', sizeHeader);

  document.querySelectorAll('.lead-form').forEach(function (form) {
    var status = document.createElement('p');
    status.className = 'form-status';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    form.appendChild(status);
    var concern = form.elements.namedItem('concern');
    if (concern) concern.required = true;
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (form.dataset.sending === '1') return;
      status.classList.remove('show');
      var nameInput = form.elements.namedItem('name');
      var phoneInput = form.elements.namedItem('phone');
      var name = nameInput ? nameInput.value.trim() : 'Contact request';
      var phone = phoneInput.value.replace(/\D/g, '');
      if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone) || (concern && !concern.value)) {
        status.textContent = 'Please enter your name, a valid 10-digit mobile number and your treatment area.';
        status.classList.add('show');
        if (!name || name.length < 2) nameInput && nameInput.focus();
        else if (!/^[6-9]\d{9}$/.test(phone)) phoneInput.focus();
        else concern && concern.focus();
        return;
      }
      var button = form.querySelector('[type="submit"]');
      var label = button.innerHTML;
      button.disabled = true;
      button.textContent = 'Sending…';
      form.dataset.sending = '1';
      var payload = {
        URL: location.href,
        Name: name,
        Number: '+91' + phone,
        'Which Area Would You Like Treated?': concern ? concern.value : 'Other',
        'Brief Message (optional)': form.elements.namedItem('message') ? form.elements.namedItem('message').value.trim() : ''
      };
      try {
        var response = await fetch('submit.php', {
          method: 'POST', credentials: 'same-origin',
          headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)
        });
        var data = await response.json();
        if (!response.ok || !data.ok) throw new Error(data.message || 'Your request could not be sent. Please try again.');
        try {sessionStorage.setItem('dermaroots_hifu_lead', JSON.stringify({name: name, service: 'hifu', form_variant: form.id}));} catch (e) {}
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({event: 'generate_lead', treatment: 'HIFU', form_location: form.id === 'modalForm' ? 'popup' : 'inline'});
        location.href = 'thank-you.html';
      } catch (error) {
        status.textContent = error.message || 'Please try again or call +91 9718009271.';
        status.classList.add('show');
        form.dataset.sending = '0';
        button.disabled = false;
        button.innerHTML = label;
      }
    });
  });
})();
