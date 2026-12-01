(()=>{'use strict';
 const cfg=JSON.parse(document.querySelector('#page-config').textContent),form=document.querySelector('#consultation-form'),branch=form.elements.branch,concern=form.elements.concern;
 const query=new URLSearchParams(location.search);
 if(cfg.branches.some(x=>x.id===query.get('branch')))branch.value=query.get('branch');
 form.elements.phone.addEventListener('input',e=>e.target.value=e.target.value.replace(/\D/g,'').slice(0,10));
 const scrollToForm=()=>document.querySelector('#consult').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 document.querySelectorAll('[data-concern]').forEach(b=>b.addEventListener('click',()=>{concern.value=b.dataset.concern;scrollToForm();}));
 document.querySelectorAll('[data-branch]').forEach(b=>b.addEventListener('click',()=>{branch.value=b.dataset.branch;scrollToForm();}));
 document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelectorAll('[data-category]').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.category!==b.dataset.filter);}));
 const dialog=document.querySelector('.lightbox');document.querySelectorAll('[data-full]').forEach(b=>b.addEventListener('click',()=>{const img=dialog.querySelector('img');img.src=b.dataset.full;img.alt=b.querySelector('img').alt;dialog.showModal();}));
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 form.addEventListener('submit',async e=>{
  e.preventDefault();const error=document.querySelector('#form-error');error.textContent='';
  const name=form.elements.name.value.trim(),phone=form.elements.phone.value;
  const invalid=(field,message)=>{error.textContent=message;field.focus();};
  if(name.length<2)return invalid(form.elements.name,'Please enter your full name.');
  if(!/^[6-9]\d{9}$/.test(phone))return invalid(form.elements.phone,'Please enter a valid 10-digit Indian mobile number.');
  const clinic=cfg.branches.find(x=>x.id===branch.value);
  if(!clinic)return invalid(branch,'Please choose your preferred clinic.');
  if(!concern.value)return invalid(concern,'Please select your concern.');
  const payload={name,phone,branch:clinic.name,concern:concern.value,message:form.elements.message.value.trim(),page_url:location.href};
  const button=form.querySelector('[type=submit]');
  if(button.disabled)return;
  button.disabled=true;button.textContent='Sending your enquiry…';
  const result=document.querySelector('#form-result');result.hidden=true;
  try{
   const response=await fetch('/api/lead/?page='+encodeURIComponent(cfg.slug),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
   const data=await response.json();
   if(!response.ok||data.ok!==true)throw new Error(data.error||'Your enquiry could not be sent. Please try again or call a clinic.');
   result.replaceChildren();result.hidden=false;
   const text=document.createElement('p');text.textContent='Thank you, '+name+'. Your enquiry has been sent. The Dermaplast team will contact you about your consultation.';result.append(text);
   button.textContent='Enquiry sent';
  }catch(err){error.textContent=err.message||'Your enquiry could not be sent. Please contact the clinic.';button.disabled=false;button.innerHTML='Request a consultation';}
 });
})();
