/* Esri maps on top of the drawn maps. No key, no signal or an error: the drawn map stays. */
(function(){
'use strict';
var els=[].slice.call(document.querySelectorAll('.mapw'));if(!els.length||!window.IntersectionObserver||!window.fetch)return;
var nl=document.documentElement.lang==='nl',root=nl?'../':'',L=function(a,b){return nl?b:a},ready;
function js(u){return new Promise(function(ok,no){var s=document.createElement('script');s.src=root+u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
function prep(){return ready||(ready=fetch(root+'map-key.txt',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(t){
  var k=t.replace(/["'“”‘’\s\uFEFF]/g,'');if(/[^\w.\-|]/.test(k)||k.length<40)throw 0;
  var c=document.createElement('link');c.rel='stylesheet';c.href=root+'lib/maplibre-gl.css';document.head.insertBefore(c,document.head.querySelector('link[rel=stylesheet]'));
  return js('lib/maplibre-gl.js').then(function(){return js('lib/maplibre-arcgis.min.js')}).then(function(){return k})}))}
function make(w,key){
  var d=JSON.parse(w.dataset.map),box=document.createElement('div');box.className='mapl';w.appendChild(box);
  var done=false,map;function fail(){if(done)return;done=true;try{map&&map.remove()}catch(e){}box.remove()}
  try{map=new maplibregl.Map({container:box,bounds:[[d.b[0],d.b[1]],[d.b[2],d.b[3]]],maxZoom:13,minZoom:4,attributionControl:false,cooperativeGestures:true,dragRotate:false,pitchWithRotate:false,
    locale:nl?{'CooperativeGesturesHandler.WindowsHelpText':'Houd Ctrl ingedrukt en scroll om te zoomen','CooperativeGesturesHandler.MacHelpText':'Houd ⌘ ingedrukt en scroll om te zoomen','CooperativeGesturesHandler.MobileHelpText':'Gebruik twee vingers om de kaart te bewegen','NavigationControl.ZoomIn':'Inzoomen','NavigationControl.ZoomOut':'Uitzoomen','Map.Title':w.dataset.alt}:{'Map.Title':w.dataset.alt}})}catch(e){return fail()}
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
  var sat=false;
  map.on('style.load',function(){if(!d.r.length||map.getSource('route'))return;map.addSource('route',{type:'geojson',data:{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:d.r}}});map.addLayer({id:'route',type:'line',source:'route',paint:{'line-color':sat?'#EFDDB4':'#6E4C14','line-width':3,'line-dasharray':[2.5,2]}})});
  var pins=d.m.map(function(m){var p=document.createElement('div'),b=document.createElement('b');p.className='pin';p.textContent=m[3]||'';b.className=m[4];b.textContent=m[2];p.appendChild(b);new maplibregl.Marker({element:p}).setLngLat([m[0],m[1]]).addTo(map);return p});
  function filt(){if(w.dataset.on==null)return;var on=w.dataset.on?w.dataset.on.split(',').map(Number):[],B=new maplibregl.LngLatBounds();d.m.forEach(function(m,i){var ok=on.indexOf(m[3])>=0;pins[i].style.display=ok?'':'none';if(ok)B.extend([m[0],m[1]])});
    if(on.length===d.m.length)map.fitBounds([[d.b[0],d.b[1]],[d.b[2],d.b[3]]]);else if(on.length)map.fitBounds(B,{padding:{top:70,bottom:50,left:60,right:110},maxZoom:9})}
  w.addEventListener('mapfilter',filt);filt();
  var style=maplibreArcGIS.BasemapStyle.applyStyle(map,{style:'arcgis/streets',token:key,preferences:{language:nl?'nl':'en'},attributionControl:{collapsed:true}});
  style.on('BasemapStyleError',function(){if(!w.classList.contains('live'))fail()});
  var t=setTimeout(function(){if(!w.classList.contains('live'))fail()},15000);
  map.once('idle',function(){if(done)return;clearTimeout(t);w.classList.add('live');w.querySelector('svg').setAttribute('aria-hidden','true')});
  var sw=document.createElement('div');sw.className='mapt';sw.setAttribute('role','group');sw.setAttribute('aria-label',L('Kind of map','Soort kaart'));
  [[L('Map','Kaart'),false,'arcgis/streets'],[L('Satellite','Satelliet'),true,'arcgis/imagery']].forEach(function(o){var b=document.createElement('button');b.type='button';b.textContent=o[0];b.setAttribute('aria-pressed',o[1]===sat);b.addEventListener('click',function(){if(sat===o[1])return;sat=o[1];box.classList.toggle('sat',sat);[].forEach.call(sw.children,function(x){x.setAttribute('aria-pressed',x===b)});style.updateStyle({style:o[2]})});sw.appendChild(b)});
  box.appendChild(sw)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);prep().then(function(k){make(e.target,k)}).catch(function(){})})},{rootMargin:'200px'});
els.forEach(function(e){io.observe(e)});
})();
