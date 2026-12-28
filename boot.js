(()=>{
 const intro=document.getElementById('welcome-intro'),root=document.getElementById('root'),status=document.getElementById('boot-status'),retry=document.getElementById('retry-boot');
 let closed=false,ready=false,elapsed=false,timer;
 function dismiss(){if(closed)return;closed=true;intro?.remove();root.inert=false;}
 function finish(){ready=true;if(elapsed)dismiss();}
 function failed(){dismiss();if(root.querySelector('[data-boot-placeholder]')){status.textContent='MOOI could not finish loading. Please try again.';retry.hidden=false;}}
 root.inert=true;
 intro?.querySelector('button')?.addEventListener('click',dismiss);
 retry.addEventListener('click',e=>{e.preventDefault();location.reload();});
 window.mooiIntro={finish,dismiss};
 setTimeout(()=>{elapsed=true;if(ready)dismiss();},2600);
 timer=setTimeout(failed,12000);
 import('./app.js?v=9.52').then(()=>{clearTimeout(timer);finish();}).catch(failed);
})();
