import {initChoices,refreshChoices} from './personal-ui.js?v=9.41';
export function initPersonalWizard(){
 const form=document.querySelector('#personal-form');
 const sections=[...form.querySelectorAll('.personal-section')],source=sections[0],actions=form.querySelector(':scope > .actions');
 const photo=source.querySelector('.personal-photo'),shape=source.querySelector('[data-choice-group="bodyShape"]'),measure=source.querySelector('.measurements'),avatar=source.querySelector('[name="usePhoto"]'),avatarButton=source.querySelector('[data-toggle-check="usePhoto"]');
 const preferences=[...source.querySelectorAll('[data-choice-group]')].filter(q=>q!==shape);
 const brands=sections[1].querySelector('[data-choice-group]');
 const make=(title,nodes,description='')=>{const slide=document.createElement('section');slide.className='wizard-slide style-step';const heading=document.createElement('h3');heading.textContent=title;slide.append(heading);if(description){const p=document.createElement('p');p.className='style-step-note';p.textContent=description;slide.append(p);}for(const node of nodes)if(node)slide.append(node);return slide;};
 const slides=[make('Your photo',[photo,avatar,avatarButton],'Add a photo for optional outfit previews.'),make('Body shape',[shape,measure],'Choose the shape that feels closest to you.')];
 const titles={lifestyle:'Typical week',styles:'Styles you like',favouriteColours:'Colours you like',avoid:'What you avoid',goals:'What would you like help with?',brands:'Local brands you like'};
 for(const q of [...preferences,brands].filter(Boolean))slides.push(make(titles[q.dataset.choiceGroup]||'Your preferences',[q]));
 for(const slide of slides){slide.querySelectorAll('legend').forEach(l=>l.remove());form.insertBefore(slide,actions);}
 sections.forEach(s=>s.remove());
 const progress=document.createElement('div');progress.className='wizard-progress';form.insertBefore(progress,slides[0]);
 actions.insertAdjacentHTML('afterbegin','<button type="button" class="btn" data-wizard="back">Back</button><button type="button" class="btn primary" data-wizard="next">Next →</button>');
 initChoices(form);let step=0;
 function show(focus=false){refreshChoices(form);slides.forEach((q,i)=>q.hidden=i!==step);progress.innerHTML='<span>YOUR STYLE</span><span>'+(step+1)+' / '+slides.length+'</span><div><i style="width:'+((step+1)/slides.length*100)+'%"></i></div>';form.dataset.final=String(step===slides.length-1);form.querySelector('[data-wizard="back"]').hidden=step===0;form.querySelector('[data-wizard="next"]').hidden=step===slides.length-1;form.querySelector('#personal-save').hidden=step!==slides.length-1;if(focus)slides[step].querySelector('h3').focus({preventScroll:true});form.closest('.dialog-body').scrollTop=0;}
 slides.forEach(s=>s.querySelector('h3').tabIndex=-1);
 form.addEventListener('click',e=>{const toggle=e.target.closest('[data-toggle-check]');if(toggle){const box=form.elements[toggle.dataset.toggleCheck]||form.querySelector('#'+toggle.dataset.toggleCheck);box.checked=!box.checked;toggle.setAttribute('aria-pressed',String(box.checked));return;}const b=e.target.closest('[data-wizard]');if(!b)return;step=Math.max(0,Math.min(slides.length-1,step+(b.dataset.wizard==='next'?1:-1)));show(true);});
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[type=text]')&&step<slides.length-1){e.preventDefault();step++;show(true);}});
 show();
}
