import {initChoices,refreshChoices} from './personal-ui.js?v=9.38';
export function initPersonalWizard(){
 const form=document.querySelector('#personal-form');initChoices(form);
 const old=[...form.querySelectorAll('.personal-section')];
 const photo=old[0];photo.querySelector('legend').remove();
 const brands=old[1].querySelector('.field');const questions=[photo,...photo.querySelectorAll('.field'),brands].filter(Boolean);
 // Each preference is its own slide; the optional photo keeps its consent controls together.
 old[1].remove();
 const actions=form.querySelector(':scope > .actions');
 const progress=document.createElement('div');progress.className='wizard-progress';form.insertBefore(progress,photo);
 questions.forEach((q,i)=>{q.classList.add('wizard-slide');q.dataset.step=i;form.insertBefore(q,actions);});
 actions.insertAdjacentHTML('afterbegin','<button type="button" class="btn" data-wizard="back">Back</button><button type="button" class="btn primary" data-wizard="next">Next <svg class="arrow-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Next"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></button>');
 let step=0;
 function show(focus=false){refreshChoices(form);questions.forEach((q,i)=>{q.hidden=i!==step;});progress.innerHTML=`<span>YOUR STYLE STORY</span><span>${step+1} / ${questions.length}</span><div><i style="width:${(step+1)/questions.length*100}%"></i></div>`;form.dataset.final=String(step===questions.length-1);form.querySelector('[data-wizard="back"]').hidden=step===0;form.querySelector('[data-wizard="next"]').hidden=step===questions.length-1;form.querySelector('#personal-save').hidden=step!==questions.length-1;if(focus)questions[step].querySelector('input:not([type=hidden]),button')?.focus({preventScroll:true});document.querySelector('#modal').scrollTop=0;}
 form.addEventListener('click',e=>{const toggle=e.target.closest('[data-toggle-check]');if(toggle){const box=form.elements[toggle.dataset.toggleCheck]||form.querySelector('#'+toggle.dataset.toggleCheck);box.checked=!box.checked;toggle.setAttribute('aria-pressed',String(box.checked));return;}const b=e.target.closest('[data-wizard]');if(!b)return;step=Math.max(0,Math.min(questions.length-1,step+(b.dataset.wizard==='next'?1:-1)));show(true);});
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[type=text]')&&step<questions.length-1){e.preventDefault();step++;show(true);}});
 show();
}
