(function () {
  'use strict';
  var form = document.getElementById('heroForm');
  if (!form) return;
  var media = window.matchMedia('(max-width:768px)');
  var name = form.querySelector('[name="name"]');
  var phone = form.querySelector('[name="phone"]');
  var service = form.querySelector('[name="service"]');
  var attributes = [name, phone, service].map(function (field) {
    return {field:field, required:field.hasAttribute('required')};
  });
  var hadService = service.classList.contains('service');
  function prepare() {
    attributes.forEach(function (item) {
      if (media.matches) item.field.required = true;
      else if (!item.required) item.field.removeAttribute('required');
    });
    if (media.matches) service.classList.add('service');
    else if (!hadService) service.classList.remove('service');
  }
  prepare();
  media.addEventListener('change',prepare);
  // The mobile form uses native validation; retain the desktop validation code.
  form.addEventListener('keyup',function(event){if(media.matches)event.stopPropagation();},true);
  phone.addEventListener('input',function(){
    if(media.matches)phone.value=phone.value.replace(/\D/g,'').slice(0,10);
  });
  form.addEventListener('submit',async function(event){
    if(!media.matches)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(!form.reportValidity()||form.dataset.mobileSending==='true')return;
    if(name.value.trim().length<2){
      name.setCustomValidity('Please enter your full name.');
      name.reportValidity();
      name.addEventListener('input',function(){name.setCustomValidity('');},{once:true});
      return;
    }
    var params=new URLSearchParams(location.search);
    var data={name:name.value.trim(),phone:phone.value,service:service.value,
      utm_source:params.get('utm_source')||'',gclid:params.get('gclid')||'',
      fbclid:params.get('fbclid')||'',page_url:location.href};
    var button=form.querySelector('.submitbtn');
    var status=form.querySelector('.m-form-status');
    form.dataset.mobileSending='true';
    button.disabled=true;
    status.textContent='';
    try{
      var response=await fetch(WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      if(!response.ok)throw new Error('Submission failed');
      fetch(TELECRM_URL,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+TELECRM_TOKEN},
        body:JSON.stringify({fields:{identifier_1:'LP-91'+data.phone,assignee:'websitefxretina91@gmail.com',
          name:data.name,phone:'91'+data.phone,service:data.service,'utm-source':data.utm_source,
          gclid:data.gclid,fbclid:data.fbclid,'page-url':data.page_url}}),keepalive:true
      }).catch(function(){});
      location.href='thank-you-page.php';
    }catch(error){
      status.textContent='Please try again, or call +91 9718009271.';
      form.dataset.mobileSending='false';
      button.disabled=false;
    }
  },true);
})();
