(function(){
 'use strict';
 const config=JSON.parse(document.getElementById('funnel-config').textContent),Core=window.PDMFunnelCore;
 const stage=document.getElementById('stage'),back=document.getElementById('back'),progress=document.getElementById('progress'),fill=document.getElementById('progress-fill'),stepCount=document.getElementById('step-count'),dock=document.getElementById('question-dock');
 const storageKey='pdm_typeform_v2_'+config.slug;let saved=null;try{saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');}catch(error){}
 const flow=Core.createFlow(config,saved),state=flow.state;let timer=0,version=0,selected=[],redirecting=false;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
 const check='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
 const lock='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>';
 function event(name,data={}){if(!config.live)return;window.dataLayer=window.dataLayer||[];window.dataLayer.push({event:name,funnel_format:'typeform',...data});}
 function save(){try{sessionStorage.setItem(storageKey,JSON.stringify(flow.snapshot()));return true;}catch(error){return false;}}
 function error(message){const el=document.getElementById('form-error');if(el){el.textContent=message;el.hidden=!message;}const input=document.getElementById('answer');if(input){input.setAttribute('aria-invalid',message?'true':'false');if(message)input.focus();}}
 function privacy(){return '<p class="privacy">'+lock+'<span>आपकी privacy ज़रूरी है। Details consultation और follow-up के लिए ली जाती हैं। <a href="'+esc(config.privacyUrl)+'" target="_blank" rel="noopener">Privacy Policy</a></span></p>';}
 function media(item){return '<figure class="step-art"><img src="'+esc(item.src)+'" width="400" height="300" alt="'+esc(item.alt)+'" decoding="async"><figcaption>'+esc(item.caption)+'<small>'+(item.kind==='photo'?'AI-generated सांकेतिक photo':'सांकेतिक चित्र')+'</small></figcaption></figure>';}
 function intro(){return '<section class="screen intro" aria-labelledby="question"><div class="wrap"><span class="topic">PDM · '+esc(config.displayName)+' CONSULTATION</span><figure class="intro-art"><img src="'+esc(config.introMedia.src)+'" alt="'+esc(config.introMedia.alt)+'" width="240" height="160"></figure><h1 id="question" tabindex="-1">'+config.introTitle+'</h1><p class="sub">'+esc(config.introBody)+'</p><div class="chips"><span>10 आसान सवाल</span><span>Doctor Consultation</span><span>आपके case के हिसाब से</span></div><div class="actions"><button class="btn primary" id="start">अपनी परेशानी बताएँ '+arrow+'</button><span class="keyboard">Enter दबाएँ ↵</span></div><div class="doctor-note"><img src="assets/doctor.png" width="48" height="48" loading="lazy" alt="Dr. Ritu Choudhary"><div><b>आपकी बात, Doctor के साथ</b><span>अपनी परेशानी, पुरानी reports और medicines पर बात करें।</span></div></div><p class="disclaimer">यह form बीमारी का diagnosis नहीं करता। Doctor की सलाह आपके case और consultation के आधार पर होगी।</p></div></section>';}
 function question(){
  const q=config.questions[state.index],multi=q.type==='multi';let controls='';
  if(q.options){
   selected=Array.isArray(state.answers[q.key])?[...state.answers[q.key]]:[];
   controls='<div class="opts'+(!multi&&q.options.length<=4?' two':'')+'">'+q.options.map((value,i)=>{const on=multi?selected.includes(value):state.answers[q.key]===value;return '<button class="option'+(on?' selected':'')+'" type="button" data-option="'+i+'" aria-pressed="'+(on?'true':'false')+'"><span class="key">'+String.fromCharCode(65+i)+'</span><span class="option-label">'+esc(value)+'</span><span class="tick">'+check+'</span></button>';}).join('')+'</div>';
   controls+=multi?'':'<p class="choice-hint">एक option चुनें—अगला सवाल खुल जाएगा।</p>';
  }else{
   const isPhone=q.type==='phone',isLong=q.type==='long',max=q.max||(q.type==='name'?120:q.type==='city'?100:20);
   const input=isLong?'<textarea id="answer" name="'+q.key+'" rows="4" maxlength="'+max+'" placeholder="'+esc(q.placeholder)+'" aria-describedby="question-hint form-error" required>'+esc(state.answers[q.key]||'')+'</textarea>':'<div class="input-line '+(q.type==='short'?'compact-answer':'')+'">'+(isPhone?'<span class="dial-code">+91</span>':'')+'<input id="answer" name="'+q.key+'" type="'+(isPhone?'tel':'text')+'" '+(isPhone?'inputmode="tel"':'')+' autocomplete="'+(isPhone?'tel-national':q.type==='name'?'name':q.type==='city'?'address-level2':'off')+'" maxlength="'+max+'" placeholder="'+esc(q.placeholder||'अपना जवाब लिखें')+'" value="'+esc(state.answers[q.key]||'')+'" aria-describedby="question-hint form-error" required></div>';
   controls='<form id="step-form" novalidate><label class="answer-label" for="answer">'+esc(q.label)+'</label>'+input+'</form>';
  }
  const hint=q.hint||(multi?'एक से ज़्यादा जवाब चुन सकते हैं। जो बातें आप पर लागू होती हैं, उन्हें चुनें।':'अपने हिसाब से सही जवाब चुनें।');
  return '<section class="screen step-screen" aria-labelledby="question"><div class="step-grid">'+media(q.media)+'<div class="question-content"><p class="qnum">सवाल '+(state.index+1)+' / '+config.questions.length+'</p><h2 id="question" tabindex="-1">'+esc(q.paidQuestion||q.q)+'</h2><p class="sub" id="question-hint">'+esc(hint)+'</p>'+controls+'<p class="error" id="form-error" role="alert" hidden></p>'+(q.type==='phone'?privacy():'')+'</div></div></section>';
 }
 function questionActions(){const q=config.questions[state.index];if(q.type==='multi')return '<div class="multi-actions"><p id="selection-count" class="choice-hint" aria-live="polite">'+selected.length+' option चुने</p><button class="btn primary" id="multi-next" type="button">आगे बढ़ें '+arrow+'</button></div>';return '<div class="actions"><span class="keyboard">'+(q.type==='long'?'नई line के लिए Enter':'Enter दबाएँ ↵')+'</span><button class="btn primary" id="text-next" type="submit" form="step-form">'+(state.index===config.questions.length-1?'Consultation Request भेजें':'आगे बढ़ें')+' '+arrow+'</button></div>';}
 function submitting(){return '<section class="screen submitting" aria-labelledby="question"><div class="wrap"><span class="submit-spinner" aria-hidden="true"></span><h2 id="question" tabindex="-1">आपकी request भेज रहे हैं…</h2><p class="sub" role="status">बस एक पल रुकें। Confirmation मिलते ही अगला page खुल जाएगा।</p></div></section>';}
 function redirectThankYou(){
  if(redirecting)return;const receipt={condition:config.slug,mode:config.live?'live':'preview',leadId:state.leadId,requestId:state.requestId,submittedAt:Date.now(),tracked:false};
  try{sessionStorage.setItem('pdm_typeform_receipt_'+config.slug,JSON.stringify(receipt));}
  catch(problem){dock.hidden=true;dock.innerHTML='';back.hidden=true;stage.innerHTML='<section class="screen"><div class="wrap"><h2>अगला page खोलने के लिए browser storage allow करें।</h2><p class="sub">आपकी request दोबारा नहीं भेजी जाएगी। Storage allow करने के बाद नीचे दबाएँ।</p><button class="btn primary" id="retry-thankyou">Thank-you page खोलें '+arrow+'</button></div></section>';document.getElementById('retry-thankyou').addEventListener('click',redirectThankYou);return;}
  const target=new URL(config.thankYouPath||'thank-you/',location.href);if(target.origin!==new URL(location.href).origin)throw new Error('Invalid thank-you origin');dock.hidden=true;dock.innerHTML='';back.hidden=true;redirecting=true;location.assign(target.href);
 }
 function advance(value){const result=flow.answer(value);if(!result.ok){error(result.message);return;}save();if(state.phase==='ready'){if(config.live)return submit();flow.previewComplete();return redirectThankYou();}render();}
 function render(){
  clearTimeout(timer);version++;if(state.phase==='complete'||state.phase==='preview_complete'){redirectThankYou();return;}
  stage.innerHTML=state.phase==='intro'?intro():state.phase==='question'?question():submitting();stage.scrollTop=0;
  const q=state.phase==='question'?config.questions[state.index]:null,hasDock=!!(q&&(q.type==='multi'||!q.options));dock.hidden=!hasDock;dock.innerHTML=hasDock?questionActions():'';back.hidden=state.phase!=='question';back.disabled=state.sending;progress.hidden=state.phase==='intro';const percentage=state.phase==='question'?Math.round(state.index/config.questions.length*100):100;fill.style.width=percentage+'%';progress.setAttribute('aria-valuenow',percentage);stepCount.textContent=q?(state.index+1)+' / '+config.questions.length:'';
  document.getElementById('start')?.addEventListener('click',()=>{flow.start();event('pdm_typeform_start');render();});
  stage.querySelectorAll('[data-option]').forEach(button=>button.addEventListener('click',()=>{
   const current=config.questions[state.index],value=current.options[Number(button.dataset.option)];if(current.type==='multi'){selected=selected.includes(value)?selected.filter(item=>item!==value):[...selected,value];stage.querySelectorAll('[data-option]').forEach(option=>{const on=selected.includes(current.options[Number(option.dataset.option)]);option.classList.toggle('selected',on);option.setAttribute('aria-pressed',on?'true':'false');});document.getElementById('selection-count').textContent=selected.length+' option चुने';error('');}
   else{clearTimeout(timer);const currentVersion=version;stage.querySelectorAll('[data-option]').forEach(option=>{option.classList.toggle('selected',option===button);option.setAttribute('aria-pressed',option===button?'true':'false');});timer=setTimeout(()=>{if(currentVersion===version)advance(value);},220);}
  }));
  document.getElementById('multi-next')?.addEventListener('click',()=>advance(selected));
  const sendAnswer=e=>{e.preventDefault();if(state.phase!=='question'||state.sending)return;const input=document.getElementById('answer');if(input)advance(input.value);};
  document.getElementById('step-form')?.addEventListener('submit',sendAnswer);document.getElementById('answer')?.addEventListener('input',()=>error(''));
  document.getElementById('text-next')?.addEventListener('click',sendAnswer);
  if(q)event('pdm_typeform_step',{step_index:state.index+1});
  requestAnimationFrame(()=>{const input=document.getElementById('answer');if(input&&matchMedia('(pointer:fine)').matches)input.focus();else document.getElementById('question')?.focus({preventScroll:true});});
 }
 function cookie(name){try{const part=document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='));return part?decodeURIComponent(part.slice(name.length+1)):'';}catch(error){return '';}}
 function requestId(){return window.crypto?.randomUUID?window.crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);}
 async function submit(){
  if(!config.live||state.sending||state.saved)return;if(!flow.begin(requestId()))return;if(!save()){flow.fail();render();error('Request भेजने के लिए browser storage allow करें और फिर कोशिश करें।');return;}render();
  try{const attribution={Fbc:cookie('_fbc'),Fbp:cookie('_fbp')};if(!attribution.Fbc){const id=new URL(location.href).searchParams.get('fbclid');if(id)attribution.Fbc='fb.1.'+Date.now()+'.'+id;}
   const payload=Core.makePayload(config,state.answers,location.href,state.requestId,attribution);payload.Attribution=window.PDMAttribution?window.PDMAttribution.get():null;const response=await fetch(config.endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});let result;try{result=await response.json();}catch(problem){throw new Error('Request की confirmation नहीं मिली। इसी page से फिर कोशिश करें।');}
   const confirmation=result.submission_id||result.lead_id;if(!response.ok||!result.ok||!confirmation)throw new Error(result.message||'Request भेजने में परेशानी हुई। कृपया फिर कोशिश करें।');flow.succeed(confirmation);save();event('pdm_typeform_request_saved');render();
  }catch(problem){flow.fail();save();render();error(problem.message||'Network problem है। कृपया फिर कोशिश करें।');}
 }
 back.addEventListener('click',()=>{flow.back();render();});
 document.addEventListener('keydown',e=>{if(e.isComposing||e.metaKey||e.ctrlKey||e.altKey||state.sending)return;if(e.key==='Enter'&&state.phase==='intro'&&e.target.tagName!=='A'&&e.target.tagName!=='BUTTON'){e.preventDefault();document.getElementById('start').click();}if(state.phase==='question'&&!document.getElementById('answer')&&/^[a-z1-9]$/i.test(e.key)){const index=/[1-9]/.test(e.key)?Number(e.key)-1:e.key.toUpperCase().charCodeAt(0)-65,button=stage.querySelector('[data-option="'+index+'"]');if(button){e.preventDefault();button.click();}}});
 render();
})();
