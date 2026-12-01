(() => {
  'use strict';
  const form = document.querySelector('form');
  const status = document.querySelector('.form-status');
  const submit = form?.querySelector('[type=submit]');
  let sending = false;
  document.querySelectorAll('.reel-player').forEach(player => {
    const video = player.querySelector('video');
    const button = player.querySelector('.video-play');
    button?.addEventListener('click', async () => {
      document.querySelectorAll('video').forEach(other => { if (other !== video) other.pause(); });
      video.controls = true;
      if (!video.getAttribute('src')) video.src = video.dataset.video;
      try { await video.play(); player.classList.add('is-playing'); }
      catch { button.querySelector('span').textContent = '▶'; button.setAttribute('aria-label','Play video'); }
    });
    video?.addEventListener('play', () => {
      player.classList.add('is-playing');
      document.querySelectorAll('video').forEach(other => { if (other !== video) other.pause(); });
    });
    video?.addEventListener('ended', () => player.classList.remove('is-playing'));
  });
  document.querySelectorAll('[data-treatment]').forEach(button => button.addEventListener('click', () => {
    const field = form.elements.Treatment;
    if ([...field.options].some(option => option.value === button.dataset.treatment)) field.value = button.dataset.treatment;
    document.querySelector('#consultation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
    setTimeout(() => form.elements.Name.focus({preventScroll:true}), 400);
  }));
  document.querySelectorAll('[data-privacy]').forEach(button => button.addEventListener('click', () => document.querySelector('#privacy').showModal()));
  document.querySelector('[data-close-privacy]')?.addEventListener('click', () => document.querySelector('#privacy').close());
  document.querySelector('#privacy')?.addEventListener('click', event => { if (event.target === event.currentTarget) { const r = event.currentTarget.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) event.currentTarget.close(); } });
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending) return;
    status.className = 'form-status'; status.textContent = '';
    const Name = form.elements.Name.value.trim().replace(/\s+/g,' ');
    let Phone = form.elements.Phone.value.trim().replace(/[\s()+-]/g,'');
    if(Phone.length===12&&Phone.startsWith('91'))Phone=Phone.slice(2);
    const Treatment = form.elements.Treatment.value;
    if (Name.length < 2 || Name.length > 80 || !/\p{L}/u.test(Name)) { status.textContent = 'Please enter your full name.'; form.elements.Name.focus(); return; }
    if (!/^[6-9]\d{9}$/.test(Phone)) { status.textContent = 'Please enter a valid 10-digit Indian mobile number.'; form.elements.Phone.focus(); return; }
    if (!Treatment) { status.textContent = 'Please select the treatment you are interested in.'; form.elements.Treatment.focus(); return; }
    sending = true; submit.disabled = true; submit.textContent = 'Sending your enquiry…';
    const pageURL = new URL(location.href); pageURL.hash = '';
    const payload = {Name,Phone,Treatment,Page_url:pageURL.href};
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(),23000);
    try {
      const response = await fetch('/api/lead?page=' + encodeURIComponent(document.body.dataset.page), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
      const data = await response.json();
      if (!response.ok || data.ok !== true) throw new Error('Submission not confirmed');
      if (document.body.dataset.page === 'iv-drip') {
        form.reset(); submit.textContent = 'Enquiry sent';
        location.assign('/iv-drip/thank-you' + location.search);
        return;
      }
      status.className = 'form-status success';
      status.textContent = 'Thank you. Your enquiry has been sent. The White Coat Atelier team will contact you to discuss your consultation.';
      form.reset(); submit.textContent = 'Enquiry sent';
      status.scrollIntoView({behavior:'smooth',block:'nearest'});
    } catch (error) {
      status.textContent = error.name === 'AbortError' ? 'We could not confirm your enquiry. Please call or WhatsApp the team before sending again.' : 'Your enquiry could not be confirmed. Please try again or call the team.';
      submit.disabled = false; submit.textContent = 'Request a consultation';
    } finally { clearTimeout(timer); sending = false; }
  });
})();
