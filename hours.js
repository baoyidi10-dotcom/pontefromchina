'use strict';
// International call planner. No location permission or server lookup.
(() => {
  const {t,lang,one,all,focus,show,copy,clamp,reduced}=Ponte;
  const clock=one('#hours');
  const compare=one('#clock-zone');
  const day=one('#clock-day');
  const range=one('#time-slider');
  const now=one('[data-now]');
  const output=one('.time-label output');
  const night=one('.time-plate');
  const otherTime=one('.other-hour');
  const otherDay=one('.other-day');
  const copyTime=one('[data-copy-time]');
  const message=one('.clock-message');
  const home='Asia/Shanghai';
  const locations=[
   ['America/Sao_Paulo',t('São Paulo','São Paulo','圣保罗')],
   ['Europe/Lisbon',t('Lisbon','Lisboa','里斯本')],
   ['Europe/London',t('London','Londres','伦敦')],
   ['Europe/Paris',t('Paris','Paris','巴黎')],
   ['America/New_York',t('New York','Nova York','纽约')],
   ['America/Chicago',t('Chicago','Chicago','芝加哥')],
   ['America/Los_Angeles',t('Los Angeles','Los Angeles','洛杉矶')],
   ['America/Mexico_City',t('Mexico City','Cidade do México','墨西哥城')],
   ['America/Bogota',t('Bogotá','Bogotá','波哥大')],
   ['America/Lima',t('Lima','Lima','利马')],
   ['America/Santiago',t('Santiago','Santiago','圣地亚哥')],
   ['America/Argentina/Buenos_Aires',t('Buenos Aires','Buenos Aires','布宜诺斯艾利斯')],
   ['Europe/Madrid',t('Madrid','Madri','马德里')],
   ['Europe/Berlin',t('Berlin','Berlim','柏林')],
   ['Africa/Casablanca',t('Casablanca','Casablanca','卡萨布兰卡')],
   ['Africa/Lagos',t('Lagos','Lagos','拉各斯')],
   ['Africa/Luanda',t('Luanda','Luanda','罗安达')],
   ['Africa/Johannesburg',t('Johannesburg','Joanesburgo','约翰内斯堡')],
   ['Asia/Dubai',t('Dubai','Dubai','迪拜')],
   ['Asia/Kolkata',t('Mumbai','Mumbai','孟买')],
   ['Asia/Tokyo',t('Tokyo','Tóquio','东京')],
   ['Australia/Sydney',t('Sydney','Sydney','悉尼')]
  ];
  const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
  if(local && local!==home) {
    const i=locations.findIndex(([zone])=>zone===local);
    const label=i===-1?local.replaceAll('_',' '):locations.splice(i,1)[0][1];
    locations.unshift([local,label+' · '+t('Your device','Seu dispositivo','本机时区')]);
  }
  for(const [value,label] of locations){
    try {
      new Intl.DateTimeFormat('en',{timeZone:value});
      const option=document.createElement('option');
      option.value=value;option.textContent=label;compare.append(option);
    } catch { /* omit time zones unsupported by older system data */ }
  }
  const fmt=new Map();
  const locale={en:'en-GB',zh:'zh-CN',pt:'pt-BR'}[lang];
  const display=(date,zone,type)=>{
    const key=zone+'-'+type;
    if(!fmt.has(key))fmt.set(key,new Intl.DateTimeFormat(locale,{timeZone:zone,...(type==='time'?
      {hourCycle:'h23',hour:'2-digit',minute:'2-digit'}:
      {day:'numeric',month:'short',year:'numeric',weekday:'short'})}));
    return fmt.get(key).format(date);
  };
  // A numeric offset keeps a copied proposal unambiguous over a daylight-saving change.
  const offsetAt=(instant,zone)=>{
    const key=zone+'-offset';
    if(!fmt.has(key))fmt.set(key,new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}));
    const parts=Object.fromEntries(fmt.get(key).formatToParts(instant).map(token=>[token.type,token.value]));
    const value=(Date.UTC(+parts.year,parts.month-1,+parts.day,+parts.hour,+parts.minute)-instant.getTime())/60000;
    return 'UTC'+(value<0?'-':'+')+pad(Math.floor(Math.abs(value)/60))+':'+pad(Math.abs(value)%60);
  };
  let text='';
  const clearMessage=()=>{message.textContent='';message.removeAttribute('tabindex')};
  const pad=n=>String(n).padStart(2,'0');
  function update(){
    clearMessage();
    const minutes=Number(range.value);
    const time=pad(Math.floor(minutes/60))+':'+pad(minutes%60);
    const label=t('Guangzhou','Guangzhou','广州');
    const instant=new Date(day.value+'T'+time+':00+08:00');
    output.value=time;
    range.setAttribute('aria-valuetext',time+' · '+label);
    night.style.setProperty('--darkness',clamp((Math.abs(minutes-750)-275)/150));
    range.style.setProperty('--elapsed',minutes/14.39+'%');
    const valid=day.validity.valid && Boolean(day.value) && !Number.isNaN(instant.getTime());
    copyTime.disabled=!valid;
    if (!valid) {
      otherTime.textContent='–';
      otherDay.textContent=t('Choose a valid date.','Escolha uma data válida.','请选择有效日期。');
      text='';return;
    }
    const where=compare.value;
    otherTime.textContent=display(instant,where,'time');
    otherDay.textContent=display(instant,where,'date');
    text=label+' · '+display(instant,home,'date')+' · '+time+' ('+offsetAt(instant,home)+')\n'+compare.selectedOptions[0].textContent.split(' · ')[0]+' · '+otherDay.textContent+' · '+otherTime.textContent+' ('+offsetAt(instant,where)+')';
  }
  function sync(){
    const today=new Date(Date.now()+8*36e5);
    day.value=today.toISOString().slice(0,10);
    day.min=today.getUTCFullYear()+'-01-01';
    day.max=(today.getUTCFullYear()+5)+'-12-31';
    range.step='1';
    range.value=String(today.getUTCHours()*60+today.getUTCMinutes());
    update();
  }
  range.max='1439';
  range.step='1';
  for(const input of [range,day,compare])input.addEventListener('input',update);
  compare.addEventListener('change',update);
  day.addEventListener('change',update);
  range.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||e.altKey||e.metaKey)return;
    e.preventDefault();
    const step=e.shiftKey?1:15;
    const sign=e.key==='ArrowUp'||e.key==='ArrowRight'?1:-1;
    range.value=String(clamp(+range.value+step*sign,0,1439));update();
  });
  now.addEventListener('click',sync);
  copyTime.addEventListener('click',async()=>{
    const selected=text;
    const success=await copy(selected);
    if(!clock.open||text!==selected)return;
    message.textContent=success?t('Both times copied.','Horários copiados.','已复制两个时间。'):selected;
    if(!success){
      message.tabIndex=0;focus(message);
      const selection=document.createRange();
      selection.selectNodeContents(message);
      getSelection().removeAllRanges();getSelection().addRange(selection);
    }
  });
  for(const button of all('[data-clock]')){
    button.addEventListener('click',()=>{
      const preferred=button.dataset.clock;
      compare.selectedIndex=0;
      if(preferred && [...compare.options].some(o=>o.value===preferred))compare.value=preferred;
      sync();show(clock,button);
    });
  }
  clock.addEventListener('ponte:reset',()=>{day.value='';text='';clearMessage()});
  const landscape=one('.daybreak');
  if(landscape) {
    let queued=false;
    function pose(){
      queued=false;
      const r=landscape.getBoundingClientRect();
      if(r.top>innerHeight || r.bottom<0)return;
      const offset=clamp((innerHeight-r.top)/(innerHeight+r.height));
      landscape.style.setProperty('--view-offset',reduced()?'0%':((.47-offset)*12).toFixed(2)+'%');
    }
    function request(){if(!queued){queued=true;requestAnimationFrame(pose)}}
    addEventListener('scroll',request,{passive:true});addEventListener('resize',request);Ponte.media.addEventListener('change',request);pose();
  }
})();
