// Fullscreen is requested only by an intentional play action, never on page load.
export function installFullscreen(app){
 let pending=false;
 const updateViewport=()=>{const playing=Boolean(app.querySelector('.fl-match,.race-page,.shapes-page'));document.documentElement.classList.toggle('is-playing',playing);if(playing)window.scrollTo({top:0,left:0,behavior:'instant'});};
 new MutationObserver(updateViewport).observe(app,{childList:true});updateViewport();
 document.addEventListener('click',event=>{
  if(!event.isTrusted||pending||document.fullscreenElement||document.webkitFullscreenElement)return;
  const trigger=event.target instanceof Element?event.target.closest('[data-game],.world-play,.world-card-cover,.fl-level a,.race-menu-play,.race-level-play,.shapes-menu-play,[data-shapes-start-button]'):null;
  if(!trigger||trigger.closest('[inert]')||trigger.getAttribute('aria-disabled')==='true'||trigger.hasAttribute('disabled'))return;
  const root=document.documentElement,request=root.requestFullscreen??root.webkitRequestFullscreen;if(!request||document.fullscreenEnabled===false)return;
  pending=true;try{Promise.resolve(request.call(root,{navigationUI:'hide'})).catch(()=>{}).finally(()=>{pending=false;});}catch{pending=false;}
 },{capture:true});
 for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,()=>{window.dispatchEvent(new Event('resize'));});
}
