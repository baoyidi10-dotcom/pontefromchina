(()=>{
  const video=document.querySelector('.hero-video');
  const toggle=document.querySelector('.hero-video-toggle');
  if(!video || !toggle || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  video.addEventListener('playing',()=>{video.classList.add('ready');toggle.hidden=false;toggle.textContent=toggle.dataset.pause;});
  video.addEventListener('pause',()=>{toggle.textContent=toggle.dataset.play;});
  video.addEventListener('error',()=>{video.classList.remove('ready');toggle.hidden=true;});
  toggle.addEventListener('click',()=>{if(video.paused){video.play().catch(()=>{});}else{video.pause();}});
  video.src='ponte-hero-guangzhou.mp4';
  video.play().catch(()=>{video.classList.remove('ready');toggle.textContent=toggle.dataset.play;toggle.hidden=false;});
})();
