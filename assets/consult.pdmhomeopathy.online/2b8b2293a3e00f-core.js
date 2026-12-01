(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PDMFunnelCore=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const schemaVersion='pdf-20261015-no-photo-v3';
 const fields=config=>config.questions.map(q=>q.key);
 function normalizePhone(value){let digits=String(value||'').replace(/\D/g,'');if(digits.length===12&&digits.startsWith('91'))digits=digits.slice(2);if(digits.length===11&&digits.startsWith('0'))digits=digits.slice(1);return digits;}
 function tidy(value){return String(value||'').trim().replace(/\s+/g,' ');}
 function validate(config,key,raw){
  const q=config.questions.find(q=>q.key===key);let value=tidy(raw),message='';
  if(!q)return {ok:false,value:'',message:'यह सवाल उपलब्ध नहीं है।'};
  if(q.type==='multi'){
   if(!Array.isArray(raw)||!raw.length||raw.some(item=>typeof item!=='string'||!q.options.includes(item)))message='आगे बढ़ने के लिए कम-से-कम एक option चुनें।';
   value=message?[]:q.options.filter(option=>raw.includes(option));
  }else if(q.type==='choice'&&!q.options.includes(value))message='आगे बढ़ने के लिए एक option चुनें।';
  else if(key==='name'&&(value.length<2||value.length>120||!/[A-Za-z\u0900-\u097f]/.test(value)))message='कृपया अपना सही नाम लिखें।';
  else if(key==='city'&&(value.length<2||value.length>100||!/[A-Za-z\u0900-\u097f]/.test(value)))message='कृपया अपने शहर का नाम लिखें।';
  else if(key==='phone'){value=normalizePhone(raw);if(!/^[6-9]\d{9}$/.test(value))message='अपना सही 10-digit mobile number लिखें।';}
  else if(q.type==='short'||q.type==='long'){
   value=String(raw||'').trim().replace(/\r\n/g,'\n');if(value.length<2||value.length>(q.max||500)||/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(value))message='कृपया 2 से '+(q.max||500)+' अक्षरों में अपना जवाब लिखें।';
  }
  return {ok:!message,value,message};
 }
 function validateAll(config,answers){const errors={};for(const key of fields(config)){const result=validate(config,key,answers[key]);if(!result.ok)errors[key]=result.message;}return {ok:Object.keys(errors).length===0,errors};}
 function makePayload(config,answers,pageUrl,requestId,attribution={}){
  if(!validateAll(config,answers).ok)throw new Error('कृपया सभी सवालों के जवाब दें।');
  const page=new URL(pageUrl);if(page.protocol!=='https:')throw new Error('Secure page URL required');
  if(!/^[a-zA-Z0-9_-]{16,80}$/.test(requestId))throw new Error('Invalid request ID');
  // Legacy false flags keep the existing private Albato mapping compatible. No file is collected.
  return {Name:tidy(answers.name),Number:'+91'+normalizePhone(answers.phone),City:tidy(answers.city),Disease_Main_Symptoms:answers.disease_main_symptoms.join(', '),Duration:answers.duration,Current_Treatment:answers.current_treatment||answers.previous_treatments,Triggers:answers.triggers||[],Affected_Areas:answers.affected_areas||[],Frequency:answers.frequency||'',Previous_Treatments:answers.previous_treatments,Daily_Impact:answers.daily_impact,Consultation_Time:answers.consultation_time,Answers:{...answers},Photo_Selected:false,Photo_Uploaded:false,Page_URL:pageUrl,request_id:requestId,Fbc:attribution.Fbc||'',Fbp:attribution.Fbp||''};
 }
 function createFlow(config,saved){
  const order=fields(config),validSaved=saved&&saved.schemaVersion===schemaVersion&&Date.now()-Number(saved.updated_at)<1800000&&saved.condition===config.slug;
  const state={phase:'intro',index:0,answers:{},sending:false,saved:false,leadId:null,requestId:null,updated_at:Date.now()};
  if(validSaved){for(const key of order){const result=validate(config,key,saved.answers?.[key]);if(result.ok)state.answers[key]=result.value;}state.requestId=/^[a-zA-Z0-9_-]{16,80}$/.test(saved.requestId||'')?saved.requestId:null;if(saved.saved&&saved.leadId&&validateAll(config,state.answers).ok){state.phase='complete';state.saved=true;state.leadId=saved.leadId;}}
  return {
   state,
   start(){if(state.saved)return;state.phase='question';state.index=0;},
   answer(raw){if(state.phase!=='question'||state.sending)return {ok:false,message:'कृपया थोड़ी देर रुकें।'};const key=order[state.index],result=validate(config,key,raw);if(!result.ok)return result;if(JSON.stringify(state.answers[key])!==JSON.stringify(result.value))state.requestId=null;state.answers[key]=result.value;state.updated_at=Date.now();if(state.index===order.length-1)state.phase='ready';else state.index++;return result;},
   back(){if(state.sending||state.saved)return;if(state.phase==='ready'||state.phase==='preview_complete'){state.phase='question';state.index=order.length-1;}else if(state.phase==='question'&&state.index>0)state.index--;else state.phase='intro';},
   previewComplete(){if(state.phase==='ready'&&!config.live)state.phase='preview_complete';},
   begin(id){if(state.phase!=='ready'||state.sending||state.saved||!validateAll(config,state.answers).ok)return false;state.requestId=state.requestId||id;state.sending=true;state.phase='submitting';return true;},
   fail(){if(state.saved)return;state.sending=false;state.phase='question';state.index=order.length-1;},
   succeed(leadId){if(!state.sending||!leadId)throw new Error('A confirmed submission is required');state.sending=false;state.saved=true;state.leadId=leadId;state.phase='complete';state.updated_at=Date.now();},
   snapshot(){return {schemaVersion,condition:config.slug,answers:{...state.answers},requestId:state.requestId,saved:state.saved,leadId:state.leadId,updated_at:state.updated_at};}
  };
 }
 return {schemaVersion,fields,normalizePhone,validate,validateAll,makePayload,createFlow};
});
