(function(root){
 'use strict';
 if(root.PDMAttribution)return;
 var key='pdm_ad_attribution_v1',ttl=1800000,memory=null;
 var keys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','source','medium','campaignid','campaign_id','adgroupid','adgroup_id','device','keyword','gclid','gbraid','wbraid','fbclid','gad_source','gad_campaignid'];
 function clean(params){var out={};Object.keys(params||{}).forEach(function(raw){var name=raw.toLowerCase(),value=params[raw];if(keys.indexOf(name)<0||typeof value!=='string')return;value=value.trim();if(!value||value.length>512||/[\x00-\x1f\x7f{}]/.test(value))return;out[name]=value;});return out;}
 function current(){try{var url=new URL(root.location.href),params={};url.searchParams.forEach(function(value,name){if(!Object.prototype.hasOwnProperty.call(params,name))params[name]=value;});return{landing_url:url.href,parameters:clean(params)};}catch(error){return null;}}
 function valid(item){return item&&item.version===1&&typeof item.landing_url==='string'&&item.landing_url.length<=4096&&typeof item.captured_at==='number'&&Date.now()-item.captured_at<ttl&&item.captured_at<=Date.now()+300000&&Object.keys(clean(item.parameters)).length>0;}
 function get(){
  var stored=memory;try{var saved=JSON.parse(root.sessionStorage.getItem(key)||'null');if(valid(saved))stored=saved;}catch(error){}
  if(!valid(stored))stored=null;
  var now=current();
  if(now&&Object.keys(now.parameters).length){
   if(!stored||stored.landing_url!==now.landing_url||JSON.stringify(stored.parameters)!==JSON.stringify(now.parameters))stored={version:1,captured_at:Date.now(),landing_url:now.landing_url,parameters:now.parameters};
  }
  memory=stored;
  if(stored){try{root.sessionStorage.setItem(key,JSON.stringify(stored));}catch(error){}return JSON.parse(JSON.stringify(stored));}
  return null;
 }
 root.PDMAttribution={get:get};get();
})(window);
