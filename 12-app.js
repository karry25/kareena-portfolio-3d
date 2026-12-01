/* Kareena portfolio v6 - 3D hero + interactions. Classic scripts only (file:// safe). */
(function(){
'use strict';
var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var finePointer = window.matchMedia('(pointer: fine)').matches;
if (finePointer) document.body.classList.add('fine-pointer');

/* ---------- accent switcher ---------- */
var ACCENTS = {coral:'#e8442e', green:'#1fa855', amber:'#e89a1f', blue:'#2f6fed'};
var accentListeners = [];
function setAccent(name){
  document.body.setAttribute('data-accent', name === 'coral' ? '' : name);
  document.querySelectorAll('.swatch').forEach(function(s){ s.classList.toggle('is-on', s.getAttribute('data-accent') === name); });
  accentListeners.forEach(function(fn){ fn(ACCENTS[name]); });
}
document.querySelectorAll('.swatch').forEach(function(s){
  s.addEventListener('click', function(){ setAccent(s.getAttribute('data-accent')); });
});

/* ---------- rotating word ---------- */
var WORDS = ['BOOKED.','CALLED.','FOUND.','CHOSEN.'];
var rot = document.getElementById('rotator'), wi = 0;
if (!reduced) setInterval(function(){
  rot.classList.remove('swap'); void rot.offsetWidth; rot.classList.add('swap');
  setTimeout(function(){ wi = (wi+1) % WORDS.length; rot.textContent = WORDS[wi]; }, 220);
}, 2600);

/* ---------- custom cursor ---------- */
if (finePointer){
  var dot = document.querySelector('.cursor-dot'), ring = document.querySelector('.cursor-ring');
  var mx = innerWidth/2, my = innerHeight/2, rx = mx, ry = my;
  addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; dot.style.transform = 'translate(' + (mx-5) + 'px,' + (my-5) + 'px)'; });
  (function loop(){ rx += (mx-rx)*.16; ry += (my-ry)*.16; ring.style.transform = 'translate(' + (rx-19) + 'px,' + (ry-19) + 'px)'; requestAnimationFrame(loop); })();
  document.querySelectorAll('a,button,.swatch').forEach(function(el){
    el.addEventListener('mouseenter', function(){ ring.classList.add('grow'); });
    el.addEventListener('mouseleave', function(){ ring.classList.remove('grow'); });
  });
}

/* ---------- reveal on scroll ---------- */
var io = new IntersectionObserver(function(es){
  es.forEach(function(en){ if (en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
}, {threshold:.12});
document.querySelectorAll('.reveal').forEach(function(el){ io.observe(el); });

/* ---------- tile tilt ---------- */
if (finePointer && !reduced){
  document.querySelectorAll('.tilt').forEach(function(t){
    t.addEventListener('mousemove', function(e){
      var r = t.getBoundingClientRect();
      var x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5;
      t.style.transform = 'perspective(800px) rotateY(' + (x*7) + 'deg) rotateX(' + (-y*7) + 'deg)';
    });
    t.addEventListener('mouseleave', function(){ t.style.transform = ''; });
  });
}

/* ---------- lightbox ---------- */
var lb = document.getElementById('lightbox'), lbBody = document.getElementById('lb-body'), lbCap = document.getElementById('lb-caption');
document.querySelectorAll('.work-img').forEach(function(item){
  item.addEventListener('click', function(){
    var img = item.querySelector('img');
    lbBody.innerHTML = img ? '<img src="' + img.src + '" alt="">' : '<div style="background:var(--accent);color:#fff;font-family:Oswald,sans-serif;font-size:3rem;text-transform:uppercase;padding:4rem 3rem;border-radius:12px">Your business here?</div>';
    lbCap.textContent = item.getAttribute('data-caption');
    lb.classList.add('open');
  });
});
function closeLb(){ lb.classList.remove('open'); }
document.getElementById('lb-close').addEventListener('click', closeLb);
lb.addEventListener('click', function(e){ if (e.target === lb) closeLb(); });
addEventListener('keydown', function(e){ if (e.key === 'Escape') closeLb(); });

/* ---------- magnetic buttons ---------- */
if (finePointer && !reduced){
  document.querySelectorAll('.magnetic').forEach(function(b){
    b.addEventListener('mousemove', function(e){
      var r = b.getBoundingClientRect();
      b.style.transform = 'translate(' + ((e.clientX-r.left-r.width/2)*.25) + 'px,' + ((e.clientY-r.top-r.height/2)*.35) + 'px)';
    });
    b.addEventListener('mouseleave', function(){ b.style.transform = ''; });
  });
}

/* ---------- three.js hero ---------- */
var heroCanvasHost = document.getElementById('hero-canvas');
var renderer = null;
try {
  if (!window.THREE) throw new Error('three missing');
  var test = document.createElement('canvas');
  if (!(test.getContext('webgl') || test.getContext('experimental-webgl'))) throw new Error('no webgl');

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
  camera.position.set(0, 0, 6.2);
  renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  heroCanvasHost.appendChild(renderer.domElement);

  var knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.12, .34, 240, 36),
    new THREE.MeshStandardMaterial({color:0xe8442e, metalness:.82, roughness:.28})
  );
  scene.add(knot);

  var key = new THREE.DirectionalLight(0xffffff, 1.15); key.position.set(3, 4, 5); scene.add(key);
  var rim = new THREE.PointLight(0xe8442e, 14, 30); rim.position.set(-4, -2, 3); scene.add(rim);
  var fill = new THREE.PointLight(0x6a7bd8, 8, 30); fill.position.set(4, -3, -2); scene.add(fill);
  scene.add(new THREE.AmbientLight(0xffffff, .28));

  accentListeners.push(function(hex){
    knot.material.color.set(hex);
    rim.color.set(hex);
  });

  /* layout: object right on desktop, centered-behind on mobile */
  var targetX = 0, targetY = 0, px = 0, py = 0;
  function place(){
    var w = heroCanvasHost.clientWidth, h = heroCanvasHost.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w/h; camera.updateProjectionMatrix();
    knot.position.x = w > 860 ? 2.05 : 0;
    knot.position.y = w > 860 ? 0 : .55;
    var s = w > 860 ? 1 : .82;
    knot.scale.set(s, s, s);
  }
  place();
  addEventListener('resize', place);

  function onMove(cx, cy){
    targetX = (cx/innerWidth - .5) * 2;
    targetY = (cy/innerHeight - .5) * 2;
  }
  if (finePointer) addEventListener('mousemove', function(e){ onMove(e.clientX, e.clientY); });
  addEventListener('touchmove', function(e){ if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY); }, {passive:true});

  var t0 = performance.now();
  var visible = true;
  new IntersectionObserver(function(es){ visible = es[0].isIntersecting; }).observe(heroCanvasHost);

  function frame(now){
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    var t = (now - t0)/1000;
    px += (targetX - px) * .05; py += (targetY - py) * .05;
    if (!reduced){
      knot.rotation.x = t * .22 + py * .35;
      knot.rotation.y = t * .3 + px * .55;
      knot.position.z = Math.sin(t * .8) * .22;
    } else {
      knot.rotation.set(.6, .8, 0);
    }
    /* scroll-linked: sink + spin away as hero leaves */
    var sc = Math.min(scrollY / innerHeight, 1);
    knot.position.y = (heroCanvasHost.clientWidth > 860 ? 0 : .55) - sc * 1.6;
    knot.rotation.z = sc * 1.2;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
} catch (err) {
  /* fallback: hero keeps its ink background; page fully usable */
  heroCanvasHost.style.background = 'radial-gradient(60% 60% at 72% 40%, #2a2a3c 0%, #14141c 70%)';
}

/* ---------- demo mode (?demo=1) ---------- */
if (/[?&]demo=1/.test(location.search)){
  function S(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  (async function(){
    await S(2600);
    setAccent('green');
    await S(1600);
    setAccent('blue');
    await S(1600);
    setAccent('coral');
    await S(1400);
    scrollTo({top: document.getElementById('work').offsetTop - 40, behavior:'smooth'});
    await S(2200);
    var w = document.querySelector('.work-img'); if (w) w.click();
    await S(2200);
    closeLb();
    await S(600);
    scrollTo({top: document.getElementById('how').offsetTop - 30, behavior:'smooth'});
    await S(2000);
    scrollTo({top: document.getElementById('contact').offsetTop - 30, behavior:'smooth'});
    await S(2200);
    scrollTo({top: 0, behavior:'smooth'});
  })();
}
})();

/* capture mode: fixed hero height for full-page screenshots */
if (/[?&]cap=1/.test(location.search)) document.body.classList.add('cap');
