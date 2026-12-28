(()=>{
 const root=document.getElementById('root'),status=document.getElementById('boot-status'),retry=document.getElementById('retry-boot');
 let timer;
 function failed(){
  if(!root.querySelector('[data-boot-placeholder]'))return;
  root.inert=false;
  status.textContent='MOOI could not finish loading. Check your connection, then try again.';
  retry.hidden=false;
 }
 retry.addEventListener('click',()=>location.reload());
 window.mooiIntro={finish(){clearTimeout(timer);root.inert=false;},dismiss(){root.inert=false;}};
 timer=setTimeout(failed,15000);
 import('./app.js?v=9.50').then(()=>{clearTimeout(timer);root.inert=false;}).catch(failed);
})();
