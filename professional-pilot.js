/* A pilot request is drafted on-device. No form data is sent by the site. */
(() => {
  'use strict';
  const form=document.querySelector('[data-pilot-form]');
  if(!form)return;
  const draft=document.getElementById('pilot-draft'), body=document.getElementById('pilot-message');
  const email=document.getElementById('pilot-email-link'), status=document.getElementById('pilot-status');
  const fields=[...form.querySelectorAll('[data-pilot-field]')];
  const assigned=document.getElementById('pilot-product');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if(!form.reportValidity())return;
    if(fields.some(el=>el.required&&!el.value.trim())) {
      const field=fields.find(el=>el.required&&!el.value.trim());
      field.value='';field.reportValidity();return;
    }
    const message=fields.map(el=>el.dataset.pilotField+': '+(el.selectedOptions?.[0]?.textContent??el.value).trim()).join('\n');
    body.value=message;
    email.href='mailto:diofamuhelykozosseg@gmail.com?subject='+encodeURIComponent(form.dataset.subject)+'&body='+encodeURIComponent(message);
    draft.hidden=false;status.textContent=form.dataset.prepared;
    email.focus();
  });
  form.addEventListener('input',()=>{
    draft.hidden=true; body.value=''; email.removeAttribute('href'); status.textContent='';
  });
  for(const a of document.querySelectorAll('[data-pilot-select]')){
    a.addEventListener('click',()=>{
      assigned.value=a.dataset.pilotSelect;
      assigned.dispatchEvent(new Event('input',{bubbles:true}));
    });
  }
  form.hidden=false;
})();
