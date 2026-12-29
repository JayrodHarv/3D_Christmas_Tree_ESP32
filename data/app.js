// Offline examples mirror the regular JSON files installed by the tree on boot.
// Generated from animations/*.json by scripts/bundle_presets.py.
const stockProjects={"Spiral":{"name":"Spiral","duration":5,"tracks":[{"obj":{"shape":"ambient","obj_id":"Spiral","pos":[0,0,1],"params":{"azimuth":1,"rate":0.3,"shade":0.5},"color":{"mode":"rgb","rgb":[255,255,255]}},"keyframes":[]}]},"Rainbow":{"name":"Rainbow","duration":5,"tracks":[{"obj":{"shape":"ambient","obj_id":"Rainbow","pos":[0,0,1],"params":{"stride":7,"rate":0.3},"color":{"mode":"rgb","rgb":[255,255,255]}},"keyframes":[]}]},"Spectrum":{"name":"Spectrum","duration":5,"tracks":[{"obj":{"shape":"ambient","obj_id":"Spectrum","pos":[0,0,1],"params":{"rate":0.3},"color":{"mode":"rgb","rgb":[255,255,255]}},"keyframes":[]}]},"Twinkle":{"name":"Twinkle","duration":5,"tracks":[{"obj":{"shape":"ambient","obj_id":"Twinkle","pos":[0,0,1],"params":{"sparkle":0.12},"color":{"mode":"rgb","rgb":[255,255,255]}},"keyframes":[]}]},"Wave":{"name":"Wave","duration":5,"tracks":[{"obj":{"shape":"ambient","obj_id":"Wave","pos":[0,0,1],"params":{"cycles":1,"travel":40},"color":{"mode":"rgb","rgb":[255,255,255]}},"keyframes":[],"palette":["#ff0000","#ffa500","#ffff00","#008000","#0000ff","#800080"]}]},"Plane":{"name":"Plane","duration":5.8,"tracks":[{"obj":{"shape":"plane","obj_id":"Sweep","params":{"thickness":0.15}},"keyframes":[],"motion":{"seed":731,"period":5,"loop":"repeat","gap":0,"trail":0.8,"sweep":{"axes":"xyz","direction":"random"},"drivers":[{"target":"color","mode":"hsv","lo":0,"hi":360,"saturation":0.85,"value":1,"trigger":"loop"}],"fresh":true}}]},"Random Color":{"name":"Random Color","duration":5,"tracks":[{"obj":{"shape":"ambient","obj_id":"Random Color","pos":[0,0,1],"params":{},"color":{"mode":"rgb","rgb":[255,255,255]}},"keyframes":[],"motion":{"seed":57,"fresh":true,"period":5,"loop":"repeat","gap":0,"trail":0,"drivers":[{"target":"color","mode":"hsv","lo":0,"hi":360,"saturation":1,"value":1,"trigger":"start"}]}}]}};
const backgrounds=Object.keys(stockProjects);
const examples=[...backgrounds,'Breathing Tree','Violet Glint','Candy Cane Swirl','Random Plane Scan'].sort();
function example(name) {
  if(name==='Random Plane Scan') return Animator.load({"name":"Random Plane Scan","duration":5.8,"tracks":[{"obj":{"shape":"plane","obj_id":"Sweep","params":{"thickness":0.15}},"keyframes":[],"motion":{"seed":731,"period":5,"loop":"repeat","gap":0,"trail":0.8,"sweep":{"axes":"angle","direction":"random"},"drivers":[{"target":"color","mode":"hsv","lo":0,"hi":360,"saturation":0.85,"value":1,"trigger":"loop"}]}}]});
  if(name==='Candy Cane Swirl') return Animator.load({"name":"Candy Cane Swirl","duration":2.0,"tracks":[{"obj":{"obj_id":"spiral_1","shape":"spiral"},"keyframes":[{"time":0.0,"state":{"pos":[0.0,0.0,0.0],"params":{"radius":0.4263235294117647,"height":1.9886764705882354,"turns":1.9338235294117647,"tube_radius":0.3,"falloff":0.03,"phase":0.0},"color":{"mode":"rgb","rgb":[255,255,255],"channel":"channel1"},"visible":true,"layer":1}},{"time":2.0,"state":{"pos":[0.0,0.0,0.0],"params":{"radius":0.4263235294117647,"height":1.9886764705882354,"turns":1.9338235294117647,"tube_radius":0.3,"falloff":0.03,"phase":360},"color":{"mode":"rgb","rgb":[255,255,255],"channel":"channel1"},"visible":true,"layer":1}}]},{"obj":{"obj_id":"sphere_1","shape":"sphere"},"keyframes":[{"time":0.0,"state":{"pos":[0.0,0.0,1.0],"params":{"radius":1.2808823529411764,"falloff":0.05},"color":{"mode":"rgb","rgb":[255,0,0],"channel":"channel1"},"visible":true,"layer":0}}]}]});
  if(name==='Breathing Tree') return Animator.load({"name":"Breathing Tree","duration":6,"tracks":[{"obj":{"shape":"sphere","obj_id":"Inhale and exhale"},"keyframes":[{"time":0.0,"state":{"pos":[0,0,0.0],"params":{"radius":0.03,"falloff":0.08},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":0.25,"state":{"pos":[0,0,0.011926],"params":{"radius":0.053511,"falloff":0.082044},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":0.5,"state":{"pos":[0,0,0.046891],"params":{"radius":0.122442,"falloff":0.088038},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":0.75,"state":{"pos":[0,0,0.102513],"params":{"radius":0.232096,"falloff":0.097574},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":1.0,"state":{"pos":[0,0,0.175],"params":{"radius":0.375,"falloff":0.11},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":1.25,"state":{"pos":[0,0,0.259413],"params":{"radius":0.541415,"falloff":0.124471},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":1.5,"state":{"pos":[0,0,0.35],"params":{"radius":0.72,"falloff":0.14},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":1.75,"state":{"pos":[0,0,0.440587],"params":{"radius":0.898585,"falloff":0.155529},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":2.0,"state":{"pos":[0,0,0.525],"params":{"radius":1.065,"falloff":0.17},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":2.25,"state":{"pos":[0,0,0.597487],"params":{"radius":1.207904,"falloff":0.182426},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":2.5,"state":{"pos":[0,0,0.653109],"params":{"radius":1.317558,"falloff":0.191962},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":2.75,"state":{"pos":[0,0,0.688074],"params":{"radius":1.386489,"falloff":0.197956},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":3.0,"state":{"pos":[0,0,0.7],"params":{"radius":1.41,"falloff":0.2},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":3.25,"state":{"pos":[0,0,0.688074],"params":{"radius":1.386489,"falloff":0.197956},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":3.5,"state":{"pos":[0,0,0.653109],"params":{"radius":1.317558,"falloff":0.191962},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":3.75,"state":{"pos":[0,0,0.597487],"params":{"radius":1.207904,"falloff":0.182426},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":4.0,"state":{"pos":[0,0,0.525],"params":{"radius":1.065,"falloff":0.17},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":4.25,"state":{"pos":[0,0,0.440587],"params":{"radius":0.898585,"falloff":0.155529},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":4.5,"state":{"pos":[0,0,0.35],"params":{"radius":0.72,"falloff":0.14},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":4.75,"state":{"pos":[0,0,0.259413],"params":{"radius":0.541415,"falloff":0.124471},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":5.0,"state":{"pos":[0,0,0.175],"params":{"radius":0.375,"falloff":0.11},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":5.25,"state":{"pos":[0,0,0.102513],"params":{"radius":0.232096,"falloff":0.097574},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":5.5,"state":{"pos":[0,0,0.046891],"params":{"radius":0.122442,"falloff":0.088038},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":5.75,"state":{"pos":[0,0,0.011926],"params":{"radius":0.053511,"falloff":0.082044},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}},{"time":6.0,"state":{"pos":[0,0,0.0],"params":{"radius":0.03,"falloff":0.08},"color":{"mode":"rgb","rgb":[0,210,255]},"visible":true,"layer":0}}],"motion":{"seed":7521,"fresh":true,"period":6,"loop":"repeat","gap":0,"trail":0,"drivers":[{"target":"color","mode":"hsv","lo":0,"hi":360,"saturation":0.92,"value":1,"trigger":"loop"}]}}]});
  if(name==='Violet Glint') return Animator.load({"name":"Violet Glint","duration":12,"tracks":[{"obj":{"shape":"plane","obj_id":"Glint 1","params":{"thickness":0.09},"color":{"mode":"rgb","rgb":[148,45,255]}},"keyframes":[],"motion":{"seed":614,"period":1.45,"loop":"repeat","gap":3.8,"trail":0.22,"sweep":{"axes":"angle","direction":"random"},"drivers":[],"fresh":true,"randomDelay":true}},{"obj":{"shape":"plane","obj_id":"Glint 2","params":{"thickness":0.09},"color":{"mode":"rgb","rgb":[100,22,225]}},"keyframes":[],"motion":{"seed":693,"period":1.9,"loop":"repeat","gap":4.6,"trail":0.22,"sweep":{"axes":"angle","direction":"random"},"drivers":[],"fresh":true,"randomDelay":true}},{"obj":{"shape":"plane","obj_id":"Glint 3","params":{"thickness":0.09},"color":{"mode":"rgb","rgb":[192,83,255]}},"keyframes":[],"motion":{"seed":772,"period":1.18,"loop":"repeat","gap":4.15,"trail":0.22,"sweep":{"axes":"angle","direction":"random"},"drivers":[],"fresh":true,"randomDelay":true}},{"obj":{"shape":"plane","obj_id":"Glint 4","params":{"thickness":0.09},"color":{"mode":"rgb","rgb":[126,32,242]}},"keyframes":[],"motion":{"seed":851,"period":2.12,"loop":"repeat","gap":5.1,"trail":0.22,"sweep":{"axes":"angle","direction":"random"},"drivers":[],"fresh":true,"randomDelay":true}}]});
  return Animator.load(JSON.parse(JSON.stringify(stockProjects[name])));
}

// ── State ─────────────────────────────────────────────────────────────────────
let NUM_LEDS = 0;
let brightnessTimer  = null;
let statusRequest = 0, statusPending = false;
let countdownInterval = null;
let schedulerEndTime = null;

// ── Boot ──────────────────────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  consoleView=createConsole();
  let editor;
  const movies=createPlaybackList();
  document.getElementById('scanLater').onclick=()=>{
    scanDeferred=true;document.getElementById('firstScan').hidden=true;
  };
  document.getElementById('scanNow').onclick=()=>{
    location.hash='setup';document.getElementById('page-acquire').click();
  };
  const scanner=createScanner(rows=>{
    editor ??= createEditor();
    editor.importLEDs(rows,'Setup · final map');
    location.hash='animator';
  });
  function navigate() {
    const page=location.hash==='#setup'?'setup':
      location.hash==='#animator' || (!location.hash && offline)?'studio':'controls';
    for(const [id,tab] of [['studio','animTab'],['controls','controlsTab'],['setup','setupTab']]) {
      document.getElementById(id).hidden=id!==page;
      const link=document.getElementById(tab);
      if(id===page) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    stopScanPolling();
    if(page!=='setup') scanner.leave();
    consoleView.show(page==='controls');
    if(page==='studio') {
      editor ??= createEditor();
      editor.refresh();
    } else {
      editor?.pause();
      if(page==='controls') movies.refresh();
      if(!offline && page==='setup') fetchScanStatus();
    }
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',navigate);
  navigate();
  if(!offline) startPolling();
});

// Device commands only run on a hosted page. File mode renders a local preview.
const offline=window.location?.protocol==='file:';
let consoleView;
// Fisher-Yates bag: visit every entry before repeating and avoid a repeat at refill.
function shuffleBag() {
  let bag=[],key='';
  return (entries,current,peek=false)=>{
    const list=JSON.stringify(entries);
    if(!bag.length || key!==list || (bag.length===1 && bag[0]===current && entries.length>1)) {
      key=list;bag=entries.slice();
      for(let i=bag.length-1;i>0;i--) {
        const n=Math.floor(Math.random()*(i+1));
        [bag[i],bag[n]]=[bag[n],bag[i]];
      }
    }
    if(bag.length>1 && bag[bag.length-1]===current) bag.unshift(bag.pop());
    return peek?bag[bag.length-1]:bag.pop();
  };
}
function createConsole() {
  const $=id=>document.getElementById(id);
  const canvas=$('miniTree'),ctx=canvas.getContext('2d');
  let points=bundledPoints(),mapRequested=false;
  let rate=1,deviceRate=1,posting=false,pendingRate=null;
  const speed=$('playbackRate'),pickMovie=shuffleBag();
  function displayRate(value) {
    rate=Number(Number(value).toFixed(2));speed.value=rate;
    speed.style.setProperty('--fill',(rate-.25)/1.75*100+'%');
    $('rateLabel').textContent=rate+'×';speed.setAttribute('aria-valuetext',rate+' times normal');
  }
  displayRate(1);
  speed.oninput=()=>displayRate(speed.value);
  speed.onchange=async()=>{
    displayRate(speed.value);
    if(offline) return;
    pendingRate=rate;
    if(posting) return;
    posting=true;
    try {
      while(pendingRate!==null) {
        const value=pendingRate;pendingRate=null;
        const res=await fetch('/cmd?action=speed&value='+value,{cache:'no-store'});
        if(!res.ok) throw Error('Speed not applied');
      }
    } catch(err) {log(err.message,'err');}
    finally {posting=false;fetchStatus();}
  };
  let runSeed,paused=false,heldMs=0,powered=true,level=175,animation='',project=null,lastName='Spiral';
  let raf,previous=0,time=0,visible=false,revision=0;
  let frozen=matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('freeze').hidden=!frozen;
  function connection(ready) {
    const badge=$('deviceState'),live=ready&&!offline;
    const label=live?'Tree connected':'Tree disconnected';
    if(offline || statusRequest) {
      if(badge.textContent!==label) badge.textContent=label;
      badge.classList.toggle('live',live);
      badge.classList.toggle('disconnected',!live);
    }
    if(!live) setText('s-coords','');
    if(!ready) $('pauseMovie').disabled=true;

    for(const id of ['btn-power','brightness-slider','prevFx','nextFx','playbackRate','btn-scheduler','shuffleSaved','intervalSeconds']) $(id).disabled=!ready;

    $('scan-card').disabled=!ready||offline;
    if(!ready) {stopCountdown();$('s-countdown').hidden=true;setText('nextName','—');setText('s-effect','—');setText('playSource','Animation');}
  }
  function brightness(value) {
    level=Number(value);const slider=$('brightness-slider');slider.value=value;
    slider.style.setProperty('--fill',(level-10)/245*100+'%');
    $('brightness-val').textContent=Math.round(level/255*100)+'%';
    slider.setAttribute('aria-valuetext',$('brightness-val').textContent);
    draw();
  }
  function paint() {
    $('btn-power').setAttribute('aria-pressed',powered);
    $('btn-power').title=powered?'Turn off':'Turn on';
    $('pauseMovie').textContent=paused?'Resume':'Pause';
    $('pauseMovie').classList.toggle('resume',paused);
    $('playSource').textContent=paused?'Paused':powered?'Now playing':'Power';
    $('s-effect').textContent=animationTitle(animation) || (powered?'LED test':'Off');
    paintPlaying(animation);
    draw();
  }
  function update(data) {
    connection(true);
    const name=data.animation||'';
    if(Number.isFinite(data.speed)) deviceRate=data.speed;
    if(!posting && !speed.matches(':active')) displayRate(deviceRate);
    if(!data.coords_loaded && mapRequested) {
      mapRequested=false;points=bundledPoints();
    }
    if(data.coords_loaded && !mapRequested) {
      mapRequested=true;
      fetch('/animation/coordinates',{cache:'no-store'}).then(res=>res.json()).then(map=>{
        points=Animator.normalize((map.leds??map).slice(0,data.coord_count));

      }).catch(()=>{mapRequested=false;});
    }

    const wasPaused=paused,wasPowered=powered;
    powered=data.powered??(!!name);
    paused=!!data.paused && !!name;
    if(wasPaused!==paused || wasPowered!==powered) schedule();
    if(name!==animation) {time=0;}
    if(Number.isFinite(data.position_seconds) && (!wasPaused || !paused || name!==animation)) time=data.elapsed_seconds??data.position_seconds;

    if(!$('brightness-slider').matches(':active') && Number.isFinite(data.brightness)) brightness(data.brightness);
    if(name!==animation || data.run_seed!==runSeed) {
      runSeed=data.run_seed;
      animation=name;project=null;const token=++revision;
      if(name) fetch('/animation?name='+encodeURIComponent(name),{cache:'no-store'})
        .then(response=>response.json()).then(data=>{
          if(token===revision) {project=Animator.forPlayback(Animator.load(data),runSeed);draw();}
        }).catch(()=>{}); // Status remains authoritative when a preview isn't available.
    }
    paint();
  }
  // Only file mode owns a local timer. Hosted pages follow the ESP32 queue.
  let autoplay=false,shuffled=false,seconds=30,advanceTimer;
  const interval=$('intervalSeconds');
  function nextTitle(peek=true) {
    return shuffled?pickMovie(examples,animation,peek):examples[(examples.indexOf(animation)+1)%examples.length];
  }
  function localQueue(reset) {
    clearTimeout(advanceTimer);
    if(reset) heldMs=seconds*1000;
    else if(!paused) heldMs=Math.max(0,schedulerEndTime-Date.now());
    if(autoplay && !paused) advanceTimer=setTimeout(()=>choose(nextTitle(false)),heldMs);
    showQueue(autoplay,shuffled,seconds,nextTitle(),heldMs,paused);
  }
  $('pauseMovie').onclick=async()=>{
    if(!animation) return;
    if(!offline) {
      $('pauseMovie').disabled=true;
      await cmd('pause&value='+Number(!paused));
      $('pauseMovie').disabled=!animation || !$('deviceState').classList.contains('live');
      return;
    }
    if(!paused) heldMs=Math.max(0,schedulerEndTime-Date.now());
    else schedulerEndTime=Date.now()+heldMs;
    paused=!paused;
    localQueue(false);schedule();paint();
  };
  function choose(name) {
    animation=name;powered=!!name;paused=false;time=0;schedule();
    if(name) lastName=name;
    else autoplay=false;
    project=name?Animator.forPlayback(example(name),Math.floor(Math.random()*2147483648)):null;
    paint();localQueue(true);
  }
  function action(command) {
    if(!offline) return cmd(command);
    if(command==='power') return choose(powered?'':lastName);
    if(command==='next') return choose(nextTitle(false));
    const i=examples.indexOf(lastName),n=examples.length;
    choose(examples[(i+n-1)%n]);
  }
  function toggle(button,mode) {
    const enabled=button.getAttribute('aria-pressed')!=='true';
    if(!offline) return cmd(mode+'&value='+Number(enabled));
    if(mode==='shuffle') {shuffled=enabled;localQueue(false);}
    else {
      autoplay=enabled;
      if(enabled && !animation) choose(nextTitle(false));
      else localQueue(true);
    }
  }
  $('shuffleSaved').onclick=e=>toggle(e.currentTarget,'shuffle');
  $('btn-scheduler').onclick=e=>toggle(e.currentTarget,'autoplay');
  interval.onkeydown=e=>{if(e.key==='Enter') interval.blur();};
  interval.onchange=()=>{
    const value=Math.max(1,Math.min(3600,Math.round(interval.valueAsNumber)||30));
    interval.value=value;
    if(!offline) return cmd('interval&value='+value);
    seconds=value;localQueue(true);
  };
  $('prevFx').onclick=()=>action('prev');$('nextFx').onclick=()=>action('next');
  $('btn-power').onclick=()=>action('power');
  $('brightness-slider').oninput=e=>{brightness(e.target.value);if(!offline) onBrightnessSlide(e.target.value);};
  $('brightness-slider').onchange=e=>{if(!offline) onBrightnessCommit(e.target.value);};

  function draw() {
    if(!visible) return;
    const movie=powered?project:null,coords=points;
    const colors=movie?Animator.frame(movie,time%movie.duration,points,null,time):null;
    const label=!powered?'Off':paused?'Paused':animation&&!project?'Loading preview…':'Animation preview';
    if($('screenLabel').textContent!==label) $('screenLabel').textContent=label;
    ctx.clearRect(0,0,560,520);
    for(let i=0;i<coords.length;i++) {
      const [x,y,z]=coords[i],px=280+212*(.9*x-.435*y),py=475-214*(z+.14*y);
      const rgb=colors?.[i];
      const tint=rgb?(Math.max(...rgb)>5?`rgb(${rgb.map(Math.round).join(',')})`:null):null;
      ctx.fillStyle=tint||'#384054';
      if(tint) {
        ctx.globalAlpha=.09;ctx.beginPath();ctx.arc(px,py,13,0,Math.PI*2);ctx.fill();
        ctx.globalAlpha=.22;ctx.beginPath();ctx.arc(px,py,7,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;ctx.beginPath();ctx.arc(px,py,tint?4:2,0,Math.PI*2);ctx.fill();
    }
    canvas.style.opacity=powered?.38+.62*level/255:1;
  }
  function frame(now) {
    if(!visible||frozen||paused||!powered) return;
    if(now-previous>=33) {
      const delta=Math.min(.1,(now-previous)/1000)*rate;
      time+=delta;previous=now;draw();
    }
    raf=requestAnimationFrame(frame);
  }
  function schedule() {
    cancelAnimationFrame(raf);previous=performance.now();
    if(visible&&!frozen&&!paused&&powered) raf=requestAnimationFrame(frame);
  }
  $('freeze').onclick=()=>{frozen=false;$('freeze').hidden=true;schedule();};
  connection(offline);if(offline) {brightness(level);choose(lastName);}
  return {choose,update,connection,show(on){visible=on;schedule();draw();},
    mapChanged(){mapRequested=false;},
    invalidate(){revision++;animation='';project=null;}};
}

// ── Polling — fetch status every 2 seconds ────────────────────────────────────
function startPolling() {
  fetchStatus();
  setInterval(()=>{if(!statusPending) fetchStatus();}, 2000);
}

async function fetchStatus() {
  const id=++statusRequest,controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),4000);
  statusPending=true;
  try {
    const res=await fetch('/status',{cache:'no-store',signal:controller.signal});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if(id!==statusRequest) return;
    if(!Number.isFinite(data?.num_leds)) throw Error('Invalid status');
    updateUI(data);
    return data;
  } catch (e) {
    if(id===statusRequest) consoleView.connection(false);
  } finally {
    clearTimeout(timer);
    if(id===statusRequest) statusPending=false;
  }
}

let scanDeferred=false;
function updateUI(data) {
  NUM_LEDS = data.num_leds;
  document.getElementById('firstScan').hidden=offline || data.coords_loaded!==false || !!data.map_stored || scanDeferred;
  if(Number.isInteger(data.remote_revision)) document.dispatchEvent(new CustomEvent('remote-revision',{detail:data.remote_revision}));
  const wifi=document.getElementById('changeWifi');
  if(!wifi.dataset.switching && typeof data.setup_ap==='boolean') {
    wifi.disabled=false;wifi.dataset.mode=data.setup_ap?'ap':'home';wifi.dataset.ssid=data.setup_ssid;
    const label=data.setup_ap?'Open Wi-Fi setup':'Change Wi-Fi';
    if(wifi.textContent!==label) wifi.textContent=label;
    const help=data.setup_ap?'Use the setup portal to join a home network.':'Disconnect from home Wi-Fi and reopen the '+data.setup_ssid+' setup network.';
    if(document.getElementById('wifiHelp').textContent!==help)setText('wifiHelp',help);
  }
  document.dispatchEvent(new CustomEvent('tree-count',{detail:NUM_LEDS}));

  paintPlaying(data.animation || '');
  consoleView.update(data);
  setText('s-coords',data.coords_loaded?`${data.coord_count} LEDs`:data.map_stored?'Stored map inactive · check LED count':'No coordinates');
  showQueue(data.scheduler_running,data.shuffle,data.interval_seconds,data.next_animation,data.time_remaining_ms,data.paused);
}

function showQueue(running,shuffled,seconds,next,remaining,paused=false) {
  const interval=document.getElementById('intervalSeconds');
  if(interval!==document.activeElement) interval.value=seconds??30;
  document.getElementById('btn-scheduler').setAttribute('aria-pressed',String(!!running));
  document.getElementById('shuffleSaved').setAttribute('aria-pressed',String(!!shuffled));
  setText('nextName',animationTitle(next)||'—');
  document.getElementById('s-countdown').hidden=!running;
  stopCountdown();
  if(!running) return;
  if(paused) {
    setText('s-countdown',`${Math.ceil(remaining/1000)}s left`);
    return;
  }
  schedulerEndTime=Date.now()+remaining;
  function tick() {
    const left=Math.ceil((schedulerEndTime-Date.now())/1000);
    setText('s-countdown',left>0?`in ${left}s`:'Starting…');
    if(left<=0) {
      stopCountdown();
      if(!offline && !document.getElementById('controls').hidden) setTimeout(fetchStatus,120);
    }
  }
  countdownInterval=setInterval(tick,200);
  tick();
}

function stopCountdown() {
  if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
}

// ── Commands ──────────────────────────────────────────────────────────────────
async function cmd(action) {
  const message=document.getElementById('movieMessage');
  try {
    const res=await fetch(`/cmd?action=${action}`,{cache:'no-store'});
    if(!res.ok) throw Error(await res.text()||`HTTP ${res.status}`);
    message.textContent='';
    await fetchStatus();
  } catch(e) {
    message.textContent=e.message;message.classList.add('error');
    log(`cmd '${action}' failed: ${e.message}`, 'err');
  }
}

// ── Brightness slider ─────────────────────────────────────────────────────────
function onBrightnessSlide(val) {

  // Debounce the actual HTTP request
  clearTimeout(brightnessTimer);
  brightnessTimer = setTimeout(() => sendBrightness(val), 80);
}

function onBrightnessCommit(val) {
  clearTimeout(brightnessTimer);
  sendBrightness(val);
}

async function sendBrightness(val) {
  try {
    const res = await fetch(`/cmd?action=brightness&value=${val}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    log(`→ brightness ${val}`, 'ok');
  } catch (e) {
    log(`brightness failed: ${e.message}`, 'err');
  }
}

// ── Scan ──────────────────────────────────────────────────────────────────────
let scanPaused   = false;
let scanInterval = null;

async function scanCmd(action) {
  try {
    await fetch(`/scan/cmd?action=${action}`);
    fetchScanStatus();
    if (action === 'stop') stopScanPolling();
  } catch(e) {
    log('Scan cmd failed: ' + e, 'err');
  }
}

async function scanGoto() {
  const idx = prompt('Go to LED index (0 - ' + (NUM_LEDS - 1) + '):');
  if (idx === null || idx === '') return;
  await fetch(`/scan/cmd?action=goto&index=${parseInt(idx)}`);
  fetchScanStatus();
}

async function togglePause() {
  scanPaused = !scanPaused;
  await fetch(`/scan/cmd?action=${scanPaused ? 'pause' : 'resume'}`);
  document.getElementById('btn-pause').textContent = scanPaused ? '▶ Resume' : '⏸ Pause';
}

function startScanPolling() {
  stopScanPolling();
  scanInterval = setInterval(fetchScanStatus, 500);
}

function stopScanPolling() {
  if (scanInterval) { clearInterval(scanInterval); scanInterval = null; }
}

async function fetchScanStatus() {
  try {
    const res  = await fetch('/scan/status');
    const data = await res.json();
    updateScanUI(data);
  } catch(e) {}
}

function updateScanUI(data) {
  const idle   = document.getElementById('scan-idle');
  const active = document.getElementById('scan-active');
  const optStop=document.getElementById('optStop');
  if(data.state!==3&&!optStop.hidden){
    const timedOut=Date.now()>=Number(optStop.dataset.until);
    setText('optStatus',timedOut?'Five-minute limit reached. Finish the scan in the camera tab.':'Light pattern stopped. Start again if you need more views.');
  }
  optStop.hidden=data.state!==3;
  for(const el of active.querySelectorAll('button'))el.disabled=data.state===3&&!el.classList.contains('danger');
  active.querySelector('.scan-progress').hidden=data.state===3;
  document.getElementById('optStart').disabled=offline||data.state!==0;
  const running = data.state !== 0;   // 0 = SCAN_IDLE

  idle.style.display   = running ? 'none'  : 'block';
  active.style.display = running ? 'block' : 'none';

  if(!running || document.getElementById('setup').hidden) stopScanPolling();
  else if(!scanInterval) startScanPolling();
  if (running) {
    scanPaused=data.state===2;
    setText('btn-pause',scanPaused?'▶ Resume':'Ⅱ Pause');
    setText('scan-current', data.current);
    setText('scan-total',   data.total);
    const pct = ((data.current + 1) / data.total * 100).toFixed(1);
    document.getElementById('progress-fill').style.width = pct + '%';
  }
}

// ── Log ───────────────────────────────────────────────────────────────────────
function log(msg, type = '') {
  const container = document.getElementById('log');
  const entry     = document.createElement('div');
  const time      = new Date().toLocaleTimeString();
  entry.className = `log-entry ${type}`;
  entry.textContent = `[${time}] ${msg}`;
  container.prepend(entry);
  // Keep log from growing forever
  while (container.children.length > 100) {
    container.removeChild(container.lastChild);
  }
}

function clearLog() {
  document.getElementById('log').innerHTML = '';
}

// ── Utility ───────────────────────────────────────────────────────────────────
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
// Animation model. Ranges: [default, min, max, label] from tree_animator.py.
const Animator = (() => {
  const {sin,cos,PI,hypot,min,max,sqrt} = Math;
  const clamp = (n,lo=0,hi=1) => min(hi,max(lo,n));
  const ranges = {
    ambient: {rate:[0,-5,5,'Hue cycles/s'], stride:[0,-128,128,'Hue step / 256'], cycles:[0,-20,20,'Strand cycles'],
      travel:[0,-500,500,'LEDs/s'], azimuth:[0,-10,10,'Angular turns'], shade:[0,0,1,'Base dimming'],
      sparkle:[0,0,5,'Flashes/LED/s']},
    sphere: {"radius": [0.2, 0.01, 1.5, "Radius"], "falloff": [0.05, 0.001, 0.5, "Falloff"]},
    plane: {"thickness": [0.05, 0.001, 1.5, "Thickness"], "yaw_deg": [0.0, -360, 360, "Yaw (°)"], "pitch_deg": [0.0, -360, 360, "Pitch (°)"]},
    cone: {"base_radius": [0.3, 0.01, 1.5, "Base Radius"], "height": [0.6, 0.01, 2.0, "Height"], "falloff": [0.04, 0.001, 0.3, "Falloff"], "dir_x": [0.0, -1, 1, "Dir X"], "dir_y": [0.0, -1, 1, "Dir Y"], "dir_z": [-1.0, -1, 1, "Dir Z"]},
    spiral: {"radius": [0.3, 0.01, 1.5, "Radius"], "height": [0.8, 0.01, 3.0, "Height"], "turns": [3.0, 0.5, 20.0, "Turns"], "tube_radius": [0.05, 0.001, 0.3, "Tube Radius"], "falloff": [0.03, 0.001, 0.3, "Falloff"], "phase": [0.0, -360, 360, "Phase (°)"]}
  };
  function check(ok,msg='Invalid animation JSON') { if(!ok) throw Error(msg); }
  const vector = a => Array.isArray(a) && a.length===3 && a.every(Number.isFinite);
  function normalize(data) {
    const rows = data?.leds ?? data;
    check(Array.isArray(rows) && rows.length && rows.length<=50000,'Expected an array of 1–50,000 LEDs');
    const points = rows.map(l=>[l.x,l.y,l.z]);
    check(points.every(vector),'Each LED needs numeric x, y and z');
    const axes = [0,1,2].map(i=>points.map(p=>p[i]));
    const lows = axes.map(a=>min(...a)), highs = axes.map(a=>max(...a));
    const span = max(...highs.map((v,i)=>v-lows[i]))/2 || 1;
    const origin = lows.map((v,i)=>i===2?v:(v+highs[i])/2);
    const result = points.map(p=>p.map((v,i)=>(v-origin[i])/span));
    check(result.every(vector),'Coordinate range is too large');
    return result;
  }
  function state(shape,s={}) {
    const defaults = Object.fromEntries(Object.entries(ranges[shape]).map(([k,[v]])=>[k,v]));
    const out = {pos:s.pos??[0,0,.5],visible:s.visible??true,layer:s.layer??0,
      color:{mode:'rgb',rgb:[255,0,0],channel:'channel1',...s.color},params:{...defaults,...s.params}};
    const {color,params,pos,layer,visible} = out;
    check(vector(pos) && Number.isInteger(layer) && typeof visible==='boolean' && Object.values(params).every(Number.isFinite));
    check(['rgb','channel'].includes(color.mode) && vector(color.rgb) && color.rgb.every(x=>x>=0 && x<=255) && typeof color.channel==='string');
    return out;
  }
  // Track rules are evaluated from time, never from the order frames were requested.
  // Stable stream IDs shared with motion.h: changing another driver never reshuffles this one.
  const streams=["x","y","z","opacity","radius","falloff","thickness","yaw_deg","pitch_deg","base_radius","height","dir_x","dir_y","dir_z","turns","tube_radius","phase","color"];
  const positionKeys=['x','y','z'];
  const limits=shape=>({x:[.5,0,1,'X · fraction'],y:[.5,0,1,'Y · fraction'],z:[.5,0,1,'Z · fraction'],opacity:[1,0,1,'Opacity'],...(shape==='ambient'?{}:ranges[shape])});
  function validateMotion(m,shape) {
    const valid=(v,l,h)=>Number.isFinite(v)&&v>=l&&v<=h;
    const require=ok=>check(ok,'Invalid motion settings for '+shape);
    require(m && (m.randomDelay===undefined || typeof m.randomDelay==='boolean') && (m.fresh===undefined || typeof m.fresh==='boolean') && Number.isInteger(m.seed) && valid(m.seed,0,2147483647) && valid(m.period,.05,3600) &&
      valid(m.gap,0,3600) && valid(m.trail,0,30) && ['repeat','pingpong','once'].includes(m.loop));
    if(m.sweep!==undefined) require(m.sweep && ((shape==='plane' && m.sweep.axes==='angle') || ['x','y','z','xy','xz','yz','xyz'].includes(m.sweep.axes)) &&
      ['forward','reverse','random'].includes(m.sweep.direction));
    require(Array.isArray(m.drivers)&&m.drivers.length<=12);
    const seen=new Set();
    for(const d of m.drivers) {
      require(d && !seen.has(d.target));seen.add(d.target);
      const color=d.target==='color',range=limits(shape)[d.target];
      require(color ? ['palette','hsv'].includes(d.mode) : Array.isArray(range) && ['range','choice','sine','noise','ramp'].includes(d.mode));
      require(['loop','start','interval','key'].includes(d.trigger));
      if(d.trigger==='interval'||['sine','noise'].includes(d.mode)) require(valid(d.seconds,.05,3600));
      if(['choice','palette'].includes(d.mode)) {
        require(Array.isArray(d.values)&&d.values.length>0&&d.values.length<=8);
        require(d.values.every(v=>color?typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v):valid(v,range[1],range[2])));
      } else {
        const [,lo,hi]=color?[0,0,360]:range;
        require(valid(d.lo,lo,hi)&&valid(d.hi,lo,hi));
        if(color) require(valid(d.saturation,0,1)&&valid(d.value,0,1));
      }
    }
    return m;
  }
  const boundsCache=new WeakMap();
  function bounds(points) {
    if(!boundsCache.has(points)) {
      const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity];
      for(const q of points) for(let i=0;i<3;i++){low[i]=min(low[i],q[i]);high[i]=max(high[i],q[i]);}
      boundsCache.set(points,low.map((v,i)=>[v,high[i]-v]));
    }
    return boundsCache.get(points);
  }
  function sample(seed,stream,n) {
    let x=seed+Math.imul(stream+1,0x9e3779b9)+Math.imul(n,0x85ebca6b);
    x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
    return ((x^(x>>>16))>>>8)/16777216;
  }
  function forPlayback(project,salt=0) {
    return {...project,tracks:project.tracks.map(tr=>tr.motion?.fresh ?
      {...tr,motion:{...tr.motion,seed:tr.motion.seed^salt}} : tr)};
  }
  function clock(m,time) {
    const total=m.period+m.trail+m.gap;
    const cycle=m.loop==='once'?0:Math.floor(time/total+1e-7);
    const delay=m.randomDelay?m.gap*sample(m.seed,21,cycle):0;
    return {cycle,local:max(0,time-cycle*total)-delay};
  }
  // Uniform hemisphere; reversing the pass covers the opposite hemisphere.
  function angledScan(m,cycle,points,box) {
    const yaw_deg=360*sample(m.seed,0,cycle),pitch_deg=Math.acos(sample(m.seed,20,cycle))*180/PI;
    const normal=axis({yaw_deg,pitch_deg},'plane');
    const center=box.map(([low,span])=>low+span/2);
    let lo=Infinity,hi=-Infinity;
    for(const p of points) {
      const d=(p[0]-center[0])*normal[0]+(p[1]-center[1])*normal[1]+(p[2]-center[2])*normal[2];
      lo=min(lo,d);hi=max(hi,d);
    }
    return {yaw_deg,pitch_deg,normal,center,lo,span:hi-lo};
  }
  function pose(tr,m,box,cycle,local,scan) {
    const reverse=m.loop==='pingpong' && cycle%2;
    const t=reverse?m.period-local:local,phase=t/m.period;
    const base=at(tr,t),s={...base,params:{...base.params},pos:[...base.pos],opacity:1,phase};
    const elapsed=cycle*(m.period+m.gap+m.trail)+local;
    m.drivers.forEach(d=>{
      const slot=d.target,stream=streams.indexOf(slot)+2;
      const step=elapsed/(d.seconds||1),tick=Math.floor(step+1e-7);
      let event=cycle;
      if(d.trigger==='start') event=0;
      if(d.trigger==='interval') event=tick;
      if(d.trigger==='key') event=cycle*65+tr.keyframes.filter(k=>k.time<=t).length;
      let u=sample(m.seed,stream,event);
      if(d.mode==='ramp') u=phase;
      if(d.mode==='sine') u=.5-.5*cos(2*PI*step);
      if(d.mode==='noise') {
        const a=sample(m.seed,stream,tick),b=sample(m.seed,stream,tick+1),f=step-tick;
        u=a+(b-a)*f*f*(3-2*f);
      }
      const v=['choice','palette'].includes(d.mode)?d.values[Math.floor(u*d.values.length)]:d.lo+(d.hi-d.lo)*u;
      if(slot==='color') {
        const color=d.mode==='palette'?v.slice(1).match(/../g).map(x=>parseInt(x,16)):
          rgb({mode:'channel',channel:'channel6'},v/360).map(x=>d.value*(255+(x-255)*d.saturation));
        s.color={mode:'rgb',rgb:color};
      } else if(slot==='opacity') s.opacity=v;
      else if(positionKeys.includes(slot)) {
        const a=positionKeys.indexOf(slot);s.pos[a]=box[a][0]+v*box[a][1];
      } else s.params[slot]=v;
    });
    if(scan) {
      const {yaw_deg,pitch_deg,normal,center,lo,span}=scan;
      const back=m.sweep.direction==='reverse'||(m.sweep.direction==='random'&&sample(m.seed,1,cycle)<.5);
      const offset=lo+(back?1-phase:phase)*span;
      s.pos=center.map((v,i)=>v+offset*normal[i]);
      Object.assign(s.params,{yaw_deg,pitch_deg,band:max(1e-6,s.params.thickness*span/2)});
      s.axis=`${Math.round(yaw_deg)}° / ${Math.round(pitch_deg)}°`;s.back=!!reverse!==back;
      s.scan=scan;
    } else if(m.sweep) {
      const axes=[...m.sweep.axes].map(k=>positionKeys.indexOf(k));
      const available=axes.filter(i=>box[i][1]>1e-6);
      const a=available[Math.floor(sample(m.seed,0,cycle)*available.length)]??axes[0];
      const dir=m.sweep.direction,back=dir==='reverse'||(dir==='random'&&sample(m.seed,1,cycle)<.5);
      const f=back?1-phase:phase;
      s.pos[a]=box[a][0]+f*box[a][1];
      if(tr.obj.shape==='plane') {
        s.params.yaw_deg=a===1?90:0;s.params.pitch_deg=a===2?0:90;
        s.params.band=max(1e-6,s.params.thickness*box[a][1]/2);
      }
      s.axis='XYZ'[a];s.back=!!reverse!==back;
    }
    return s;
  }
  function resolve(tr,time,points) {
    if(!tr.motion) return at(tr,time);
    const m=tr.motion,{cycle,local}=clock(m,time);
    if(local<0) return {...at(tr,0),visible:false,cycle,after:0};
    const box=bounds(points),scan=m.sweep?.axes==='angle'?angledScan(m,cycle,points,box):null;
    const s=pose(tr,m,box,cycle,min(m.period,local),scan);
    s.cycle=cycle;s.after=max(0,local-m.period);
    if(s.after>m.trail) s.visible=false;
    return s;
  }
  // A finite, seekable exposure: take the brightest contribution of recent poses.
  function exposure(tr,time,points,s) {
    const m=tr.motion,samples=[];
    function add(q,weight) {
      if(q.visible) samples.push({pos:q.pos,light:influence(tr.obj.shape,q.params),weight:weight*(q.opacity??1)});
    }
    add(s,s.after?1-s.after/m.trail:1);
    if(m?.trail) {
      const {cycle,local}=clock(m,time);
      for(let n=1;n<8;n++) {
        const age=s.after+(m.trail-s.after)*n/8;
        if(age>local) break;
        add(pose(tr,m,bounds(points),cycle,local-age,s.scan),1-age/m.trail);
      }
    }
    return (x,y,z)=>{
      let b=0;
      for(const q of samples) if(q.weight>b) b=max(b,q.weight*q.light(x-q.pos[0],y-q.pos[1],z-q.pos[2]));
      return b;
    };
  }
  function load(a) {
    check(Array.isArray(a?.tracks) && Number.isFinite(a.duration) && a.duration>0);
    check(typeof (a.name??'Animation')==='string');
    check(a.background===undefined || backgrounds.includes(a.background),'Unknown animation background');
    // Import older named backgrounds as ordinary editable bottom tracks.
    const tracks=a.tracks.slice();
    if(a.background) for(const tr of JSON.parse(JSON.stringify(stockProjects[a.background].tracks))) {
      tr.obj.layer=-1;
      for(const k of tr.keyframes||[]) k.state.layer=-1;
      tracks.push(tr);
    }
    return {name:animationTitle(a.name)||'Animation',duration:a.duration,tracks:tracks.map(({obj,keyframes=[],motion,palette},i)=>{
      const {shape,obj_id=shape+'_'+i} = obj;
      check(Object.hasOwn(ranges,shape) && typeof obj_id==='string','Unknown object type or invalid name');
      check(Array.isArray(keyframes));
      const keys = keyframes.map(({time,state:s})=>{
        check(Number.isFinite(time) && time>=0 && s && vector(s.pos) && s.params && s.color,'Invalid keyframe');
        return {time,state:state(shape,s)};
      }).sort((a,b)=>a.time-b.time);
      // Older files can put a static pose directly on obj instead of a key.
      const staticPose=['pos','color','params','visible','layer'].some(k=>Object.hasOwn(obj,k));
      if(!keys.length && staticPose) keys.push({time:0,state:state(shape,obj)});
      if(palette!==undefined) check(shape==='ambient' && Array.isArray(palette) && palette.length>0 && palette.length<=8 &&
        palette.every(v=>typeof v==='string' && /^#[0-9a-f]{6}$/i.test(v)),'Invalid full-tree palette');
      return {obj:{shape,obj_id},keyframes:keys,...(palette?{palette:palette.slice()}:{}),
        ...(motion===undefined?{}:{motion:validateMotion(motion,shape)})};
    })};
  }
  // Python rounds exact halves to even.
  const round = x => x%1===.5 ? 2*Math.round((x-.5)/2) : Math.round(x);
  function at(track,t) {
    const keys=track.keyframes;
    if(!keys.length) return state(track.obj.shape);
    const i=keys.findIndex(k=>k.time>=t);
    if(i<0) return keys[keys.length-1].state;
    if(!i || keys[i].time===t) return keys[i].state;
    const left=keys[i-1], right=keys[i], a=left.state,b=right.state;
    const f=(t-left.time)/(right.time-left.time), near=f<.5?a:b;
    const mix=(v,w)=>v+(w-v)*f;
    const params={...a.params};
    for(const [k,v] of Object.entries(b.params)) params[k]=mix(a.params[k]??0,v);
    return {...near,params,pos:a.pos.map((v,j)=>mix(v,b.pos[j])),
      color:{...near.color,rgb:a.color.rgb.map((v,j)=>round(mix(v,b.color.rgb[j])))}};
  }
  function rgb(c,f) {
    if(c.mode==='rgb') return c.rgb;
    if(c.channel==='channel6') return [0,4,2].map(k=>255*clamp(Math.abs((6*f+k)%6-3)-1));
    const palette=[[255,0,0],[0,255,0],[0,0,255],[255,255,255],[255,153,25]];
    return palette[Number(c.channel.slice(7))-1] || palette[0];
  }
  function axis(p,shape) {
    if(shape==='plane') {
      const y=p.yaw_deg*PI/180, a=p.pitch_deg*PI/180;
      return [sin(a)*cos(y),sin(a)*sin(y),cos(a)];
    }
    const d=[p.dir_x,p.dir_y,p.dir_z], len=hypot(...d);
    return len<1e-6?[0,0,-1]:d.map(v=>v/len);
  }
  function helix(p) {
    return Array.from({length:200},(_,i)=>{
      const f=i/199, a=f*p.turns*2*PI+p.phase*PI/180;
      return [p.radius*cos(a),p.radius*sin(a),p.height*f];
    });
  }
  // Prepare once per object, not per LED.
  function influence(shape,p) {
    const fade=d=>clamp(1-d/max(.001,p.falloff));
    if(shape==='ambient') return ()=>1;
    if(shape==='sphere') return (x,y,z)=>fade(hypot(x,y,z)-p.radius);
    if(shape==='spiral') {
      const path=helix(p);
      return (x,y,z)=>{
        let best=Infinity;
        for(const q of path) best=min(best,(x-q[0])**2+(y-q[1])**2+(z-q[2])**2);
        return fade(sqrt(best)-p.tube_radius);
      };
    }
    const [u,v,w]=axis(p,shape);
    return (x,y,z)=>{
      const d=x*u+y*v+z*w;
      if(shape==='plane' && p.band) return clamp(1-Math.abs(d)/p.band);
      if(shape==='plane') return +(d<=0 && -d<=p.thickness*(1+1e-9));
      if(d<0 || d>p.height || !p.height) return 0;
      return fade(sqrt(max(0,x*x+y*y+z*z-d*d))-d/p.height*p.base_radius);
    };
  }
  function ambientColor(p,elapsed,count,tint,palette) {
    const freq=p.stride/256+p.cycles/count;
    const colors=palette?.map(hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16)));
    return (i,x,y,z)=>{
      let hue=elapsed*p.rate+(i-p.travel*elapsed)*freq,level=1-p.shade*(1-clamp(z/2));
      if(p.azimuth) hue+=p.azimuth*(Math.atan2(x,y)/(2*PI)+.5);
      if(p.sparkle>0) {
        const clock=elapsed*p.sparkle+sample(0,21,i),event=Math.floor(clock);
        level*=Math.exp(-5*(clock-event)/p.sparkle);
        hue+=sample(i,22,event);
      }
      hue-=Math.floor(hue);
      if(colors) return colors[Math.floor(hue*colors.length+1e-6)%colors.length].map((v,j)=>v*tint[j]*level/255);
      if(!freq&&!p.rate&&!p.azimuth&&!p.sparkle) return tint.map(v=>v*level);
      return [0,4,2].map((k,j)=>tint[j]*level*clamp(Math.abs((6*hue+k)%6-3)-1));
    };
  }
  function frame(project,t,points,base,elapsed=t) {
    const groups=new Map();
    for(const track of project.tracks) {
      const time=track.motion?elapsed:t,s=resolve(track,time,points);
      if(!s.visible) continue;
      if(!groups.has(s.layer)) groups.set(s.layer,[]);
      const color=rgb(s.color,s.phase??t/project.duration);
      const field=track.obj.shape==='ambient'?ambientColor(s.params,elapsed,points.length,color,track.palette):null;
      groups.get(s.layer).push({light:exposure(track,time,points,s),color,field});
    }
    const layers=[...groups.keys()].sort((a,b)=>a-b).map(k=>groups.get(k));
    return points.map(([x,y,z],i)=>{
      const out=base?[...base[i]]:[0,0,0];
      for(const layer of layers) {
        const sum=[0,0,0];
        let coverage=0;
        for(const {light,color,field} of layer) {
          const pixel=field?field(i,x,y,z):color;
          const b=light(x,y,z);
          coverage=max(coverage,b);
          for(let j=0;j<3;j++) sum[j]+=b*pixel[j];
        }
        for(let j=0;j<3;j++) out[j]=out[j]*(1-coverage)+min(255,sum[j]);
      }
      return out.map(v=>min(255,v));
    });
  }
  function serialize(project) {
    // Python infers a NumPy integer array for [0,0,-1] and cannot normalize
    // it in place. Keep integral direction components as JSON floats.
    return JSON.stringify(project,null,2).replace(/^( +"dir_[xyz]": -?\d+)(?=,?$)/gm,'$1.0');
  }
  function adjacent(track,t,direction,duration) {
    let previous;
    for(const {time} of track?.keyframes ?? []) {
      if(time>duration) break;
      if(direction>0 && time>t+.0001) return time;
      if(time<t-.0001) previous=time;
    }
    return direction<0 ? previous : undefined;
  }

  return {forPlayback,resolve,exposure,limits,validateMotion,influence,adjacent,ranges,normalize,load,serialize,state,at,rgb,axis,helix,frame,clamp};
})();

function paintPlaying(name) {
  const bar=document.getElementById('playingBar');
  bar.dataset.name=name;document.getElementById('pauseMovie').disabled=!name;

  for(const b of document.querySelectorAll('#savedList [data-tree]')) {
    b.setAttribute('aria-pressed',String(b.dataset.tree===name));
  }
}

async function treeRequest(path,init={}) {
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
  try {
    const res=await fetch(path,{...init,cache:'no-store',signal:controller.signal});
    const text=await res.text();
    if(!res.ok) throw Error(text.slice(0,140)||`Tree error ${res.status}`);
    return {text,rev:res.headers.get('X-Revision')};
  } finally {clearTimeout(timer);}
}
const animationEndpoint=name=>'/animation?name='+encodeURIComponent(name);
async function saveAnimation(project,name,rev,catalog) {
  if(project.tracks.some(tr=>tr.motion?.randomDelay) && !(catalog.motionVersion>=3)) throw Error('Update firmware for random timing.');
  if(project.tracks.some(tr=>tr.obj.shape==='ambient') && !catalog.fullTree) throw Error('Update the tree firmware for full-tree tracks, or save to computer.');
  if(project.tracks.some(tr=>tr.motion?.sweep?.axes==='angle') && !(catalog.motionVersion>=2)) throw Error('Update the tree firmware for random angles, or save to computer.');
  if(project.tracks.some(tr=>tr.motion) && !catalog.motionVersion) throw Error('Update the tree firmware for Motion playback, or save to computer.');
  const text=Animator.serialize(project);
  if(new Blob([text]).size>catalog.maxBytes) throw Error('Too large for tree.');
  const path=animationEndpoint(name);
  await treeRequest(path+'&rev='+encodeURIComponent(rev),{
    method:'PUT',headers:{'Content-Type':'application/json'},body:text
  });
  const saved=await treeRequest(path);
  if(!saved.rev || saved.text!==text) throw Error('Could not verify saved file. Refresh before retrying');
  return saved;
}

// BEGIN scan leveling (also embedded by bundle_guided.py)
function levelScan(p) {
  if(p.levelDegrees!=null) return;
  // Estimate the trunk from equal-height slices. Give each slice equal weight
  // even if one side of the tree was photographed more often than the other.
  const points=p.raw.filter(Boolean);
  if(points.length<48) return;
  const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)];
  let axis=[0,0,1];
  // Shortest rotation from the fitted axis to +Z; no rescaling or reflection.
  function rotate([x,y,z]) {
    const [a,b,c]=axis,t=z+(a*x+b*y)/(1+c);
    return [x-a*t,y-b*t,a*x+b*y+c*z];
  }
  for(let pass=0;pass<6;pass++) {
    const rows=points.map(rotate).sort((a,b)=>a[2]-b[2]);
    const low=rows[Math.floor(rows.length*.02)][2],high=rows[Math.floor(rows.length*.98)][2];
    if(!(high>low)) return;
    const bands=Array.from({length:10},()=>[]);
    for(const row of rows) bands[Math.floor(9.5*(row[2]-low)/(high-low)+.25)]?.push(row);
    const centers=bands.filter(b=>b.length>=4).map(b=>[0,1,2].map(k=>{
      const values=b.map(q=>q[k]).sort((a,b)=>a-b),trim=Math.floor(b.length*.1);
      return values.slice(trim,b.length-trim).reduce((s,v)=>s+v,0)/(b.length-2*trim);
    }));
    if(centers.length<6) return;
    // Median of widely separated slopes limits the impact of obscured levels.
    const slopes=[[],[]];
    for(const u of centers) for(const v of centers) if(v[2]-u[2]>.35*(high-low)) {
      for(let k=0;k<2;k++) slopes[k].push((v[k]-u[k])/(v[2]-u[2]));
    }
    if(slopes[0].length<3) return;
    const [x,y]=slopes.map(median);
    if(Math.hypot(x,y)<.01) break;
    // Transform the residual direction back to the original coordinate frame.
    const [a,b,c]=axis,t=1-(a*x+b*y)/(1+c),len=Math.hypot(x,y,1);
    axis=[(x+a*t)/len,(y+b*t)/len,(c-a*x-b*y)/len];
    if(axis[2]<.819) return; // ambiguous or not an upright tree (over 35 degrees)
  }
  const degrees=Math.acos(axis[2])*180/Math.PI;
  if(!(degrees>=1)) return;
  const rotated=points.map(rotate);
  const origin=[0,1,2].map(k=>{
    const values=rotated.map(q=>q[k]),lo=Math.min(...values);
    return k===2?lo:(lo+Math.max(...values))/2;
  });
  const transform=q=>q && rotate(q).map((v,k)=>v-origin[k]);
  p.raw=p.raw.map(transform);p.final=p.final.map(transform);p.levelDegrees=degrees;
}
// END scan leveling

function createPlaybackList() {
  const $=id=>document.getElementById(id),list=$('savedList');
  let generation=0;

  const message=(text,error=false)=>{
    setText('movieMessage',text);$('movieMessage').classList.toggle('error',error);
  };

  async function play(name) {
    if(offline) return consoleView.choose(name);
    const buttons=[$('pauseMovie'),$('refreshMovies'),...list.querySelectorAll('button')];
    buttons.forEach(b=>b.disabled=true);message('Starting '+name+'…');
    try {
      await treeRequest('/animation/play?name='+encodeURIComponent(name),{method:'POST'});
      consoleView.invalidate();
      const confirmed=await fetchStatus();
      if(confirmed?.animation!==name) throw Error('Playback not confirmed.');
      message('');
    } catch(err) {message(err.message,true);}
    finally {buttons.forEach(b=>b.disabled=false);paintPlaying($('playingBar').dataset.name||'');}
  }
  async function refresh() {
    const id=++generation;let names=offline?examples:[],hint='';
    if(!offline) {
      message('Loading tree animations…');
      try {names=JSON.parse((await treeRequest('/animations')).text).names.sort();}
      catch {hint='Could not load animations. Try refreshing.';}
    }
    if(id!==generation) return;
    list.replaceChildren();


    for(const name of names) {
      const button=document.createElement('button');
      button.type='button';button.dataset.tree=name;
      button.textContent=animationTitle(name)||name;
      button.onclick=()=>play(name);
      list.append(button);
    }
    paintPlaying($('playingBar').dataset.name||'');
    $('emptyLibrary').hidden=!!list.children.length;
    message(hint);
  }
  const upload=$('uploadMovies'),picker=$('movieFiles'),status=$('uploadStatus');
  upload.hidden=offline;
  upload.onclick=()=>picker.click();
  picker.onchange=async()=>{
    const files=Array.from(picker.files);
    picker.value='';
    if(offline||!files.length||picker.disabled) return;
    picker.disabled=true;upload.disabled=true;
    status.classList.remove('error');status.textContent='Checking tree library…';
    const issues=[],saved=[];
    try {
      const catalog=JSON.parse((await treeRequest('/animations')).text);
      if(!Array.isArray(catalog.names)) throw Error('Tree library not supported');
      const names=new Set(catalog.names);
      // The tree has one staging file. Finish and verify each write in order.
      for(const [i,file] of files.entries()) {
        status.textContent=`Uploading ${i+1} of ${files.length} · ${file.name}`;
        try {
          const data=JSON.parse(await file.text());
          const project=Animator.load(data);
          if(!project.tracks.length || project.tracks.length>32) throw Error('Expected 1–32 animation tracks');
          const name=animationTitle(data.name||file.name.replace(/\.json$/i,''));
          if(name.length>32) throw Error('Use a title of 32 characters or fewer');
          if(!name) throw Error('Missing animation name');
          let rev='new';
          if(names.has(name)) {
            rev=(await treeRequest(animationEndpoint(name))).rev;
            if(!rev) throw Error('Missing file revision');
            if(!confirm(`Replace “${name}” on the tree with ${file.name}?`)) {
              issues.push(file.name+': skipped');continue;
            }
          }
          await saveAnimation({...project,name},name,rev,catalog);
          names.add(name);saved.push(name);
        } catch(err) {issues.push(file.name+': '+err.message);}
      }
      await refresh();
      status.textContent=[`Uploaded ${saved.length} of ${files.length}`+(saved.length?' · '+saved.join(', '):''),...issues].join('\n');
      status.classList.toggle('error',issues.length>0);
    } catch(err) {status.textContent=err.message;status.classList.add('error');}
    finally {picker.disabled=false;upload.disabled=false;}
  };
  $('refreshMovies').onclick=refresh;
  return {refresh};
}

function bundledPoints(raw=false) {
  const bundled=[[-13,25,92],[-17,11,3],[-22,16,3],[-74,75,8],[-54,83,21],[-104,84,15],[-122,124,44],[-117,132,107],[-64,85,101],[-18,118,87],[-50,50,72],[2,87,74],[-24,24,76],[-11,18,59],[-48,100,45],[18,43,7],[-12,18,58],[34,41,3],[18,53,13],[16,42,6],[40,76,3],[32,98,7],[44,158,36],[44,159,56],[48,206,112],[38,146,106],[48,89,106],[91,92,82],[98,56,77],[32,20,85],[66,25,67],[4,36,81],[49,35,23],[30,32,3],[24,24,6],[71,-20,12],[77,-17,10],[96,-21,11],[108,-6,14],[135,-32,3],[178,-46,23],[199,-36,101],[134,0,64],[86,20,55],[45,48,3],[17,10,76],[52,0,35],[0,-22,37],[-5,-11,2],[56,-56,24],[16,-36,43],[50,-67,3],[28,-88,28],[56,-59,2],[40,-74,25],[50,-83,12],[84,-106,52],[54,-82,41],[26,-134,63],[34,-128,66],[-12,-106,18],[25,-122,36],[-9,-71,6],[2,-64,15],[-42,-54,19],[-11,-14,2],[-33,-32,13],[-19,-104,14],[-49,-100,22],[-56,-122,25],[-69,-93,80],[-81,-88,73],[-126,-42,48],[-54,-40,8],[-116,-15,16],[-62,-34,9],[-24,0,3],[-23,-2,3],[-26,10,93],[-54,-15,11],[-53,-20,10],[-98,-3,21],[-86,-18,14],[-153,-11,30],[-153,-26,33],[-127,-33,23],[-125,12,56],[-45,20,45],[-39,11,39],[-94,56,14],[-62,37,64],[-58,32,40],[-53,48,62],[-48,42,37],[-75,27,10],[-84,67,12],[-95,57,15],[-125,55,52],[-112,-15,80],[-36,29,80],[-40,6,26],[-7,22,67],[-20,46,111],[-6,18,68],[-12,57,44],[-16,60,43],[1,76,37],[-6,83,35],[-40,105,24],[-20,144,38],[14,220,62],[3,184,66],[-14,136,86],[37,104,100],[8,53,99],[11,43,66],[12,43,64],[37,-21,129],[12,41,64],[32,55,49],[18,51,94],[81,118,67],[94,156,85],[79,124,149],[93,117,150],[53,62,151],[20,39,107],[32,17,111],[21,10,129],[14,-5,167],[0,25,98],[33,9,73],[35,-2,105],[87,38,128],[86,6,184],[106,-2,164],[89,-13,150],[48,4,134],[29,9,89],[-8,-36,84],[38,-12,114],[87,-36,114],[122,-58,103],[130,18,138],[138,-38,133],[119,4,174],[138,24,155],[106,15,140],[94,10,168],[33,-6,144],[-8,-18,162],[11,-45,166],[1,-51,134],[25,-69,96],[42,-108,106],[55,-117,140],[74,-110,116],[106,-121,160],[44,-88,192],[76,-80,202],[13,-48,168],[0,-45,85],[-9,-31,163],[14,-59,100],[-9,-29,110],[2,-44,62],[9,-46,95],[-4,-122,77],[7,-120,46],[30,-152,47],[10,-183,73],[-10,-151,69],[-31,-212,105],[-18,-132,87],[-10,-115,81],[-60,-127,121],[-42,-96,101],[-8,-87,86],[-18,-32,90],[-74,-65,64],[-64,-42,38],[-56,-30,74],[-73,-60,30],[-96,-48,43],[-79,-82,86],[-78,-63,84],[-73,-82,108],[-41,-30,87],[-58,-50,52],[-38,1,116],[-36,3,120],[-22,2,151],[-45,18,128],[-51,18,123],[-43,11,86],[-96,0,100],[-78,24,91],[-93,8,93],[-76,4,111],[-59,0,129],[-23,40,118],[-8,40,141],[-22,53,116],[-30,69,83],[-55,83,96],[-15,82,108],[5,86,126],[-17,65,159],[9,66,92],[-9,33,146],[11,29,152],[48,3,184],[10,4,159],[22,0,168],[5,21,149],[56,70,142],[72,78,142],[104,74,184],[98,70,209],[94,28,244],[56,11,216],[89,-22,182],[52,-2,181],[-21,-26,134],[54,13,167],[13,-39,181],[70,-58,188],[70,-65,144],[62,-92,190],[82,-66,170],[55,-47,191],[19,-41,183],[20,-55,180],[7,-45,180],[23,-58,188],[1,-57,181],[-8,-102,192],[36,-71,203],[18,-78,235],[11,-50,217],[-2,-55,174],[0,-46,173],[-16,-37,167],[-19,-40,162],[-24,-49,160],[-36,-58,162],[-68,-115,206],[-59,-120,202],[-61,-109,205],[-88,-102,142],[-32,-37,112],[-42,-28,62],[-58,-47,63],[-15,-84,87],[-19,-66,124],[-60,-78,138],[-25,-46,159],[-77,15,119],[-11,-18,168],[-60,15,160],[-47,14,185],[-38,-14,164],[-93,34,170],[-52,-18,152],[-76,6,162],[-75,-23,196],[-83,-11,196],[-36,9,166],[-44,26,196],[-36,21,195],[-27,40,194],[-40,48,184],[-61,25,159],[-69,37,164],[-113,78,219],[-81,53,205],[-48,29,191],[-15,114,226],[-31,52,185],[-20,30,167],[4,61,214],[33,86,196],[-14,36,156],[38,83,148],[36,98,124],[0,74,136],[22,130,141],[-25,101,155],[-29,98,157],[-24,183,191],[-27,131,173],[-12,140,232],[-20,72,190],[-9,66,224],[22,86,199],[-6,11,196],[43,76,165],[32,46,156],[13,3,180],[57,21,203],[29,37,201],[34,27,171],[15,37,222],[46,-5,224],[45,-6,221],[53,-9,221],[71,2,217],[62,6,238],[108,-19,230],[53,-13,225],[33,5,257],[47,-10,222],[-10,-20,257],[35,-22,223],[37,-25,223],[40,-65,217],[12,-110,228],[42,-108,228],[-21,-125,230],[13,-48,228],[-17,-32,267],[-24,-38,169],[-40,-100,212],[-18,-76,262],[-33,-90,256],[-30,-66,248],[-31,-29,177],[-22,13,221],[-38,-7,267],[-72,-3,226],[-71,-2,230],[-108,-31,219],[-90,-42,183],[-75,-42,170],[-119,0,204],[-98,-19,198],[-94,-54,190],[-90,8,206],[-104,-37,212],[-65,1,214],[-54,15,227],[6,40,221],[-19,7,221],[-35,24,211],[-49,34,207],[-58,47,228],[-46,66,179],[-52,44,269],[-3,34,234],[9,42,224],[33,26,259],[18,30,224],[1,54,227],[16,112,233],[34,67,238],[47,115,220],[56,102,219],[53,62,226],[17,8,266],[11,38,303],[29,9,262],[52,-4,259],[47,16,257],[120,18,272],[100,-13,268],[138,-41,276],[54,-3,260],[39,15,301],[38,15,301],[-8,-35,259],[18,6,259],[39,-35,254],[56,-51,270],[-12,-110,289],[79,-142,282],[40,-62,301],[-2,-35,267],[-27,-16,271],[-12,-31,260],[0,-116,272],[-6,-143,299],[-34,-74,248],[-24,-128,322],[-36,-85,317],[-33,-29,264],[-22,-30,285],[-48,-10,274],[-43,18,270],[-49,-7,267],[-59,-11,265],[-53,-5,309],[-60,18,302],[-46,11,286],[-54,52,266],[4,33,266],[-11,46,261],[-28,42,263],[-74,63,342],[-10,48,299],[24,90,296],[-24,52,322],[24,106,282],[-10,80,271],[48,29,260],[46,34,291],[83,4,281],[44,16,304],[64,5,294],[29,14,300],[1,5,336],[27,10,290],[77,-19,330],[41,6,290],[78,-17,338],[30,14,304],[30,-1,333],[19,1,299],[-1,-45,317],[0,-23,293],[7,-33,292],[15,-26,221],[35,-6,293],[97,-84,298],[50,-67,300],[42,-20,324],[-4,-34,293],[-61,-37,364],[-28,-2,317],[-103,11,297],[-101,-2,302],[-26,-46,336],[-21,-42,330],[-24,-14,308],[-31,-5,321],[-32,-4,322],[-69,3,360],[-23,40,328],[-38,50,348],[30,91,300],[-48,32,300],[-46,-3,319],[-91,47,334],[-45,34,302],[-40,106,306],[-4,26,308],[-6,108,310],[22,39,310],[10,24,326],[66,28,323],[46,-37,319],[22,-40,355],[99,-12,387],[44,-23,318],[38,-15,316],[15,-7,320],[14,-30,321],[6,-5,344],[-10,-15,354],[-42,4,378],[-40,4,318],[-64,21,374],[-34,-1,351],[-29,-2,350],[-31,31,343],[-5,33,357],[-16,27,382],[-17,29,381],[-31,2,400],[-29,-2,400],[4,32,371],[-29,90,399],[0,124,415],[13,80,368],[54,80,360],[96,35,326],[123,41,340],[69,16,356],[83,10,358],[17,-26,361],[14,-40,390],[19,-42,355],[9,-31,358],[-7,-41,354],[-57,10,370],[-42,18,372],[-83,50,372],[-32,28,348],[-94,20,413],[-14,8,384],[-45,11,444],[5,16,434],[23,3,380],[20,5,402],[88,-45,424],[-5,-33,399],[84,-3,369],[46,2,366],[96,9,358],[20,-9,378],[50,1,321],[4,-27,383],[-22,-11,386],[20,-28,410],[-11,-29,394],[-7,-110,441],[-42,-24,408],[2,10,444],[-46,48,384],[-14,35,393],[37,-15,402],[-10,42,393],[8,31,373],[25,51,417],[32,12,393],[28,10,408],[65,-27,420],[28,0,430],[20,-3,449],[27,0,423],[1,-69,416],[53,5,389],[38,-21,373],[14,-50,356],[56,-8,366],[31,-22,384],[7,-31,410],[23,-4,429],[23,5,433],[-14,-36,432],[4,2,461],[2,-22,459],[11,-41,423],[8,-42,418],[-51,11,400],[13,-47,391],[16,-41,378],[-4,-35,386],[-6,-24,343],[-46,5,413],[8,6,354],[26,27,408],[37,42,437],[41,-33,433],[-4,-41,374],[10,-6,384],[-40,-57,374],[-8,-18,362],[-18,-29,411],[-18,-21,352],[-17,-13,292]];
  if(raw) return bundled;
  return Animator.normalize(bundled.map(([x,y,z])=>({x,y,z})));
}

function animationTitle(value) {
  return String(value||'').replaceAll('&',' and ').toLowerCase().split(/[^a-z0-9]+/)
    .filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
}

function createEditor() {
  const $=id=>document.getElementById(id);
  const {at,clamp,normalize,load,state,ranges}=Animator;
  const copy=obj=>JSON.parse(JSON.stringify(obj));
  const blank=()=>({name:'New Animation',duration:5,tracks:[]});
  // Bundled snapshots allow first use without a server or a file picker.
  const defaultPoints=bundledPoints();
  let points=defaultPoints, source='corrected.json';
  let project=example('Candy Cane Swirl');
  let selected=0,t=0,zoom=1,playing=false,raf,last,filename='',dirty=false;
  const undo=[],redo=[];
  const track=()=>project.tracks[selected];
  const current=()=>track()?.keyframes.find(k=>Math.abs(k.time-t)<.0001);
  const snapshot=()=>JSON.stringify({project,selected,t,filename});
  const note=(text,error=false)=>{
    $('notice').hidden=!error;$('notice').textContent=error?text:'';
    $('status').textContent=text;$('status').classList.toggle('error',error);
  };
  // The backing file belongs to the document, not an undo entry.
  let binding=null, catalog=null, busy=false;
  const hosted=location.protocol==='http:' || location.protocol==='https:';
  function showOrigin() {
    const label=binding ? (binding.kind==='tree'?'Tree':'Example')+' / '+binding.name : filename || 'Untitled';
    $('origin').textContent=label+(dirty?' • Edited':'');$('origin').title=label;

    $('treeSave').textContent=binding?.kind==='tree'?'Update tree':'Save to tree';
  }
  function restore(data) {
    const s=JSON.parse(data);
    project=load(s.project);selected=s.selected;t=s.t;filename=s.filename;
  }
  note('Candy Cane Swirl');
  window.addEventListener('beforeunload',event=>{
    if(!dirty) return;
    event.preventDefault();event.returnValue=true;
  });
  function checkpoint() {
    pause();undo.push(snapshot());if(undo.length>100) undo.shift();redo.length=0;dirty=true;
  }
  function change(fn) {checkpoint();fn();refresh();showOrigin();}
  function historyStep(from,to) {
    if(!from.length) return;
    pause();to.push(snapshot());restore(from.pop());dirty=true;refresh();showOrigin();
  }
  $('undo').onclick=()=>historyStep(undo,redo);
  $('redo').onclick=()=>historyStep(redo,undo);
  function replace(next,name='',target=null) {
    if(dirty && !confirm('Discard unsaved changes and switch animations?')) return;
    pause();pass=0;motionTab(!!next.tracks[0]?.motion);project=next;selected=next.tracks.length?0:-1;t=0;zoom=1;filename=name;
    binding=target;dirty=false;undo.length=redo.length=0;refresh();showOrigin();options();
  }
  $('fresh').onclick=()=>replace(blank());
  async function readJSON(file,accept) {
    if(!file) return;
    try {accept(JSON.parse(await file.text()),file.name);}
    catch(err) {note('Cannot open '+file.name+': '+err.message,true);}
  }
  function picker(button,input,accept) {
    $(button).onclick=()=>$(input).click();
    $(input).onchange=e=>{
      readJSON(e.target.files[0],accept);
      e.target.value='';
    };
  }
  function openProject(data,name) {replace(load(data),name);}
  function importLEDs(rows,name) {
    points=normalize(rows);source=name;resetCamera();refresh();note('Preview coordinates loaded');
  }
  $('deviceMap').hidden=!hosted;
  async function loadTreeMap(automatic=false) {
    const previous=points;
    try {
      const status=JSON.parse((await request('/status')).text);
      if(!status.coords_loaded || !status.coord_count) throw Error('No LED map on the tree');
      const data=JSON.parse((await request('/animation/coordinates')).text);
      if(automatic && points!==previous) return;
      importLEDs((data.leds??data).slice(0,status.coord_count),'Tree LEDs');
    } catch(err) {if(!automatic) note(err.message,true);}
  }
  $('deviceMap').onclick=()=>loadTreeMap();
  if(hosted) loadTreeMap(true);
  picker('openProject','projectFile',openProject);
  picker('importLED','ledFile',importLEDs);
  $('defaultLED').onclick=()=>{
    points=defaultPoints;source='corrected.json';resetCamera();refresh();note('Bundled coordinates restored');
  };
  $('studio').ondragover=e=>e.preventDefault();
  $('studio').ondrop=e=>{
    e.preventDefault();
    if(e.dataTransfer.files.length!==1) return note('Drop one JSON file at a time.');
    readJSON(e.dataTransfer.files[0],(data,name)=>{
      if(Array.isArray(data?.tracks)) openProject(data,name);
      else importLEDs(data,name);
    });
  };
  async function saveComputer(copyName=null) {
    const data=copyName===null?project:{...project,name:copyName};
    const suggestedName=animationTitle(data.name)+'.json';
    const text=Animator.serialize(data);
    const download=()=>{
      const a=document.createElement('a');
      a.download=suggestedName;
      a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      note('Download requested · '+suggestedName);
    };
    // Device HTTP pages and Firefox use a standard download.
    if(!window.showSaveFilePicker || !window.isSecureContext) {download();return;}
    try {
      const handle=await window.showSaveFilePicker({suggestedName,
        types:[{description:'Tree animation',accept:{'application/json':['.json']}}]});
      const stream=await handle.createWritable();
      await stream.write(text);await stream.close();
      if(await (await handle.getFile()).text()!==text) throw Error('File contents could not be verified');
      if(!copyName && !binding && Animator.serialize(project)===text) {dirty=false;showOrigin();}
      note('Saved to computer · '+handle.name);
    } catch(err) {
      if(err.name==='SecurityError') download();
      else if(err.name!=='AbortError') note('Save failed: '+err.message,true);
    }
  }
  $('save').onclick=()=>saveComputer();
  function options() {
    const select=$('library'), active=binding ? binding.kind+':'+binding.name : '';
    select.replaceChildren(new Option('Open animation…',''));
    select.options[0].disabled=true;
    for(const [kind,title,names] of [['tree','Tree',catalog?.names||[]],['example','Examples',offline?examples:['Random Plane Scan']]]) {
      const group=document.createElement('optgroup');group.label=title;
      for(const name of [...names].sort()) group.append(new Option(animationTitle(name)||name,kind+':'+name));
      if(names.length) select.append(group);
    }
    select.value=active;if(select.selectedIndex<0) select.selectedIndex=0;
    $('reloadEntry').hidden=!binding || (binding.kind==='tree' && !catalog);
    $('treeSave').disabled=!catalog;
    $('destination').options[1].disabled=!catalog;
    $('connection').textContent=catalog ? `${catalog.names.length} on tree · ${Math.floor(catalog.free/1024)} KiB free` : '';
    showOrigin();
  }
  const request=treeRequest;
  async function sync() {
    if(hosted) {
      catalog=null;
      const data=JSON.parse((await request('/animations')).text);
      if(!Array.isArray(data.names)) throw Error('Tree library not supported');
      catalog=data;
    }
    options();
  }
  async function operation(fn) {
    if(busy) return;
    busy=true;pause();$('studio').inert=true;note('Working…');
    try {await fn();}
    catch(err) {note(err.message+' · Your edits are still here.',true);}
    finally {busy=false;$('studio').inert=false;options();}
  }
  $('sync').onclick=()=>operation(async()=>{await sync();note('Library refreshed');});
  const endpoint=animationEndpoint;
  async function readEntry(kind,name) {
    if(kind==='example') return {text:Animator.serialize(example(name))};
    if(kind==='tree') {
      const entry=await request(endpoint(name));
      if(!entry.rev) throw Error('Tree did not return a file revision');
      return entry;
    }
    throw Error('Unknown animation source');
  }
  $('reloadEntry').onclick=()=>openEntry(binding.kind+':'+binding.name);
  $('library').onchange=()=>openEntry($('library').value);
  function openEntry(value) {
    const colon=value.indexOf(':');
    if(colon<0) return;
    const kind=value.slice(0,colon),name=value.slice(colon+1);
    operation(async()=>{
      const {text,rev}=await readEntry(kind,name);
      replace(load(JSON.parse(text)),name+'.json',{kind,name,rev});
      note('Ready · '+project.name);
    });
  }
  function storeTree(copyName=null) {
    if(!catalog) {note('Refresh the library or save to your computer.',true);return;}

    const updating=copyName===null && binding?.kind==='tree';
    const name=updating?binding.name:animationTitle(copyName??project.name);
    if(!/^[a-zA-Z0-9 _-]{1,32}$/.test(name)) {showCopy('tree',name);return;}
    operation(async()=>{
      const data=copyName===null?project:{...project,name};
      const saved=await saveAnimation(load(data),name,updating?binding.rev:'new',catalog);
      if(copyName!==null) {project=data;undo.length=redo.length=0;}
      binding={kind:'tree',name,rev:saved.rev};filename=name+'.json';dirty=false;
      refresh();showOrigin();
      try {await sync();} catch {note('Saved. Refresh the library.',true);return;}
      note('Saved to tree · '+name);
    });
  }
  $('treeSave').onclick=()=>storeTree();
  function showCopy(kind,name) {
    pause();$('copyName').setCustomValidity('');$('destination').value=kind;
    $('copyName').value=(kind==='tree'?name.replace(/[^a-z0-9 _-]/gi,'_'):name).slice(0,32);
    $('copyDialog').showModal();$('copyName').select();
  }
  $('copyProject').onclick=()=>showCopy(binding?.kind==='tree' && catalog?'tree':'computer',project.name+' copy');
  $('copyName').oninput=$('destination').onchange=()=>$('copyName').setCustomValidity('');
  $('cancelCopy').onclick=()=>$('copyDialog').close();
  $('copyDialog').querySelector('form').onsubmit=e=>{
    e.preventDefault();const name=animationTitle($('copyName').value);
    if(!name) return;
    if($('destination').value==='tree' && !/^[a-zA-Z0-9 _-]{1,32}$/.test(name)) {
      $('copyName').setCustomValidity('Use plain letters, numbers, spaces, _ or -');
      $('copyName').reportValidity();return;
    }
    $('copyDialog').close();
    if($('destination').value==='tree') storeTree(name);else saveComputer(name);
  };
  $('title').onchange=e=>change(()=>{project.name=animationTitle(e.target.value)||'New Animation';filename='';});
  for(const name of backgrounds) $('background').add(new Option(name,name));
  $('background').onchange=e=>{
    const name=e.target.value;if(!name)return;
    e.target.value='';
    change(()=>{
      const layer=Math.min(0,...project.tracks.flatMap(tr=>tr.keyframes.map(k=>k.state.layer)))-1;
      for(const tr of example(name).tracks) {
        for(const k of tr.keyframes) k.state.layer=layer;
        append(tr);
      }
    });
  };
  $('duration').onchange=e=>{
    const d=e.target.valueAsNumber;
    if(!(d>0)) return refresh();
    change(()=>{project.duration=d;t=Math.min(t,d);zoom=1;});
    if(project.tracks.some(tr=>tr.keyframes.some(k=>k.time>d))) note('Keys past duration are preserved. Extend duration to edit them.');
  };
  const sortKeys=()=>track().keyframes.sort((a,b)=>a.time-b.time);
  function ensureKey() {
    let k=current();
    if(!k) { k={time:t,state:copy(at(track(),t))};track().keyframes.push(k);sortKeys(); }
    return k.state;
  }
  $('key').onclick=()=>change(ensureKey);
  $('delKey').onclick=()=>change(()=>{const keys=track().keyframes;keys.splice(keys.indexOf(current()),1);});
  function append(tr) {
    selected=project.tracks.push(tr)-1;
    requestAnimationFrame(()=>{$('scroll').scrollTop=$('scroll').scrollHeight;});
  }
  $('add').onchange=e=>{
    const shape=e.target.value;if(!shape) return;e.target.value='';
    change(()=>{
      pass=0;t=0;$('scroll').scrollLeft=0;
      let i=project.tracks.length;
      while(project.tracks.some(tr=>tr.obj.obj_id===shape+'_'+i)) i++;
      append({obj:{shape,obj_id:shape+'_'+i},keyframes:[{time:0,state:state(shape,{pos:[0,0,1]})}]});
    });
  };
  $('duplicate').onclick=()=>change(()=>{const tr=copy(track());tr.obj.obj_id+=' copy';append(tr);});
  $('remove').onclick=()=>change(()=>{project.tracks.splice(selected,1);selected=Math.min(selected,project.tracks.length-1);});
  $('objectName').onchange=e=>change(()=>track().obj.obj_id=e.target.value);
  ['Red','Green','Blue','White','Orange','Rainbow'].forEach((label,i)=>$('channel').add(new Option(`${i+1} · ${label}`,'channel'+(i+1))));
  for(const id of ['visible','layer','mode','rgb','channel']) $(id).onchange=e=>change(()=>{
    const s=ensureKey(),v=e.target.value;
    if(id==='visible') s.visible=e.target.checked;
    else if(id==='layer') s.layer=clamp(Math.round(+v),-99,99);
    else if(id==='rgb') s.color.rgb=v.slice(1).match(/../g).map(h=>parseInt(h,16));
    else s.color[id]=v;
  });
  let builtShape,fields=[];
  function buildFields(shape) {
    builtShape=shape;fields=[];$('position').replaceChildren();$('params').replaceChildren();
    function field(id,[_,lo,hi,label],group,key) {
      const row=document.createElement('div');row.className='field';
      row.innerHTML=`<label for="${id}">${label}</label><input type="range" aria-label="${label} slider"><input type="number" id="${id}">`;
      $(group==='pos'?'position':'params').append(row);
      const [slider,number]=row.querySelectorAll('input');
      let active=false;
      for(const input of [slider,number]) {
        Object.assign(input,{min:lo,max:hi,step:.001});
        input.oninput=()=>{
          if(!Number.isFinite(input.valueAsNumber)) return;
          if(!active) {checkpoint();active=true;}
          const v=clamp(input.valueAsNumber,lo,hi);
          ensureKey()[group][key]=v;
          (input===number?slider:number).value=v;
          lanes();draw();
        };
        input.onchange=input.onblur=()=>{
          if(active){active=false;showOrigin();}inspect();
        };
      }
      fields.push({slider,number,group,key});
    }
    $('position').previousElementSibling.hidden=shape==='ambient';
    if(shape!=='ambient') ['X','Y','Z'].forEach((label,i)=>field('pos'+label,[0,i===2?0:-2,i===2?3:2,label],'pos',i));
    for(const [key,info] of Object.entries(ranges[shape])) field(key,info,'params',key);
  }
  // Keep editable base keys separate from the resolved poses used for drawing.
  let pass=0,motionOpen=false,displayedTrack,displayedRule;
  const absoluteTime=()=>pass*project.duration+t;
  const resolved=tr=>Animator.resolve(tr,tr.motion?absoluteTime():t,points);
  const randomSeed=()=>Math.floor(Math.random()*2147483648);
  function motionTab(open) {
    motionOpen=open;
    $('baseTab').setAttribute('aria-pressed',!open);$('motionTab').setAttribute('aria-pressed',open);
    $('basePanel').hidden=open;$('motionPanel').hidden=!open;
  }
  $('baseTab').onclick=()=>{motionTab(false);inspect();};
  $('motionTab').onclick=()=>{motionTab(true);motionInspector();inspect();};
  $('motionPass').onchange=e=>{pause();pass=clamp(Math.round(+e.target.value)||1,1,999999)-1;refresh();};
  function motionInspector() {
    const tr=track();if(!tr) return;
    const m=tr.motion,shape=tr.obj.shape,limits=Animator.limits(shape);
    const parent=$('motionFields');
    $('motionTab').textContent=m?'Motion •':'Motion';$('motionNote').hidden=!m;
    if(displayedTrack===tr && displayedRule===m) return;
    displayedTrack=tr;displayedRule=m;parent.replaceChildren();
    function el(root,tag,text='',cls='') {
      const e=document.createElement(tag);e.textContent=text;e.className=cls;root.append(e);return e;
    }
    function card(title) {
      const box=el(parent,'div','','motionCard');el(box,'strong',title);return box;
    }
    function button(root,label,fn,cls='') {
      const b=el(root,'button',label,cls);b.type='button';b.onclick=fn;return b;
    }
    function modify(fn) {
      const next=copy(m);fn(next);
      try {Animator.validateMotion(next,shape);}
      catch {displayedTrack=null;motionInspector();note('Check the range or list of values.',true);return;}
      change(()=>{tr.motion=next;});note('Motion updated · '+tr.obj.obj_id);
    }
    function select(root,label,items,value,onchange) {
      const input=el(el(root,'label',label),'select');input.setAttribute('aria-label',label);
      for(const [k,text] of Object.entries(items)) input.add(new Option(text,k));
      input.value=value;input.onchange=()=>onchange(input.value);return input;
    }
    function number(root,label,v,low,high,fn,integer=false) {
      const e=el(el(root,'label',label),'input');e.type='number';e.value=v;
      e.min=low;e.max=high;e.step=integer?'1':'any';e.title=`${low} – ${high}`;
      e.onchange=()=>{if(!e.value||!e.checkValidity()){e.value=v;note(`${label}: use ${low} to ${high}`,true);return;}fn(e.valueAsNumber);};
    }
    const newMotion=()=>({seed:randomSeed(),period:clamp(project.duration,.05,3600),gap:0,trail:0,loop:'repeat',drivers:[]});
    if(!m) {
      const box=card('Object motion');
      el(box,'small','Add an independent loop, movement, trails or dynamic values. Your keyframes stay editable.');
      button(box,'Enable motion',()=>change(()=>{tr.motion=newMotion();}),'primary');
      if(shape==='plane') button(box,'Start with random sweep',()=>change(()=>{
        tr.motion=copy(example('Random Plane Scan').tracks[0].motion);
        tr.motion.seed=randomSeed();
      }));
      return;
    }
    const timing=card('Timing');
    select(timing,'Loop',{repeat:'Repeat',pingpong:'Ping-pong',once:'Once'},m.loop,v=>modify(n=>n.loop=v));
    number(timing,'Length (s)',m.period,.05,3600,v=>modify(n=>n.period=v));
    select(timing,'Start',{fixed:'On time',random:'Random within gap'},m.randomDelay?'random':'fixed',v=>modify(n=>n.randomDelay=v==='random'));
    number(timing,'Gap (s)',m.gap,0,3600,v=>modify(n=>n.gap=v));
    el(timing,'small',`One pass: ${+(m.period+m.trail+m.gap).toFixed(3)} s · independent of the timeline loop.`);
    if(tr.keyframes.some(k=>k.time>m.period)) el(timing,'small','Some keys lie beyond this object’s length.','motionHint');
    const movement=card('Behaviors');
    select(movement,'Sweep',{off:'Off',x:'X',y:'Y',z:'Z',xy:'Random X / Y',xz:'Random X / Z',yz:'Random Y / Z',xyz:'Random X / Y / Z',...(shape==='plane'?{angle:'Random 3D angle'}:{})},m.sweep?.axes||'off',v=>modify(n=>{
      if(v==='off') delete n.sweep;else n.sweep={axes:v,direction:n.sweep?.direction||'forward'};
    }));
    if(m.sweep) {
      select(movement,'Direction',{forward:'Low → high',reverse:'High → low',random:'Random each pass'},m.sweep.direction,v=>modify(n=>n.sweep.direction=v));
      el(movement,'small',m.sweep.axes==='angle'?'Each pass picks a new tilt and rotation, then crosses the tree from the first LED to the last.':shape==='plane'?'Uses the tree’s full span. Sweep sets the plane orientation and softens the band. Thickness is relative to the chosen axis.':'Overrides position along the chosen axis using the current tree’s bounds.');
    }
    number(movement,'Trail fade (s)',m.trail,0,30,v=>modify(n=>n.trail=v));
    if(m.trail) el(movement,'small','The trail fades before the next pass. Set to 0 to disable.');
    const drivers=card('Dynamic properties');
    const names={color:'Color',...Object.fromEntries(Object.entries(limits).map(([k,v])=>[k,v[3]]))};
    const available=Object.keys(names).filter(k=>!m.drivers.some(d=>d.target===k));
    function driver(target,mode) {
      const [v,min,max]=limits[target]||[0,0,360];
      const common={target,mode,trigger:'loop'};
      if(mode==='palette') return {...common,values:['#ff264f','#22df89','#ffd379']};
      if(mode==='hsv') return {...common,lo:0,hi:360,saturation:.85,value:1};
      if(mode==='choice') return {...common,values:[min,v,max]};
      const end=['x','y','z','opacity'].includes(target)?1:Math.min(max,v>0?v*2:max);
      return {...common,lo:min,hi:end,...(['noise','sine'].includes(mode)?{seconds:2}:{})};
    }
    if(available.length) select(drivers,'Add rule',{'':'Choose property…',...Object.fromEntries(available.map(k=>[k,names[k]]))},'',k=>{
      if(k) modify(n=>n.drivers.unshift(driver(k,k==='color'?'hsv':k==='opacity'?'sine':'range')));
    });
    el(drivers,'small','Rules override base keys. X, Y and Z use 0–1 from the lowest to highest mapped LED on each axis.');
    m.drivers.forEach((d,i)=>{
      const box=card(names[d.target]),color=d.target==='color';
      const update=(key,v)=>modify(n=>n.drivers[i][key]=v);
      const modes=color?{hsv:'Random HSV',palette:'Random palette'}:{range:'Random range',choice:'Random choice',ramp:'Linear ramp',sine:'Oscillate',noise:'Smooth noise'};
      select(box,'Source',modes,d.mode,v=>modify(n=>n.drivers[i]=driver(d.target,v)));
      if(d.mode==='palette') {
        const row=el(box,'div','','motionPalette');
        d.values.forEach((v,k)=>{
          const e=el(row,'input');e.type='color';e.value=v;e.setAttribute('aria-label','Color '+(k+1));
          e.onchange=()=>modify(n=>n.drivers[i].values[k]=e.value);
        });
        if(d.values.length<8) button(row,'+',()=>modify(n=>n.drivers[i].values.push('#ffffff'))).title='Add color';
        if(d.values.length>1) button(row,'−',()=>modify(n=>n.drivers[i].values.pop())).title='Remove last color';
      } else if(d.mode==='choice') {
        const e=el(el(box,'label','Choices'),'input');e.type='text';e.value=d.values.join(', ');
        e.onchange=()=>update('values',e.value.split(',').map(v=>v.trim()?Number(v):NaN));
        el(box,'small',`Up to 8 comma-separated values (${limits[d.target][1]} to ${limits[d.target][2]}).`);
      } else {
        const [,lo,hi]=limits[d.target]||[0,0,360];
        number(box,color?'Hue from (°)':'From',d.lo,lo,hi,v=>update('lo',v));
        number(box,color?'Hue to (°)':'To',d.hi,lo,hi,v=>update('hi',v));
        if(color) {
          number(box,'Saturation (%)',d.saturation*100,0,100,v=>update('saturation',v/100));
          number(box,'Brightness (%)',d.value*100,0,100,v=>update('value',v/100));
        }
      }
      if(!['ramp','sine','noise'].includes(d.mode)) select(box,'Choose',{loop:'Each loop',start:'At start',key:'Each keyframe',interval:'On interval'},d.trigger,v=>modify(n=>{
        n.drivers[i].trigger=v;if(v==='interval') n.drivers[i].seconds??=1;
      }));
      if(['sine','noise'].includes(d.mode)||d.trigger==='interval') number(box,'Interval (s)',d.seconds,.05,3600,v=>update('seconds',v));
      if(m.sweep && ((m.sweep.axes==='angle'?['x','y','z'].includes(d.target):m.sweep.axes.includes(d.target))||['yaw_deg','pitch_deg'].includes(d.target)))
        el(box,'small',m.sweep.axes==='angle'?'Random angle controls position and orientation.':'Sweep takes priority on its active axis.','motionHint');
      button(box,'Remove rule',()=>modify(n=>n.drivers.splice(i,1)),'removeRule');
    });
    const seed=card('Random sequence');
    select(seed,'Playback',{fixed:'Fixed seed',fresh:'New each start'},m.fresh?'fresh':'fixed',v=>modify(n=>n.fresh=v==='fresh'));
    number(seed,'Seed',m.seed,0,2147483647,v=>modify(n=>n.seed=v),true);
    button(seed,'Reroll sequence',()=>modify(n=>n.seed=randomSeed()));
    el(seed,'small','The editor keeps the seed fixed for scrubbing. New each start varies the sequence in Controls and on the tree.');
    button(parent,'Remove motion',()=>change(()=>{delete tr.motion;}));
  }
  $('paletteInput').onchange=e=>{
    const colors=e.target.value.trim().split(/\s+/).filter(Boolean);
    if(colors.length>8 || colors.some(v=>!/^#[0-9a-f]{6}$/i.test(v))) {
      e.target.value=(track().palette||[]).join(' ');
      return note('Use up to eight #RRGGBB colors separated by spaces.',true);
    }
    change(()=>{if(colors.length) track().palette=colors;else delete track().palette;});
  };
  function inspect() {
    const tr=track(),shape=tr?.obj.shape;
    $('undo').disabled=!undo.length;$('redo').disabled=!redo.length;
    $('props').hidden=!tr;$('empty').hidden=!!tr;$('key').disabled=!tr;
    $('prevKey').disabled=Animator.adjacent(tr,t,-1,project.duration)===undefined;
    $('nextKey').disabled=Animator.adjacent(tr,t,1,project.duration)===undefined;
    $('delKey').disabled=!current();$('objectType').textContent=shape||'Objects';
    if(!tr) { $('auto').textContent='';$('time').value=+t.toFixed(3);return; }
    if(shape!==builtShape) buildFields(shape);
    $('bandColors').hidden=shape!=='ambient';
    if(document.activeElement!==$('paletteInput')) $('paletteInput').value=(tr.palette||[]).join(' ');
    const s=at(tr,t);
    $('objectName').value=tr.obj.obj_id;$('visible').checked=s.visible;$('layer').value=s.layer;
    $('mode').value=s.color.mode;$('channel').value=s.color.channel;
    if(!$('channel').value) $('channel').value='channel1';
    $('rgb').hidden=s.color.mode!=='rgb';$('channel').hidden=!$('rgb').hidden;
    $('rgb').value='#'+s.color.rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
    for(const {slider,number,group,key} of fields) slider.value=number.value=+s[group][key].toFixed(4);
    $('auto').textContent=motionOpen?'Motion applies to the entire object.':current()?'Editing key at '+t.toFixed(3)+' s':'Editing here creates a keyframe.';
  }

  // Keep pointer capture on the scroll container while moving keys across rows.
  const scroller=$('scroll'),rows=$('lanes');
  function choose(i) {
    pause();selected=i;refresh();
    const item=$('objects').children[i];
    if(item) {
      const box=$('objects');
      const a=item.getBoundingClientRect(),b=box.getBoundingClientRect();
      if(a.top<b.top || a.bottom>b.bottom) box.scrollTop+=(a.top-b.top);
      if(a.left<b.left || a.right>b.right) box.scrollLeft+=(a.left-b.left);
    }
  }
  function outliner() {
    const box=$('objects');
    // Reuse rows so selecting an object never resets scroll or keyboard focus.
    while(box.children.length>project.tracks.length) box.lastChild.remove();
    $('objectCount').textContent=project.tracks.length;
    $('selection').textContent=track() ? 'Selected: '+(track().obj.obj_id || track().obj.shape) : 'No selection';
    $('selection').title=$('selection').textContent;
    project.tracks.forEach((tr,i)=>{
      let b=box.children[i];
      if(!b) {
        b=document.createElement('button');
        b.innerHTML='<i></i><span><b></b><small></small></span>';
        b.onclick=()=>choose(i);box.append(b);
      }
      b.setAttribute('aria-pressed',String(i===selected));
      b.title=tr.obj.obj_id;b.querySelector('b').textContent=tr.obj.obj_id||tr.obj.shape;
    });
  }
  function lanes() {
    outliner();
    rows.style.width=`calc(${zoom*100}% - ${zoom-1} * var(--label))`;
    rows.replaceChildren();
    [null,...project.tracks].forEach((tr,n)=>{
      const row=document.createElement('div');row.className='lane';row.dataset.index=n-1;
      if(tr && n-1===selected) row.classList.add('chosen');
      const label=document.createElement(tr?'button':'div');label.className='track';
      const rail=document.createElement('div');rail.className='rail';row.append(label,rail);rows.append(row);
      if(!tr) {
        label.textContent='Tracks';
        const slots=Math.max(2,Math.floor(rail.clientWidth/68));
        const count=[2,4,5,8,10,20,25,40,50,100,200,250,500,1000].filter(v=>v<=slots).pop();
        for(let j=0;j<=count;j++) {
          const tick=document.createElement('span');tick.style.left=100*j/count+'%';
          tick.textContent=+(project.duration*j/count).toFixed(3)+'s';rail.append(tick);
        }
        return;
      }
      label.append(document.createElement('i'),tr.obj.obj_id);label.title=tr.obj.obj_id;
      label.onclick=()=>{pause();selected=n-1;refresh();};
      tr.keyframes.forEach((k,i)=>{
        if(k.time>project.duration) return;
        const diamond=document.createElement('button');diamond.className='diamond';diamond.textContent='◆';
        diamond.title=tr.obj.obj_id+' · '+k.time+' s';diamond.setAttribute('aria-label',diamond.title);
        diamond.dataset.key=i;diamond.style.left=k.time/project.duration*100+'%';
        diamond.onclick=e=>{if(!e.detail){pause();selected=n-1;t=k.time;refresh();}};
        rail.append(diamond);
      });
    });
  }
  function cursor() {
    $('motionPass').value=pass+1;
    const active=track();
    if(active?.motion) {
      const s=resolved(active);
      $('motionLive').textContent=`Loop ${s.cycle+1}  ·  ${!s.visible?'Rest':s.after?'Fading':s.axis?`${s.axis} ${s.back?'←':'→'}`:'Active'}  ·  ${s.pos.map(n=>n.toFixed(2)).join(', ')}`;
    } else $('motionLive').textContent='';
    $('time').value=+t.toFixed(4);
    rows.style.setProperty('--cursor',100*t/project.duration+'%');
    [...$('objects').children].forEach((b,i)=>{
      const tr=project.tracks[i],s=resolved(tr);
      b.firstChild.style.background=`rgb(${Animator.rgb(s.color,t/project.duration).join(',')})`;
      const info=tr.obj.shape+' · Layer '+s.layer+(s.visible?'':' · Hidden');
      const caption=b.querySelector('small');if(caption.textContent!==info) caption.textContent=info;
    });
    rows.querySelectorAll('i').forEach((dot,i)=>{
      const s=resolved(project.tracks[i]);
      dot.style.background=s.visible?`rgb(${Animator.rgb(s.color,t/project.duration).join(',')})`:'#56675b';
    });
    rows.querySelectorAll('.diamond').forEach(el=>el.classList.toggle('here',
      el.closest('.chosen') && track().keyframes[el.dataset.key]===current()));
  }
  let drag;
  function seek(x) {
    const rect=drag.rect;
    t=clamp(Math.round((x-rect.left)/rect.width*project.duration*1000)/1000,0,project.duration);
  }
  scroller.onpointerdown=e=>{
    const rail=e.target.closest('.rail');if(!rail || e.button!==0) return;
    e.preventDefault();pause();scroller.setPointerCapture(e.pointerId);
    const i=+rail.parentNode.dataset.index;if(i>=0) selected=i;
    const key=track()?.keyframes[e.target.dataset.key];
    drag={rect:rail.getBoundingClientRect(),key,x:e.clientX};
    if(key) t=key.time;else seek(e.clientX);
    refresh();
  };
  scroller.onpointermove=e=>{
    if(!drag || !scroller.hasPointerCapture(e.pointerId)) return;
    if(drag.key && !drag.moved) {
      if(Math.abs(drag.x-e.clientX)<3) return;
      checkpoint();drag.moved=true;
    }
    seek(e.clientX);
    if(drag.key) {drag.key.time=t;sortKeys();lanes();}
    inspect();draw();
  };
  scroller.onlostpointercapture=()=>{
    if(drag?.moved) {
      track().keyframes=track().keyframes.filter(k=>k===drag.key || Math.abs(k.time-t)>=.0001);
      refresh();showOrigin();
    }
    drag=null;
  };
  const menu=$('menu');
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)) menu.hidden=true;});
  scroller.oncontextmenu=e=>{
    e.preventDefault();pause();menu.replaceChildren();
    const i=Number(e.target.closest('.lane')?.dataset.index);
    function action(label,fn) {
      const b=document.createElement('button');b.textContent=label;b.onclick=()=>{menu.hidden=true;fn();};menu.append(b);
    }
    if(i>=0) {
      selected=i;refresh();
      action('Rename',()=>{$('objectName').select();});action('Duplicate',()=>$('duplicate').click());
      action(at(track(),t).visible?'Hide':'Show',()=>$('visible').click());
      action('Add keyframe',()=>$('key').click());action('Delete track',()=>$('remove').click());
    } else for(const name of Object.keys(ranges)) action('Add '+name,()=>{$('add').value=name;$('add').onchange({target:$('add')});});
    menu.hidden=false;menu.style.left=Math.min(innerWidth-menu.offsetWidth,e.clientX)+'px';
    menu.style.top=Math.min(innerHeight-menu.offsetHeight,e.clientY)+'px';
  };
  function magnify(f,x) {
    const rail=rows.querySelector('.rail'), rect=rail.getBoundingClientRect();
    const offset=(x??(scroller.getBoundingClientRect().left+scroller.clientWidth*.65))-rect.left;
    zoom=clamp(zoom*f,1,32);refresh();
    scroller.scrollLeft+=offset*(rows.querySelector('.rail').clientWidth/rect.width-1);
  }
  scroller.addEventListener('wheel',e=>{
    if(e.shiftKey){e.preventDefault();magnify((e.deltaY||e.deltaX)<0?1.25:.8,e.clientX);}
  },{passive:false});
  $('in').onclick=()=>magnify(1.5);$('out').onclick=()=>magnify(1/1.5);$('fit').onclick=()=>magnify(1/zoom);
  $('time').onchange=e=>{pause();t=clamp(+e.target.value,0,project.duration);refresh();};
  for(const [id,direction] of [['prevKey',-1],['nextKey',1]]) {
    $(id).onclick=()=>{
      const time=Animator.adjacent(track(),t,direction,project.duration);
      if(time===undefined) return;
      pause();t=time;refresh();
      rows.querySelector('.here')?.scrollIntoView({block:'nearest',inline:'center'});
    };
  }
  $('start').onclick=()=>{pause();pass=0;t=0;scroller.scrollLeft=0;refresh();};
  function pause() {
    playing=false;cancelAnimationFrame(raf);$('play').textContent='▶ Play';
  }
  function tick(now) {
    if(now-last>=32) {
      const time=t+(now-last)*Number($('speed').value)/1000;
      pass+=Math.floor(time/project.duration);t=time%project.duration;last=now;draw();inspect();
    }
    raf=requestAnimationFrame(tick);
  }
  $('play').onclick=()=>{
    if(playing) return pause();
    playing=true;last=performance.now();$('play').textContent='Ⅱ Pause';raf=requestAnimationFrame(tick);
  };
  $('studio').addEventListener('focusin',e=>{if(e.target.matches('input,select') && !['speed','wire','grid'].includes(e.target.id)) pause();});
  document.addEventListener('keydown',e=>{
    if($('studio').hidden || busy || $('copyDialog').open) return;
    if(e.key==='Escape') menu.hidden=true;
    if(e.key==='Enter' && e.target.matches('input')) {e.target.blur();return;}
    const mod=e.ctrlKey||e.metaKey, key=e.key.toLowerCase();
    if(mod && key==='s') {
      e.preventDefault();
      // Commit change-on-blur fields before serializing the download.
      if(e.target.matches('input,select')) e.target.blur();
      if(e.shiftKey) showCopy('computer',project.name);
      else if(binding?.kind==='tree') storeTree();else saveComputer();
      return;
    }
    if(e.target.matches('input,select')) return;
    if(!mod && (key==='[' || key===']')) {
      e.preventDefault();$(key==='['?'prevKey':'nextKey').click();return;
    }
    if(e.code==='Space') {e.preventDefault();if(!e.repeat) $('play').click();}
    if(mod && ['y','z'].includes(key)){e.preventDefault();$(key==='y'||e.shiftKey?'redo':'undo').click();}
  });

  // Orthographic camera. Model space is Z-up, screen offsets are CSS pixels.
  const canvas=$('view'),ctx=canvas.getContext('2d');
  const {sin,cos,PI}=Math;
  let yaw,pitch,scale,dx,dy,pointer;
  const views={resetView:[.45,.18],frontView:[0,0],sideView:[PI/2,0],topView:[0,PI/2]};
  function markView(active) {
    for(const id of Object.keys(views)) $(id).setAttribute('aria-pressed',String(id===active));
  }
  function resetCamera(id='resetView') {
    [yaw,pitch]=views[id];scale=1;dx=dy=0;markView(id);
  }
  resetCamera();
  for(const id of Object.keys(views)) $(id).onclick=()=>{resetCamera(id);draw();};
  $('grid').onchange=$('wire').onchange=draw;
  function zoomView(f){scale=clamp(scale*f,.2,12);draw();}
  $('smaller').onclick=()=>zoomView(.8);$('larger').onclick=()=>zoomView(1.25);
  canvas.oncontextmenu=e=>e.preventDefault();
  // Pick the nearest rendered LED. Cycle through overlapping shapes on repeat clicks.
  let hits=[], lastPick='';
  function pick(x,y) {
    let nearest,dist=15;
    for(const dot of hits) {
      const d=Math.hypot(dot[0]-x,dot[1]-y);
      if(d<=dist) {dist=d;nearest=dot;}
    }
    if(!nearest) return;
    const q=nearest[4],matches=[];
    project.tracks.forEach((tr,i)=>{
      const s=resolved(tr);
      if(s.visible && Animator.exposure(tr,absoluteTime(),points,s)(...q)>0)
        matches.push({i,layer:s.layer});
    });
    if(!matches.length) return;
    matches.sort((a,b)=>b.layer-a.layer);
    const key=q.join()+':'+matches.map(m=>m.i).join();
    const n=key===lastPick ? (matches.findIndex(m=>m.i===selected)+1)%matches.length : 0;
    lastPick=key;choose(matches[n].i);
  }
  canvas.onpointerup=e=>{
    if(pointer?.id===e.pointerId && !pointer.pan && pointer.distance<5) {
      const rect=canvas.getBoundingClientRect();pick(e.clientX-rect.left,e.clientY-rect.top);
    }
    pointer=null;
  };
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);pointer={distance:0,x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey,id:e.pointerId};
  };
  canvas.onpointermove=e=>{
    if(pointer?.id!==e.pointerId || !canvas.hasPointerCapture(e.pointerId)) return;
    const x=e.clientX-pointer.x,y=e.clientY-pointer.y;
    pointer.distance+=Math.hypot(x,y);
    if(pointer.distance<5) return;
    if(pointer.pan){dx+=x;dy+=y;} else {markView(null);yaw+=x*.01;pitch=clamp(pitch+y*.01,-PI/2,PI/2);}
    pointer.x=e.clientX;pointer.y=e.clientY;draw();
  };
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoomView(e.deltaY<0?1.1:1/1.1);},{passive:false});
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  function wireframe(shape,{params:p,pos},line) {
    if(shape==='ambient') return;
    const origin=[0,0,0];
    const stroke=(path,color='#a89bffc9')=>line(path.map(q=>q.map((x,i)=>x+pos[i])),color);
    const arc=(fn,end=2*PI)=>Array.from({length:65},(_,i)=>fn(i/64*end));
    if(shape==='spiral') return stroke(Animator.helix(p));
    if(shape==='sphere') {
      for(let i=0;i<3;i++) stroke(arc(a=>{const q=[p.radius*cos(a),p.radius*sin(a)];q.splice(i,0,0);return q;}));
      return;
    }
    const n=Animator.axis(p,shape),r=cross(n,Math.abs(n[0])<.9?[1,0,0]:[0,1,0]);
    const u=r.map(x=>x/Math.hypot(...r)),v=cross(n,u);
    const point=(a,b,h=0)=>n.map((x,i)=>h*x+a*u[i]+b*v[i]);
    if(shape==='cone') {
      const ring=arc(a=>point(p.base_radius*cos(a),p.base_radius*sin(a),p.height));
      stroke(ring);for(let i=0;i<64;i+=8) stroke([origin,ring[i]]);
    } else {
      stroke([[1,1],[-1,1],[-1,-1],[1,-1],[1,1]].map(([x,y])=>point(x/2,y/2)));
      const angle=p.yaw_deg*PI/180,tip=point(0,0,.3);
      stroke([origin,tip,point(.04,0,.22),tip,point(-.04,0,.22)],'#ff6677');
      stroke(arc(a=>[.18*cos(a),.18*sin(a),0],angle),'#ffcf72');
      stroke(arc(a=>[.18*sin(a)*cos(angle),.18*sin(a)*sin(angle),.18*cos(a)],p.pitch_deg*PI/180),'#70ffcc');
    }
  }
  function draw() {
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w || !h) return;
    cursor();
    const ratio=Math.min(devicePixelRatio,2),s=Math.min(w,h)*.405*scale;
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)) {
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    function projectPoint([x,y,z]) {
      const depth=x*sin(yaw)+y*cos(yaw);
      return [w/2+dx+s*(x*cos(yaw)-y*sin(yaw)),h/2+dy-s*((z-1)*cos(pitch)+depth*sin(pitch)),depth*cos(pitch)-(z-1)*sin(pitch)];
    }
    function line(path,color) {
      ctx.beginPath();ctx.strokeStyle=color;
      for(const q of path){const [x,y]=projectPoint(q);ctx.lineTo(x,y);}ctx.stroke();
    }
    if($('grid').checked) for(let i=-1;i<=1;i+=.25) {
      line([[i,-1,0],[i,1,0]],'#262b39');line([[-1,i,0],[1,i,0]],'#262b39');
    }
    ctx.font='11px monospace';ctx.fillStyle='#a7b1ce';
    if($('grid').checked) for(const [label,q] of [['X',[1,0,0]],['Y',[0,1,0]],['Z',[0,0,2]]]) {
      line([[0,0,0],q],'#454d63');const [x,y]=projectPoint(q);ctx.fillText(label,x+4,y-4);
    }
    const colors=Animator.frame(project,t,points,null,absoluteTime());
    const dots=hits=points.map((q,i)=>[...projectPoint(q),colors[i],q]).sort((a,b)=>b[2]-a[2]);
    function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fill();}
    const size=clamp(s*.019,2,6);
    for(const [x,y,,rgb] of dots) {
      if(Math.max(...rgb)<5.1) {dot(x,y,size*.58,'#68738d');continue;}
      const c=rgb.map(Math.round).join(',');
      dot(x,y,size*2.7,`rgba(${c},.09)`);dot(x,y,size*1.6,`rgba(${c},.2)`);dot(x,y,size,`rgb(${c})`);
    }
    if(track() && $('wire').checked) {
      const pose=resolved(track());
      if(pose.visible) wireframe(track().obj.shape,pose,line);
    }
  }
  function refresh() {
    showOrigin();
    $('empty').textContent='Add a preset or an object, then move the playhead and edit a property to create a keyframe.';
    $('title').value=project.name;$('duration').value=project.duration;$('time').max=project.duration;
    $('ledInfo').textContent=points.length+' LEDs · '+source;
    $('defaultLED').hidden=points===defaultPoints;
    $('passLabel').hidden=!project.tracks.some(tr=>tr.motion);
    motionInspector();lanes();inspect();draw();
  }
  new ResizeObserver(()=>{if(!$('studio').hidden){lanes();draw();}}).observe(canvas);
  options();
  if(hosted) sync().catch(()=>options());
  return {refresh,pause,importLEDs};
}

// Self-contained so file:// and the existing ESP32 routes can run the same worker.
function scanEngine() {
  const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
  function detect({pixels,background,width:w,height:h,threshold,crop}) {
    // Score small neighborhoods, not single hot pixels. Keep a second peak for ambiguity.
    const step=Math.max(2,Math.round(h/300)),cols=Math.ceil(w/step);
    const sums=new Float32Array(cols*Math.ceil(h/step)),edge=Math.floor(w*crop/100);
    function intensity(k) {
      return ((pixels[k]+2*pixels[k+1]+pixels[k+2])-(background?background[k]+2*background[k+1]+background[k+2]:0))/4;
    }
    for(let y=0;y<h;y++) {
      const row=Math.floor(y/step)*cols;
      for(let x=edge,k=(y*w+edge)*4;x<w-edge;x++,k+=4) {
        const v=intensity(k);
        if(v>=threshold) sums[row+Math.floor(x/step)]+=v;
      }
    }
    let best=0,peak=0;
    for(let i=0;i<sums.length;i++) if(sums[i]>peak){best=i;peak=sums[i];}
    if(!peak) return null;
    const bx=best%cols,by=Math.floor(best/cols),r=step*4;
    let other=0,total=0,sx=0,sy=0,max=0,count=0;
    for(let i=0;i<sums.length;i++) if(sums[i]>other && (Math.abs(i%cols-bx)>4 || Math.abs(Math.floor(i/cols)-by)>4)) other=sums[i];
    for(let y=Math.max(0,by*step-r);y<Math.min(h,by*step+r);y++)
      for(let x=Math.max(edge,bx*step-r);x<Math.min(w-edge,bx*step+r);x++) {
        const v=intensity((y*w+x)*4);
        if(v<threshold) continue;
        count++;const weight=v*v;total+=weight;sx+=x*weight;sy+=y*weight;max=Math.max(max,v);
      }
    const confidence=Math.min(1,count/5,max/160)*(1-.85*other/peak);
    return {x:sx/total,y:sy/total,confidence,brightness:Math.round(max)};
  }
  // Weighted closest intersection of camera rays. Reject nearly parallel rays.
  function fit(rays) {
    const a=Array.from({length:3},()=>[0,0,0,0]);
    for(const {d,o,weight} of rays) for(let i=0;i<3;i++) for(let j=0;j<3;j++) {
      const p=weight*(Number(i===j)-d[i]*d[j]);
      a[i][j]+=p;a[i][3]+=p*o[j];
    }
    for(let i=0;i<3;i++) {
      for(let j=i+1;j<3;j++) if(Math.abs(a[j][i])>Math.abs(a[i][i])) [a[i],a[j]]=[a[j],a[i]];
      const pivot=a[i][i];if(Math.abs(pivot)<1e-5) return null;
      for(let k=i;k<4;k++) a[i][k]/=pivot;
      for(let j=0;j<3;j++) if(j!==i) {
        const factor=a[j][i];for(let k=i;k<4;k++) a[j][k]-=a[i][k]*factor;
      }
    }
    return a.map(row=>row[3]);
  }
  function solve({views,config}) {
    const {distance:D,width,height,fov,rotation,calibration}=config;
    const K=calibration?.K,fx=K?.[0][0]??width/2/Math.tan(fov*Math.PI/360),fy=K?.[1][1]??fx;
    const cx=K?.[0][2]??width/2,cy=K?.[1][2]??height/2;
    const [k1=0,k2=0,p1=0,p2=0,k3=0]=calibration?.distCoeffs??[];
    function distort(x,y) {
      const r=x*x+y*y,g=1+r*(k1+r*(k2+r*k3));
      return [x*g+2*p1*x*y+p2*(r+2*x*x),y*g+p1*(r+2*y*y)+2*p2*x*y];
    }
    const raw=[],quality=[];
    for(let id=0;id<views[0].length;id++) {
      const rays=[];
      views.forEach((v,i)=>{
        const p=v[id];if(!p || p.confidence<.1) return;
        const c=[1,0,-1,0][i],s=[0,1,0,-1][i]*rotation;
        const u=(p.x-cx)/fx,t=(p.y-cy)/fy;let x=u,y=t;
        if(calibration) for(let j=0;j<10;j++){const [a,b]=distort(x,y);x+=u-a;y+=t-b;}
        const len=Math.hypot(x,1,y);if(!Number.isFinite(len)) return;
        const d=[(c*x+s)/len,(c-s*x)/len,-y/len];
        function error([X,Y,Z]) {
          const depth=D+s*X+c*Y;if(depth<=0) return Infinity;
          const [a,b]=distort((c*X-s*Y)/depth,-Z/depth);
          return Math.hypot(a*fx+cx-p.x,b*fy+cy-p.y);
        }
        rays.push({d,o:[-D*s,-D*c,0],weight:p.confidence,error});
      });
      let best=null;
      // Only discard a bad observation when at least three others support a point.
      const sets=[rays];if(rays.length===4) rays.forEach(r=>sets.push(rays.filter(q=>q!==r)));
      for(const set of sets) {
        if(set.length<2) continue;
        const p=fit(set);if(!p || !p.every(Number.isFinite)) continue;
        const error=set.reduce((sum,r)=>sum+r.error(p),0)/set.length;
        const cost=error+(rays.length-set.length)*3;
        if(Number.isFinite(cost) && (!best || cost<best.cost)) best={p,cost,error,used:set.length};
      }
      raw.push(best?.p??null);
      quality.push({used:best?.used??0,error:best?.error??null,views:rays.length,weak:rays.some(r=>r.weight<.5)});
    }
    const valid=raw.filter(Boolean);
    if(valid.length) {
      const origin=[0,0,Infinity];
      for(const p of valid){origin[0]+=p[0]/valid.length;origin[1]+=p[1]/valid.length;origin[2]=Math.min(origin[2],p[2]);}
      for(const p of valid) for(let i=0;i<3;i++) p[i]-=origin[i];
    }
    return {raw,quality};
  }
  function interpolate(a,b,f){return a.map((v,i)=>v+(b[i]-v)*f);}
  function suggest({raw,quality,limit}) {
    const out=raw.map((p,i)=>{
      if(!p || quality[i]?.error>8) return null;
      const a=raw[i-1],b=raw[i+1];
      return a && b && distance(a,p)>limit && distance(b,p)>limit && distance(a,b)<=2*limit?null:p;
    });
    let left=-1;
    for(let i=0;i<out.length;i++) if(out[i]) {
      if(left>=0 && distance(out[i],out[left])<=limit*(i-left))
        for(let k=left+1;k<i;k++) out[k]=interpolate(out[left],out[i],(k-left)/(i-left));
      left=i;
    }
    return out.map((p,i)=>p??raw[i]);
  }
  return {solve,detect,suggest,distance,interpolate};
}

function createScanner(preview) {
  const $=id=>document.getElementById(id),S=scanEngine(),names=['Front','Right','Back','Left'];
  const video=$('cameraFeed'),canvas=$('observations'),map=$('coordView');
  const photo=document.createElement('canvas'),ctx=photo.getContext('2d',{willReadFrequently:true});
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const same=(a,b)=>a===b || (!!a && !!b && a.every((v,i)=>v===b[i]));
  const populated=p=>!!p.burst||p.raw.some(Boolean)||p.views.some(v=>v.some(Boolean));
  const finite=Number.isFinite,validPoint=p=>Array.isArray(p)&&p.length===3&&p.every(finite);
  function check(ok,message){if(!ok) throw Error(message);}
  function note(message,error=false){setText('labStatus',message);$('labStatus').classList.toggle('error',error);}
  function blank(n) {
    const empty=()=>Array(n).fill(null);
    return {version:1,ledCount:n,config:{distance:1905,fov:60,rotation:1,width:0,height:0},
      views:names.map(empty),raw:empty(),final:empty(),quality:[],stale:false};
  }
  let project=blank(NUM_LEDS||550),side=0,index=0,history=[],future=[],suggestions=[],flags=[];
  let busy=false,cancel=false,owned=false,stream=null,worker,customCount=false,dirty=false;
  const safe=fn=>async()=>{if(busy)return;try{await fn();}catch(e){note(e.message,true);}};
  function click(id,fn){$(id).onclick=safe(fn);}
  function page(id) {
    for(const b of $('labTabs').children){const selected=b.dataset.page===id;$(b.dataset.page).hidden=!selected;b.setAttribute('aria-pressed',selected);}
    if(id!=='acquire') closeCamera();
    $('resetScan').parentElement.hidden=$('labStatus').parentElement.hidden=id==='remotePanel';
    if(id==='remotePanel'&&!remoteDirty) refreshRemote();
    if(id==='treeConfig') configSummary();
    if(id==='review') review();
    if(id==='deviceTools'&&!offline) fetchScanStatus();
  }
  for(const b of $('labTabs').children) b.onclick=safe(()=>page(b.dataset.page));
  // Set this to your own hosted guided.html to enable one-tap launch by default.
  const hostedScanner='https://jayrodharv.github.io/tree-scanner/guided.html?v=final4';
  const optNote=text=>setText('optStatus',text);
  let link;
  $('optStart').disabled=offline;
  $('optUrl').value=hostedScanner;
  $('optUrl').oninput=()=>{
    const web=!!$('optUrl').value.trim();
    setText('optStart',web?'Start burst scan':'Start light pattern');
    setText('guideTip',web?'Step sideways only on MOVE. Finish sends your map here for review.':'Download the scanner, start the lights, then open the file. Save your project and use Open JSON here.');
  };
  $('optUrl').oninput();
  async function stopOptical(){
    const status=await (await fetch('/scan/status')).json();
    if(status.state===3)check((await fetch('/scan/cmd?action=stop')).ok,'Could not stop lights. Use remote Power.');
    await fetchScanStatus();optNote('Light pattern stopped.');
  }
  click('optStop',stopOptical);
  click('optStart',async()=>{
    const n=NUM_LEDS;
    check(n>=16&&n<=1023,'Connect the tree first. Burst scanning supports 16–1023 lights.');
    const path=$('optUrl').value.trim();let url;
    if(path){url=new URL(path);check(url.protocol==='https:'&&!url.username&&!url.password,'Use a trusted HTTPS scanner URL.');}
    if(!confirm(`Start five minutes of flashing colors for ${n} lights? Keep photosensitive viewers away. Stop with remote Power or Stop lights.`))return;
    if(url){
      const token=Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
      url.hash=new URLSearchParams({from:location.origin,token,count:n,distance:$('camDistance').value});
      const tab=window.open('about:blank','_blank');check(tab,'Allow pop-ups or use Download scanner.');
      link={tab,token,origin:url.origin};
    }else link=null;
    $('optStart').disabled=true;
    try{
      const res=await fetch('/scan/optical',{method:'POST',headers:{'X-Tree-Scan':'1'}});
      check(res.ok,'Cannot start. Stop any other scan and check firmware.');
      $('optStop').hidden=false;
      optNote(`Pattern started for ${n} LEDs. Open the scanner. Stop here or with remote Power.`);
      $('optStop').dataset.until=Date.now()+300000;
      if(link){url.hash+='&until='+$('optStop').dataset.until;link.tab.location.replace(url.href);}
      fetchScanStatus();
    }catch(e){link?.tab.close();link=null;$('optStart').disabled=false;throw e}
  });
  window.addEventListener('message',e=>safe(async()=>{
    if(!link||e.source!==link.tab||e.origin!==link.origin||!['optical','finish'].includes(e.data?.type)||e.data.nonce!==link.token)return;
    const sender=link;link=null;
    safe(stopOptical)();
    if(e.data.type==='finish'){note('Scan ended without a 3D map. Capture at least two overlapping angles.');return;}
    const p=parseProject(e.data.project);
    check(p.ledCount===NUM_LEDS,'LED count changed. Do not apply this scan.');
    sender.tab.postMessage({type:open(p)?'received':'declined',nonce:sender.token},sender.origin);
  })());
  click('manageMap',()=>page('review'));
  click('goScanner',()=>{settings();page('acquire');note('Start a burst scan, or expand fixed-camera capture for photos.');});
  click('goReview',()=>{settings();page('review');note('Select an LED or load a coordinate map.');});
  function configSummary() {
    const n=project.ledCount,locked=$('scanCount').disabled,mismatch=NUM_LEDS>0&&NUM_LEDS!==n;
    setText('configPlan',`${n} LEDs × 4 views = ${n*4} frames`);
    setText('configRange','0 – '+(n-1));setText('deviceCount',NUM_LEDS||'—');
    setText('countHint',locked?'Count locked to protect existing positions. Save your work and choose New to change it.':'Use the total number of individually addressed lights, in wire order.');
    $('configMismatch').hidden=!mismatch;
    setText('configMismatch',mismatch?'Counts differ. Live scanning and installation require a match. You can still import, edit and export.':'');
    $('matchController').hidden=!mismatch||locked;
  }
  click('matchController',()=>{$('scanCount').value=NUM_LEDS;$('scanCount').onchange();customCount=false;});
  function number(id) {
    const input=$(id);check(input.value!=='' && input.checkValidity(),'Check '+(input.labels?.[0]?.firstChild.textContent||id));return +input.value;
  }
  function settings() {
    const cfg=project.config;
    Object.assign(cfg,{distance:number('camDistance'),fov:number('camFov'),rotation:+$('rotation').value});
    project.options={};for(const id of ['settle','threshold','crop','maxSpace']) project.options[id]=number(id);
    return cfg;
  }
  function invalidate(){dirty=true;if(project.raw.some(Boolean) && (project.quality.length || project.views.some(v=>v.some(Boolean)))) project.stale=true;}
  for(const id of ['camDistance','camFov','rotation']) $(id).onchange=()=>{if(project.views.some(v=>v.some(Boolean)))invalidate();refresh();};
  function restore(p) {
    archive=null;setText('archiveFrames','Choose photo folder');
    project=p;side=index=0;history=[];future=[];dirty=false;
    $('scanCount').value=p.ledCount;$('camDistance').value=p.config.distance;$('camFov').value=p.config.fov;$('rotation').value=p.config.rotation;
    for(const id of ['settle','threshold','crop','maxSpace']) $(id).value=p.options?.[id]??$(id).defaultValue;
    prepareFinal();
    $('retryIndex').value=0;$('mapVersion').value='final';resetView();refresh();
  }
  function permit(){return !dirty||confirm('Replace this workspace? Save a project first to keep your changes.');}
  click('resetScan',()=>{
    if(!permit())return;
    const next=blank(project.ledCount);
    next.config.rotation=+$('rotation').value;
    next.options={settle:number('settle'),maxSpace:number('maxSpace')};
    closeCamera();restore(next);page('treeConfig');note('New scan. Check tree settings before capturing.');
  });
  document.addEventListener('tree-count',e=>{
    if(!busy&&!customCount&&project.ledCount!==e.detail&&!populated(project) && e.detail>0 && e.detail<=50000) {
      project={...blank(e.detail),config:project.config};refresh();
    } else if(!$('treeConfig').hidden && $('deviceCount').textContent!==String(e.detail)) configSummary();
  });
  $('scanCount').onchange=()=>{
    const n=+$('scanCount').value;
    if(!Number.isInteger(n)||n<1||n>50000||populated(project)) {note('Start a new scan to change the count (1–50,000).',true);$('scanCount').value=project.ledCount;return;}
    customCount=true;project={...blank(n),config:project.config};$('retryIndex').value=0;refresh();
  };
  function save(data,name) {
    const link=document.createElement('a');link.download=name;
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  function picker(button,input,fn) {
    click(button,()=>$(input).click());
    $(input).onchange=safe(async()=>{const files=Array.from($(input).files);$(input).value='';if(files.length) await fn(files);});
  }
  function lens(data) {
    const K=data.K,d=data.distCoeffs??[];
    check(Array.isArray(K)&&K.length===3&&K.every(validPoint)&&K[0][0]>0&&K[1][1]>0&&Array.isArray(d)&&[0,4,5].includes(d.length)&&d.every(finite),'Expected a 3×3 K and optional 4 or 5 distCoeffs.');
    return {K,distCoeffs:d};
  }
  picker('calibrate','calFile',async([file])=>{project.config.calibration=lens(JSON.parse(await file.text()));invalidate();refresh();note('Lens calibration loaded. Use the same image size as calibration.');});
  click('clearLens',()=>{delete project.config.calibration;invalidate();refresh();note('Using horizontal field of view.');});
  function parseMap(data) {
    const rows=data.leds??data;
    check(Array.isArray(rows)&&rows.length>0&&rows.length<=50000,'Expected a nonempty LED map.');
    const p=blank(rows.length);
    rows.forEach(({id,x,y,z},i)=>{
      check((id===undefined||id===i)&&validPoint([x,y,z]),'Invalid coordinates or out-of-order ID at LED '+i);p.raw[i]=[x,y,z];
    });p.final=p.raw.slice();return p;
  }
  function parseProject(p) {
    const n=p.ledCount,c=p.config,series=v=>Array.isArray(v)&&v.length===n;
    check(p.version===1&&Number.isInteger(n)&&n>0&&n<=50000&&c&&finite(c.distance)&&c.distance>0&&c.fov>0&&c.fov<180&&[1,-1].includes(c.rotation),'Invalid scan project or calibration.');
    check([c.width,c.height].every(x=>Number.isInteger(x)&&x>=0&&x<=16384)&&c.width*c.height<=32000000,'Unsupported image size.');
    if(c.calibration) c.calibration=lens(c.calibration);
    check([p.raw,p.final].every(v=>series(v)&&v.every(x=>x===null||validPoint(x))) && Array.isArray(p.quality)&&(!p.quality.length||series(p.quality)&&p.quality.every(q=>q&&(q.error===null||finite(q.error)))),'Invalid map data.');
    check(Array.isArray(p.views)&&p.views.length===4&&p.views.every(v=>series(v)&&v.every(d=>d===null||d.missing===true||[d.x,d.y,d.confidence].every(finite)&&d.x>=0&&d.y>=0&&d.x<c.width&&d.y<c.height&&d.confidence>=0&&d.confidence<=1)),'Invalid view data.');
    return p;
  }
  function open(p) {
    if(!permit()) return;
    if(!p.options){
      p.options={maxSpace:number('maxSpace'),settle:number('settle')};
      if(!p.views.some(v=>v.some(Boolean)))p.config.rotation=+$('rotation').value;
    }
    closeCamera();customCount=true;restore(p);page(p.raw.some(Boolean)?'review':populated(p)?'acquire':'treeConfig');
    note(p.stale?'Observations changed. Triangulate before exporting.':'Loaded project for '+p.ledCount+' LEDs.');
    dirty=true;return true;
  }
  picker('openScan','scanFile',async([file])=>{
    const data=JSON.parse(await file.text());
    if(open(data.views?parseProject(data):parseMap(data))&&data.views&&!offline&&!$('optStop').hidden)await stopOptical();
  });
  click('saveScan',()=>{settings();save(project,'tree-scan.json');dirty=false;note('Project download requested. Includes measurements and edits, not photos.');});
  click('sampleMap',()=>{const raw=bundledPoints(true);open({...blank(raw.length),raw,final:raw.slice()});});
  // One worker request at a time bounds memory even when importing thousands of photos.
  function compute(op,data,transfer=[]) {
    if(!worker) {
      const code=`const S=(${scanEngine.toString()})();onmessage=({data:{op,data}})=>{try{postMessage({result:S[op](data)})}catch(e){postMessage({error:e.message})}}`;
      const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
      try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
    }
    return new Promise((resolve,reject)=>{
      worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.result);
      worker.onerror=()=>{worker.terminate();worker=null;reject(Error('Image worker failed. Check browser support.'));};
      worker.postMessage({op,data},transfer);
    });
  }
  async function request(path,options={}) {
    check(!offline,'Open Tree Studio from the controller for this operation.');
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),options.body?20000:5000);
    try {
      const res=await fetch(path,{...options,cache:'no-store',signal:abort.signal});
      if(!res.ok)throw Error((path==='/settings'||path==='/remote')&&options.method?(await res.text()).slice(0,180):'Request failed: '+path+' ('+res.status+')');
      return options.method||path.includes('/cmd')?await res.text():await res.json();
    }finally{clearTimeout(timer);}
  }
  const slots=$('remoteSlots'),saveRemote=$('saveRemote'),reloadRemote=$('reloadRemote');
  const remoteMessage=text=>setText('remoteMessage',text);
  let remoteRecord=null,remoteBusy=false,remoteDirty=false,remoteConflict=false;
  const choices=()=>Array.from(slots.querySelectorAll('select'),s=>s.value);
  function remoteControls() {
    slots.inert=remoteBusy;
    reloadRemote.disabled=offline||remoteBusy;
    saveRemote.disabled=offline||remoteBusy||remoteConflict||!remoteRecord||!remoteDirty;
  }
  function drawSlots(names,values) {
    slots.replaceChildren();
    values.forEach((value,i)=>{
      const label=document.createElement('label'),number=document.createElement('b'),select=document.createElement('select');
      number.textContent=i+1;select.setAttribute('aria-label','Favorite '+(i+1));
      select.add(new Option('Unassigned',''));
      for(const name of names) select.add(new Option(animationTitle(name)||name,name));
      if(value&&!names.includes(value)) select.add(new Option(value+' (missing)',value));
      select.value=value;select.disabled=offline;
      label.append(number,select);slots.append(label);
    });
  }
  async function refreshRemote(save=false) {
    if(remoteBusy)return;
    if(offline){drawSlots([],Array(9).fill(''));remoteMessage('Open Tree Studio on the tree to assign favorites.');return;}
    remoteBusy=true;remoteControls();remoteMessage(save?'Saving…':'Reading favorites…');
    try {
      const wanted=choices();
      if(save){
        const body=new URLSearchParams({revision:remoteRecord.favorites.revision,slots:JSON.stringify(wanted)});
        await request('/remote',{method:'POST',headers:{'X-Tree-Boot':remoteRecord.boot},body});
      }
      const record=await request('/remote');
      const values=record.favorites.slots;
      check(values.length===9,'Expected nine favorites.');
      if(save)check(record.boot===remoteRecord.boot && same(wanted,values),'Assignments changed. Reload favorites.');
      const {names}=await request('/animations');
      drawSlots(names,values);remoteRecord=record;remoteDirty=remoteConflict=false;
      remoteMessage(save?'Favorites saved.':'');
    }catch(e){remoteMessage(e.message);}
    finally{remoteBusy=false;remoteControls();}
  }
  slots.onchange=()=>{
    remoteDirty=!same(choices(),remoteRecord.favorites.slots);
    if(!remoteConflict)remoteMessage(remoteDirty?'Unsaved changes':'');
    remoteControls();
  };
  saveRemote.onclick=()=>refreshRemote(true);
  reloadRemote.onclick=()=>{if(!remoteDirty||confirm('Discard unsaved favorite changes?'))refreshRemote();};
  document.addEventListener('remote-revision',e=>{
    if($('setup').hidden||$('remotePanel').hidden||remoteBusy||!remoteRecord||remoteRecord.favorites.revision===e.detail)return;
    if(remoteDirty){remoteConflict=true;remoteControls();remoteMessage('A remote assignment changed. Reload before saving.');}
    else refreshRemote();
  });
  const command=action=>request('/scan/cmd?action='+action);
  async function stop() {
    if(!owned) return;
    await command('stop');owned=false;
    if(!$('setup').hidden) fetchScanStatus();
  }
  function leave(){if(busy) cancel=true;closeCamera();}
  window.addEventListener('pagehide',()=>{leave();if(owned)fetch('/scan/cmd?action=stop',{keepalive:true}).catch(()=>{});});
  document.addEventListener('visibilitychange',()=>{if(document.hidden && stream) leave();});
  $('cancelWork').onclick=()=>{cancel=true;note('Pausing after the current frame…');};
  const guard=()=>check(!cancel,'Paused. Measurements kept. Resume this side or reselect the folder.');
  async function work(fn,pausable=false) {
    busy=true;cancel=false;
    const areas=[$('treeConfig'),$('acquire'),$('review'),$('labTabs').parentElement,$('deviceTools')];
    for(const el of areas)el.inert=true;
    $('cancelWork').hidden=!pausable;
    try{await fn();}
    finally {
      try{await stop();}catch{note('Could not stop the LED test. Use Diagnostics → Stop when available.',true);owned=false;}
      busy=false;for(const el of areas)el.inert=false;
      $('cancelWork').hidden=true;refresh();if(!$('review').hidden)review();
    }
  }
  function drawOverlay() {
    const c=project.config,w=c.width||video.videoWidth||800,h=c.height||video.videoHeight||500;
    canvas.width=w;canvas.height=h;const g=canvas.getContext('2d');
    g.lineWidth=Math.max(1,w/800);g.strokeStyle='#adbcdf55';g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
    const margin=w*+$('crop').value/100;g.fillStyle='#07091499';g.fillRect(0,0,margin,h);g.fillRect(w-margin,0,margin,h);
    let seen=false;
    for(const d of project.views[side]) if(d&&!d.missing){seen=true;g.fillStyle=d.confidence<.5?'#ffad68':'#76ebc7';g.beginPath();g.arc(d.x,d.y,Math.max(2,w/410),0,2*Math.PI);g.fill();}
    $('captureEmpty').hidden=!!stream||seen;
  }
  $('crop').oninput=drawOverlay;
  names.forEach((name,i)=>{
    const button=document.createElement('button');button.append(name,document.createElement('small'));$('sides').append(button);
    button.onclick=()=>{if(!busy){side=i;refresh();}};
  });
  function refresh() {
    const {views,ledCount:n,config:c}=project;
    $('scanCount').value=n;$('scanCount').disabled=populated(project);
    if(!$('treeConfig').hidden)configSummary();
    $('retryIndex').max=$('ledIndex').max=n-1;
    $('camFov').disabled=!!c.calibration;$('clearLens').hidden=!c.calibration;
    setText('imageSize',(c.width?c.width+' × '+c.height:'No frames')+(c.calibration?' · Lens JSON':''));
    let total=0;
    views.forEach((v,i)=>{
      const b=$('sides').children[i],done=v.filter(Boolean).length;total+=done;
      b.lastChild.textContent=done+' / '+n;b.setAttribute('aria-pressed',i===side);
    });
    const v=views[side],done=v.filter(Boolean).length;
    setText('scanStats',total+' / '+n*4+' frames');
    setText('viewHint',names[side]+' · '+side*90+'° '+($('rotation').value==='1'?'clockwise':'counterclockwise'));
    setText('confidence',v.filter(d=>d?.missing).length+' missing · '+v.filter(d=>d?.confidence<.5).length+' uncertain');
    $('captureProgress').max=n;$('captureProgress').value=done;
    setText('startSide',done===n?'Side complete':done?'Resume side':'Scan side');
    $('startSide').disabled=offline||!stream||done===n;
    $('retryLed').disabled=$('cameraTest').disabled=offline||!stream;
    $('loadMap').disabled=$('applyMap').disabled=$('identifyLed').disabled=offline;
    $('cameraToggle').disabled=!navigator.mediaDevices?.getUserMedia;
    setText('cameraToggle',stream?'Close camera':'Enable camera');
    setText('cameraHint',!navigator.mediaDevices?.getUserMedia?'Live capture needs camera access in a secure browser context. Photo import works here.':offline?'Camera preview only in file mode. Use photo import for recorded scans.':'Test checks visibility without recording. Scanning stops playback. Keep this tab visible.');
    drawOverlay();
  }

  // Optional, user-selected local archive. Use a new subfolder for each session.
  let archive=null;
  $('archiveFrames').hidden=!window.showDirectoryPicker||offline;
  click('archiveFrames',async()=>{
    if(archive) archive=null;
    else {
      const dir=await window.showDirectoryPicker({mode:'readwrite'});
      archive=await dir.getDirectoryHandle('tree-scan-'+Date.now(),{create:true});
    }
    setText('archiveFrames',archive?'Stop saving photos':'Choose photo folder');
    note(archive?'New captures go to '+archive.name+'. Retrying replaces that photo.':'Photo archiving off.');
  });
  async function saveFrame(i) {
    const folder=await archive.getDirectoryHandle(names[side].toLowerCase(),{create:true});
    const handle=await folder.getFileHandle('led_'+String(i).padStart(4,'0')+'.png',{create:true});
    const frame=await new Promise(resolve=>photo.toBlob(resolve,'image/png'));
    check(frame,'Could not encode camera image.');
    const file=await handle.createWritable();
    try{await file.write(frame);await file.close();}catch(e){await file.abort().catch(()=>{});throw e;}
  }
  function closeCamera() {
    stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;video.hidden=true;
    if(!busy)refresh();
  }
  click('cameraToggle',async()=>{
    if(stream){closeCamera();return;}
    const camera=$('cameraChoice').value;
    await work(async()=>{
      try {
        stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:+$('camRes').value},height:{ideal:Math.round(+$('camRes').value*9/16)},...(camera?{deviceId:{exact:camera}}:{facingMode:{ideal:'environment'}})}});
        guard();video.srcObject=stream;video.hidden=false;await video.play();
        const track=stream.getVideoTracks()[0];track.onended=()=>{leave();note('Camera stopped. Check access and enable it again.',true);};
        const choice=$('cameraChoice');choice.length=1;
        for(const d of await navigator.mediaDevices.enumerateDevices()) if(d.kind==='videoinput') choice.add(new Option(d.label||'Camera '+choice.length,d.deviceId));
        choice.value=track.getSettings().deviceId||camera;
        await wait(700);guard();
        const caps=track.getCapabilities?.()||{},current=track.getSettings(),locked=[];
        if($('lockCam').checked) for(const [key,value] of [['focus','focusDistance'],['exposure','exposureTime'],['whiteBalance','colorTemperature']]) {
          const mode=key+'Mode';if(!caps[mode]?.includes('manual')||!finite(current[value]))continue;
          try{await track.applyConstraints({advanced:[{[mode]:'manual',[value]:current[value]}]});if(track.getSettings()[mode]==='manual')locked.push(key);}catch{}
        }
        setText('lockInfo',(locked.length?'Locked: '+locked.join(', '):'Automatic camera settings')+' · Restart to change.');
        note('Camera ready · '+video.videoWidth+' × '+video.videoHeight+'. Keep framing fixed.');
      }catch(e){closeCamera();throw e;}
    });
  });
  function dimensions(w,h) {
    const c=project.config;
    check(w>0&&h>0&&w<=16384&&h<=16384&&w*h<=32000000,'Unsupported image size.');
    check(!c.width || (w===c.width && h===c.height) || !project.views.some(v=>v.some(Boolean)),'Frame size changed. Use the same resolution across all views.');
    c.width=w;c.height=h;
    if(photo.width!==w||photo.height!==h){photo.width=w;photo.height=h;}
  }
  function pixels(source) {
    dimensions(source.videoWidth||source.width,source.videoHeight||source.height);
    ctx.drawImage(source,0,0);return ctx.getImageData(0,0,photo.width,photo.height).data;
  }
  async function analyze(frame,background) {
    const {width,height}=project.config;
    return await compute('detect',{pixels:frame,background,width,height,threshold:number('threshold'),crop:number('crop')},[frame.buffer])||{missing:true};
  }
  function record(view,i,d) {
    project.views[view][i]=d;invalidate();
    note(`${names[view]} · LED ${i} / ${project.ledCount-1} · `+(d.missing?'not detected':`${Math.round(d.confidence*100)}% confidence · ${Math.round(d.x)}, ${Math.round(d.y)} px`));
    if(i%5===0 || project.ledCount<50) refresh();
  }
  function complete() {
    const next=project.views.findIndex(v=>v.includes(null));
    note(next<0?'All four sides captured. Triangulate to review the map.':`Measurements retained. Next: ${names[next]} at ${next*90}° from front. Select that view before scanning.`);
  }
  async function importPhotos(files,folder) {
    settings();const jobs=[],ids=new Set();
    for(const file of files) {
      if(!/\.(png|jpe?g|bmp|webp)$/i.test(file.name))continue;
      const dir=file.webkitRelativePath?.split('/').at(-2);
      const v=folder?names.findIndex(name=>name.toLowerCase()===dir?.toLowerCase()):side;
      if(v<0)continue;
      const match=file.name.match(/(\d+)\.[^.]+$/);
      check(match,'Expected numbered files, such as led_0000.jpg.');
      const i=+match[1],key=v+':'+i;
      check(i<project.ledCount,'LED '+i+' exceeds the count. Set the count before import.');
      check(!ids.has(key),'Duplicate LED '+i+' in '+names[v]);ids.add(key);jobs.push({file,v,i});
    }
    check(jobs.length,'No numbered images found. Select a side or the parent of front, right, back and left.');
    const replace=jobs.some(({v,i})=>project.views[v][i]) && confirm('Replace existing detections for matching files? Cancel skips existing detections and imports only missing frames.');
    closeCamera();jobs.sort((a,b)=>a.v-b.v||a.i-b.i);
    await work(async()=>{
      for(const {file,v,i} of jobs) {
        guard();if(!replace&&project.views[v][i])continue;
        const image=await createImageBitmap(file);
        try{side=v;record(v,i,await analyze(pixels(image)));}finally{image.close();}
      }
      complete();
    },true);
  }
  picker('loadFolder','folderFiles',files=>importPhotos(files,true));
  picker('loadSide','sideFiles',files=>importPhotos(files,false));
  click('clearSide',()=>{
    if(!confirm('Clear all observations for '+names[side]+'?'))return;
    project.views[side].fill(null);invalidate();if(!project.views.some(v=>v.some(Boolean)))project.config.width=project.config.height=0;
    refresh();note('View cleared.');
  });
  async function freshFrame() {
    await wait(number('settle'));guard();
    for(let i=0;i<2;i++) {
      if(video.requestVideoFrameCallback) await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('Camera frame timed out.')),3000);
        video.requestVideoFrameCallback(()=>{clearTimeout(timer);resolve();});
      });else await wait(80);
      guard();
    }
    check(stream && video.readyState>=2,'No camera frame.');return pixels(video);
  }
  async function begin() {
    guard();const state=await request('/scan/status');
    check(state.state===0,'Stop the existing LED test in Diagnostics first.');
    check(state.total===project.ledCount,'LED count differs from the controller.');
    guard();owned=true;await command('start');await command('pause');
  }
  async function verify(i) {
    const state=await request('/scan/status');guard();
    check(state.state===2&&state.current===i&&state.total===project.ledCount,'LED synchronization lost. Resume to retry this frame.');
  }
  async function illuminate(i){guard();await command('goto&index='+i);await verify(i);}
  async function capture(mode) {
    settings();const id=mode==='side'?0:number('retryIndex');check(stream,'Enable the camera first.');
    await work(async()=>{
      let background;
      if($('subtract').checked) {
        note('Capturing lights-off reference…');await begin();await stop();background=await freshFrame();
      }
      await begin();
      for(let i=0;i<project.ledCount;i++) {
        if(mode==='side'?project.views[side][i]:i!==id)continue;
        await illuminate(i);const frame=await freshFrame();await verify(i);
        const d=await analyze(frame,background);
        if(mode==='test') {
          note(d.missing?'No light detected. Check framing and brightness threshold.':`Test LED ${i} · ${Math.round(d.confidence*100)}% confidence · ${Math.round(d.x)}, ${Math.round(d.y)} px`,!!d.missing);return;
        }
        if(archive)await saveFrame(i);
        record(side,i,d);
      }
      if(mode==='side') complete();else note(`Updated ${names[side]} LED ${id}. Triangulate again to update the map.`);
    },true);
  }
  click('startSide',()=>capture('side'));click('cameraTest',()=>capture('test'));click('retryLed',()=>capture('retry'));
  click('identifyLed',()=>work(async()=>{await begin();await illuminate(index);note('Identifying LED '+index+' for three seconds…');await wait(3000);note('LED test finished.');}));
  click('revisit',()=>{page('acquire');$('fixedCapture').open=true;$('retryIndex').value=index;note('Position the tree for the selected view, then enable the camera and choose Rescan LED.');});
  click('solve',async()=>{
    check(!project.walk&&!project.burst,'Guided scans are reconstructed on the phone. Open Coordinates to review, or start a new fixed scan.');
    const config=settings();check(project.views.filter(v=>v.some(d=>d&&!d.missing)).length>=2,'Capture or import at least two views of the same LEDs.');
    if(project.raw.some(Boolean)&&(!project.quality.length||project.final.some((p,i)=>!same(p,project.raw[i])))&&!confirm('Recalculate all positions and replace the current map? Save a project first to keep it.'))return;
    await work(async()=>{
      const {raw,quality}=await compute('solve',{config,views:project.views});
      check(raw.some(Boolean),'No usable intersections. Check IDs, calibration and view alignment.');
      Object.assign(project,{raw,quality,final:raw.slice(),stale:false});
      delete project.levelDegrees;delete project.finalPrepared;prepareFinal();dirty=true;history=[];future=[];
      index=0;$('mapVersion').value='final';resetView();page('review');
      note('Triangulated '+raw.filter(Boolean).length+' of '+raw.length+' LEDs. Review flagged positions before applying.');
    });
  });

  // Maps are arrays of immutable triples. Undo stores only the changed positions.
  let measured=project.raw;
  // Fit the axis after repairing outliers. Keep uncorrected measurements in
  // the same frame as Final for individual resets and quality comparisons.
  function prepareFinal(){
    const {raw,quality,final}=project;
    measured=raw;
    if(project.stale||!raw.some(Boolean))return;
    const repaired=S.suggest({raw,quality,limit:+$('maxSpace').value||200});
    const map={raw:repaired,final:raw.concat(final)};
    levelScan(map);
    measured=map.final.slice(0,raw.length);
    if(!project.finalPrepared){
      // Guided previews are generated, not edits. Preserve older hand edits.
      project.final=map.raw.map((p,i)=>project.rawUnleveled||same(raw[i],final[i])?p:map.final[raw.length+i]);
      project.levelDegrees=map.levelDegrees;
      project.finalPrepared=true;
      delete project.rawUnleveled;
    }
  }
  const visibleMap=()=>project[$('mapVersion').value];
  function commit(changes) {
    const edits=changes.filter(([i,p])=>!same(p,project.final[i])).map(([i,p])=>[i,project.final[i],p]);
    if(!edits.length){note('No changes to apply.');return;}
    history.push(edits);if(history.length>60)history.shift();future=[];apply(edits,2);
    note('Updated '+edits.length+' LED positions in Final.');
  }
  function apply(edits,slot) {
    for(const edit of edits) project.final[edit[0]]=edit[slot];
    dirty=true;$('mapVersion').value='final';review();
  }
  click('mapUndo',()=>{const e=history.pop();if(e){future.push(e);apply(e,1);note('Undone.');}});
  click('mapRedo',()=>{const e=future.pop();if(e){history.push(e);apply(e,2);note('Redone.');}});
  click('moveLed',()=>commit([[index,['X','Y','Z'].map(k=>number('point'+k))]]));
  click('levelMap',()=>{
    const map={raw:project.final,final:project.final};
    levelScan(map);
    if(!map.levelDegrees) return note('No clear tilt detected. Check that the map covers the full tree.');
    commit(map.final.map((point,i)=>[i,point]));
    note(`Leveled Final by ${map.levelDegrees.toFixed(1)}°. Undo to restore the previous coordinates.`);
  });
  click('restoreLed',()=>commit([[index,measured[index]]]));
  click('interpolate',()=>{
    const a=project.final;let l=index-1,r=index+1;
    while(l>=0&&!a[l])l--;while(r<a.length&&!a[r])r++;
    check(a[l]&&a[r],'Interpolation needs a position on each side. Set XYZ manually or rescan.');
    commit([[index,S.interpolate(a[l],a[r],(index-l)/(r-l))]]);
  });
  click('acceptOne',()=>commit([[index,suggestions[index]]]));
  click('acceptAll',()=>commit(suggestions.map((p,i)=>[i,p])));
  function select(i) {
    index=Math.max(0,Math.min(project.ledCount-1,Math.round(i)||0));$('ledIndex').value=index;
    const points=visibleMap(),p=points[index],q=project.quality[index];
    for(const [k,axis] of ['X','Y','Z'].entries()) $('point'+axis).value=p?+p[k].toFixed(3):'';
    const gap=i=>p&&points[i]?S.distance(p,points[i]).toFixed(1)+' mm':'—';
    setText('ledMetrics',`${p?'':'Missing · '}Previous ${gap(index-1)} · Next ${gap(index+1)}`+(q?` · ${q.used} views used · ${q.error==null?'No fit':q.error.toFixed(2)+' px error'}`:''));
    $('ledViews').replaceChildren();
    project.views.forEach((v,i)=>{
      const d=v[index],b=document.createElement('span'),t=document.createElement('small');
      t.textContent=!d?'—':d.missing?'Miss':Math.round(d.confidence*100)+'%';
      if(d&&!d.missing){b.title=`${d.x.toFixed(1)}, ${d.y.toFixed(1)} px`;t.append(document.createElement('br'),Math.round(d.x)+', '+Math.round(d.y));}
      b.append(names[i],t);$('ledViews').append(b);
    });
    $('acceptOne').disabled=same(suggestions[index],project.final[index]);
    $('restoreLed').disabled=same(measured[index],project.final[index]);
    drawMap();
  }
  function review() {
    const rawView=$('mapVersion').value==='raw';
    const {final,quality}=project,raw=rawView?project.raw:measured,limit=+$('maxSpace').value||200;
    suggestions=S.suggest({raw,quality,limit}).map((p,i)=>same(final[i],raw[i])?p:final[i]);
    const points=visibleMap();flags=points.map((p,i)=>{
      const q=quality[i];
      return !p || [points[i-1],points[i+1]].some(b=>b&&S.distance(b,p)>limit) ||
        !!(q&&same(p,raw[i])&&(q.used<3||q.error>5||q.weak||q.views>q.used));
    });
    const changes=suggestions.filter((p,i)=>!same(p,final[i])).length;
    setText('qualityStats',points.filter(Boolean).length+' / '+points.length+' mapped · '+flags.filter(Boolean).length+' to review');
    const missing=final.filter(p=>!p).length;
    const tilt=Number.isFinite(project.levelDegrees)?` Leveled by ${project.levelDegrees.toFixed(1)}°.`:'';
    setText('mapGuide',rawView?'Original measurements. Preview, export and apply will use Raw.':
      missing?`${missing} LEDs still missing after automatic repairs. Edit them or rescan.`:
      `All LEDs have positions.${tilt} Preview before applying.`);
    $('inspectLed').hidden=rawView;
    setText('acceptAll','Accept suggestions ('+changes+')');$('acceptAll').disabled=!changes;
    $('mapUndo').disabled=!history.length;$('mapRedo').disabled=!future.length;
    $('nextFlag').disabled=!flags.includes(true);
    select(index);
  }
  $('ledIndex').onchange=()=>select(+$('ledIndex').value);
  click('ledPrev',()=>select(index-1));click('ledNext',()=>select(index+1));
  click('nextFlag',()=>{const i=flags.indexOf(true,index+1);select(i<0?flags.indexOf(true):i);});
  $('mapVersion').onchange=review;$('maxSpace').onchange=review;$('strand').onchange=drawMap;
  let yaw=.38,pitch=.16,zoom=1,pan=[0,0],dots=[],drag;
  function resetView(){yaw=.38;pitch=.16;zoom=1;pan=[0,0];}
  click('fitMap',()=>{resetView();drawMap();});
  function drawMap() {
    const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
    const ratio=Math.min(devicePixelRatio,2);map.width=w*ratio;map.height=h*ratio;
    const g=map.getContext('2d');g.scale(ratio,ratio);dots=[];
    const pts=visibleMap(),lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
    for(const p of pts) if(p) for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}
    if(!finite(lo[0])){g.fillStyle='#b8b6d1';g.textAlign='center';g.font='14px system-ui';g.fillText('Open JSON, load a map or try Example map',w/2,h/2);return;}
    const center=lo.map((x,i)=>(x+hi[i])/2),scale=.82*Math.min(w,h)*zoom/Math.max(1,...lo.map((x,i)=>hi[i]-x));
    const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
    g.beginPath();
    pts.forEach((p,i)=>{
      if(!p)return;
      const [x,y,z]=p.map((v,k)=>(v-center[k])*scale),d=x*s+y*c;
      const u=w/2+pan[0]+x*c-y*s,v=h/2+pan[1]-z*a+d*b;
      dots.push([u,v,i,d*a+z*b]);if(pts[i-1])g.lineTo(u,v);else g.moveTo(u,v);
    });
    if($('strand').checked){g.strokeStyle='#8b9dcc70';g.stroke();}
    dots.sort((a,b)=>a[3]-b[3]);
    for(const [x,y,i] of dots) {
      g.beginPath();g.arc(x,y,i===index?5:pts.length>2500?1.6:3,0,Math.PI*2);
      g.fillStyle=i===index?'#ccacff':flags[i]?'#ffaf71':pts===project.final&&!same(pts[i],measured[i])?'#72e4bd':'#939fb9';g.fill();
    }
    const active=dots.find(d=>d[2]===index);
    if(active){const [x,y]=active;g.strokeStyle='#eadbff';g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.stroke();g.fillStyle='#eadbff';g.fillText('#'+index,x+12,y-7);}
  }
  new ResizeObserver(drawMap).observe(map);
  map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,pan,yaw,pitch,moved:false};};
  map.onpointermove=e=>{
    if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)<4&&!drag.moved)return;drag.moved=true;
    if(e.shiftKey)pan=[drag.pan[0]+dx,drag.pan[1]+dy];else{yaw=drag.yaw+dx*.01;pitch=drag.pitch+dy*.01;}drawMap();
  };
  map.onpointercancel=()=>drag=null;
  map.onpointerup=e=>{
    if(drag&&!drag.moved){let best=14,target=index;for(const [x,y,i] of dots){const d=Math.hypot(x-e.offsetX,y-e.offsetY);if(d<=best){target=i;best=d;}}if(best<14&&!$('inspectLed').hidden)$('inspectLed').open=true;select(target);}
    drag=null;
  };
  map.onwheel=e=>{e.preventDefault();zoom=Math.min(25,Math.max(.2,zoom*Math.exp(-e.deltaY*.001)));drawMap();};
  function output() {
    check(!project.stale,'Recalculate the map after changing views or calibration.');
    const points=visibleMap();
    check(points.every(validPoint),'This map has missing LEDs. Choose a complete map before exporting, previewing or applying.');
    return {leds:points.map(([x,y,z],id)=>({id,x,y,z}))};
  }
  click('exportMap',()=>save(output(),'corrected.json'));
  click('previewMap',()=>preview(output().leds));
  click('loadMap',()=>work(async()=>open(parseMap(await request('/animation/coordinates')))));
  click('applyMap',()=>work(async()=>{
    const version=$('mapVersion').selectedOptions[0].textContent,data=output(),status=await request('/status');
    check(status.num_leds===data.leds.length,'LED count differs from the controller.');
    check((await request('/scan/status')).state===0,'Finish the LED test first.');
    if(!confirm(`Replace the installed map with ${version}? Check flagged LEDs first. Do not disconnect during upload.`))return;
    if(status.coords_loaded || status.map_stored){
      const old=await request('/animation/coordinates');save(old,'coordinates-backup.json');
      if(!confirm('Confirm the backup downloaded before continuing. Upload now?'))return;
    }
    const body=new FormData();body.append('file',new Blob([JSON.stringify(data)],{type:'application/json'}),'coords.json');
    await request('/upload',{method:'POST',body});
    const actual=parseMap(await request('/animation/coordinates')),after=await request('/status');
    check(after.coords_loaded&&after.coord_count===data.leds.length&&actual.raw.length===data.leds.length&&data.leds.every(({x,y,z},i)=>same(actual.raw[i],[x,y,z])),'Verification failed. Inspect the map and restore your backup if needed.');
    consoleView.mapChanged();fetchStatus();note('Verified '+after.coord_count+' installed LEDs.');
    alert(`${version} coordinates applied to the tree. All ${after.coord_count} LED positions were verified.`);
  }));
  // Controller settings persist in NVS. Importing a project never writes the device.
  const hardwareFields={brightness:'bootLevel',step:'remoteStep',fps:'bootFps',autoplay:'bootInterval',scanBrightness:'scanLevel',scanMs:'testStep'};
  const sharedFields={spacing:'maxSpace',settle:'settle',rotation:'rotation'};
  let controller=null,editedConfig=false;
  $('treeConfig').addEventListener('input',()=>{editedConfig=true;});
  $('reloadController').disabled=offline;
  function displayController(record,useShared) {
    check(record?.settings?.version===1 && record.boot && record.maxLeds>=record.settings.ledCount,'Unsupported controller settings.');
    controller=record;
    const values=record.settings;
    for(const [field,id] of Object.entries(hardwareFields)) $(id).value=values[field];
    if(useShared) {
      if(!populated(project)) {
        customCount=false;project={...blank(values.ledCount),config:project.config};$('retryIndex').value=0;
      }
      if(+$('rotation').value!==values.rotation && project.views.some(v=>v.some(Boolean)))invalidate();
      for(const [field,id] of Object.entries(sharedFields)) $(id).value=values[field];
    }
    $('deviceDefaults').disabled=false;$('saveController').disabled=false;
    setText('deviceInfo',`Saves strand length (1–${record.maxLeds}), scan settings and defaults to the ESP32. LED test step 0 = manual. Save project only downloads scan data.`);
    refresh();
  }
  async function readController(manual=false) {
    $('reloadController').disabled=true;
    try {
      const record=await request('/settings');
      displayController(record,manual||(!editedConfig&&!customCount&&!busy&&!populated(project)));
      if(manual)note('Read controller settings.'+(populated(project)?' Existing map length preserved.':''));
    } catch(e) {
      $('saveController').disabled=true;$('deviceDefaults').disabled=true;
      setText('deviceInfo','Settings could not be read. Check the firmware version and try Read tree.');
    } finally {$('reloadController').disabled=false;}
  }
  click('reloadController',()=>readController(true));
  click('saveController',async()=>{
    const previous=controller;
    check(previous && project.ledCount<=previous.maxLeds,`This controller supports 1–${previous?.maxLeds} LEDs. The offline project can be larger.`);
    const values={version:1,ledCount:project.ledCount};
    for(const [field,id] of Object.entries({...hardwareFields,...sharedFields})) values[field]=number(id);
    const matches=record=>Object.keys(values).every(key=>record?.settings?.[key]===values[key]);
    if(matches(previous)){note('These settings are already active.');return;}
    const changed=values.ledCount!==previous.settings.ledCount;
    const warning=changed?`Change the strand from ${previous.settings.ledCount} to ${values.ledCount} LEDs? A different-length map stays saved but inactive until replaced or the count is restored. `:'';
    if(!confirm(warning+'Save these settings and restart the ESP32? Playback stops and Wi-Fi briefly drops.'))return;
    await work(async()=>{
      const body=new URLSearchParams({settings:JSON.stringify(values)});
      const result=await request('/settings',{method:'POST',headers:{'X-Tree-Boot':previous.boot},body});
      if(result==='unchanged'){note('These settings are already active.');return;}
      check(result==='restarting','Unexpected response. Read tree to check settings.');
      $('saveController').disabled=true;
      note('Settings stored. Waiting for restart… Rejoin the tree Wi-Fi if necessary.');
      const deadline=Date.now()+30000;
      while(Date.now()<deadline) {
        await wait(1600);
        let next;
        try{next=await request('/settings');}catch{continue;}
        if(next.boot===previous.boot)continue;
        check(matches(next),'Restarted with different settings. Choose Read tree to inspect.');
        displayController(next,false);consoleView.mapChanged();await fetchStatus();
        note('Verified controller settings after restart · '+values.ledCount+' LEDs.');return;
      }
      note('Restart not verified. Rejoin the tree Wi-Fi and choose Read tree.',true);
    });
  });
  click('changeWifi',async()=>{
    const button=$('changeWifi');
    if(button.dataset.mode==='ap') {
      if(confirm('Open the setup portal? Save any unsaved work before leaving Tree Studio.'))location.assign('/');
      return;
    }
    const steps=`Join ${button.dataset.ssid} with password merrychristmas. Tap the Wi-Fi sign-in prompt, or open http://192.168.4.1/ if it doesn’t appear.`;
    if(!confirm('Disconnect the tree from Wi-Fi and start setup? Save any work first. '+steps+' The last working network remains saved.'))return;
    button.disabled=true;button.dataset.switching='true';
    try {
      const {boot}=await request('/settings');
      check(boot,'Read controller settings first.');
      const reply=await request('/wifi/setup',{method:'POST',headers:{'X-Tree-Boot':boot}});
      check(reply==='switching','Could not start Wi-Fi setup.');
      setText('wifiHelp',steps);note(steps);
    }catch(e){delete button.dataset.switching;button.disabled=false;note(e.message,true);}
  });
  if(!offline)readController();
  refresh();return {leave};
}
