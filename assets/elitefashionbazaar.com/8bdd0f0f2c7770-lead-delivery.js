(function(root){
 'use strict';
 root.EFBLeadDelivery={send:async function(url,payload){
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url||''))throw new Error('Registration is temporarily unavailable. Please try again shortly.');
  const response=await fetch(url,{method:'POST',body:new URLSearchParams({payload:JSON.stringify(payload)}),redirect:'follow'});
  const result=await response.json();
  if(!response.ok||!result.ok)throw new Error(result.message||'Please try again.');
  return result;
 }};
})(window);
