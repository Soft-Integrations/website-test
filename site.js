(function(){
'use strict';
var D=window.SGE,nl=document.documentElement.lang==='nl',L=function(a,b){return nl?b:a},$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var root=nl?'../':'',mem={};
function load(){try{var v=JSON.parse(localStorage.getItem('sge-list'));if(v&&typeof v==='object')mem=v}catch(e){}if(!mem.birds)mem.birds={};if(!mem.f)mem.f={};return mem}
function save(){try{localStorage.setItem('sge-list',JSON.stringify(mem))}catch(e){}counts()}
var S=load(),by={};D.birds.forEach(function(b){by[b[0]]=b});
Object.keys(S.birds).forEach(function(n){if(!by[n])delete S.birds[n]});
function name(b){return b[nl?3:2]}function other(b){return b[nl?2:3]}
function ids(k){return Object.keys(S.birds).filter(function(n){return S.birds[n]===k}).map(Number).sort(function(a,b){return a-b})}
function counts(){var m=ids('m').length,w=ids('w').length;$$('[data-count]').forEach(function(e){e.textContent=m+w?'('+(m+w)+')':''});$$('[data-must]').forEach(function(e){e.textContent=m});$$('[data-nice]').forEach(function(e){e.textContent=w});var d=$('#dock');if(d)d.hidden=!(m+w)}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/gray/g,'grey').replace(/[-'’]/g,' ')}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pickBtns(n){var w=el('div','pk');[['m','Must'],['w',L('Nice','Gewenst')]].forEach(function(k){var b=el('button','',k[1]);b.type='button';b.dataset.pick=k[0];b.dataset.nr=n;b.setAttribute('aria-pressed',S.birds[n]===k[0]);b.setAttribute('aria-label',k[1]+': '+name(by[n]));w.appendChild(b)});return w}
function refresh(n){$$('[data-pick][data-nr="'+n+'"]').forEach(function(b){b.setAttribute('aria-pressed',S.birds[n]===b.dataset.pick)})}
document.addEventListener('click',function(e){
 var p=e.target.closest('[data-pick]');if(p){var n=p.dataset.nr;if(S.birds[n]===p.dataset.pick)delete S.birds[n];else S.birds[n]=p.dataset.pick;save();refresh(n);if(mine)drawMine();return}
 var t=e.target.closest('[data-trip]');if(t){S.f.trip=t.dataset.trip;save();location.href='my-list.html';return}
 var a=e.target.closest('[data-addplan]');if(a){var c=0;$$('.chips .must a').forEach(function(x){var n=x.hash.slice(2);if(!S.birds[n]){S.birds[n]='m';c++}});save();a.textContent=c?L(c+' birds added',c+' vogels toegevoegd'):L('Already on your list','Staat al op je lijst')}
});
counts();
/* birds page */
var list=$('#list');
if(list){(function(){
 var det=$('#det'),cur=null,rows=[],plate=null,q=$('#q'),g=$('#g'),fp=$('#fp'),fc=$('#fc'),heads=[],gn={};
 D.groups.forEach(function(x){gn[x[0]]=x[nl?2:1]});
 var frag=document.createDocumentFragment(),grp=null,h;
 D.birds.forEach(function(b){
  if(b[4]!==grp){grp=b[4];h=el('h2','gh',gn[grp]);h.rows=[];heads.push(h);frag.appendChild(h)}
  var r=el('div','br');r.id='b'+b[0];r.b=b;r.s=norm(b[2]+' '+b[3]);
  var o=el('button','bo');o.type='button';o.appendChild(el('span','nr',b[0]));var t=el('span','bt');t.appendChild(el('b','',name(b)));t.appendChild(el('span','',other(b)));o.appendChild(t);
  if(D.photos[b[0]]){var im=el('img','th');im.src=root+'img/'+D.photos[b[0]][0]+'.jpg';im.alt='';im.loading='lazy';o.appendChild(im)}
  o.addEventListener('click',function(){show(r)});r.appendChild(o);r.appendChild(pickBtns(b[0]));h.rows.push(r);rows.push(r);frag.appendChild(r)});
 list.appendChild(frag);
 var nar=window.matchMedia('(max-width:900px)');
 function place(){if(nar.matches&&cur)cur.after(det);else $('aside').appendChild(det)}
 nar.addEventListener('change',place);
 function show(r){
  if(nar.matches&&cur===r&&!det.hidden){det.hidden=true;return}
  if(cur)cur.classList.remove('on');cur=r;r.classList.add('on');det.hidden=false;det.textContent='';var b=r.b,p=D.photos[b[0]];
  if(p){var im=el('img');im.src=root+'img/'+p[0]+'.jpg';im.alt=name(b);im.width=p[1];im.height=p[2];im.className=p[2]>p[1]?'pt':'ls';det.appendChild(im)}else{var x=el('div','nop');var i=el('img');i.src=root+'img/icon-birding.png';i.alt='';x.appendChild(i);x.appendChild(el('p','',L('Photo to follow','Foto volgt')));det.appendChild(x)}
  var c=el('div','dc');c.appendChild(el('p','eye',L('Plate ','Plaat ')+b[1]+' · nr '+b[0]));c.appendChild(el('h2','',name(b)));c.appendChild(el('p','ot',other(b)+' · '+gn[b[4]]));c.appendChild(pickBtns(b[0]));
  var pl=D.plan[b[0]];c.appendChild(el('h3','',L('In our trips','In onze reizen')));
  if(pl){var u=el('ul'),tx={};pl.forEach(function(k){(tx[k[0]]=tx[k[0]]||[]).push(k[1])});Object.keys(tx).forEach(function(k){var ds=tx[k].filter(Boolean),li=el('li'),a=el('a','',D.trips[k][0]);a.href='trip-'+D.trips[k][1]+'.html'+(ds.length?'#day-'+ds[0]:'');li.appendChild(a);if(ds.length)li.appendChild(document.createTextNode(', '+L('day ','dag ')+ds.join(', ')));u.appendChild(li)});c.appendChild(u)}
  else c.appendChild(el('p','',L('Not in a day plan yet. Put it on your list and your guide tells you how realistic it is.','Nog niet in een dagprogramma. Zet hem op je lijst, dan vertelt je gids hoe realistisch hij is.')));
  det.appendChild(c);place()}
 function filter(){
  var s=norm(q.value.trim()).split(/\s+/).filter(Boolean),k=0;
  rows.forEach(function(r){var b=r.b,ok=(!g.value||b[4]===g.value)&&(fp.getAttribute('aria-pressed')!=='true'||D.photos[b[0]])&&(fc.getAttribute('aria-pressed')!=='true'||S.birds[b[0]])&&s.every(function(w){return /^\d+$/.test(w)?String(b[0])===w:r.s.indexOf(w)>=0});r.hidden=!ok;if(ok)k++});
  heads.forEach(function(h){h.hidden=!h.rows.some(function(r){return !r.hidden})});
  if(nar.matches)det.hidden=true;
  $('#cnt').textContent=k?k+L(k===1?' species':' species',k===1?' soort':' soorten'):L('No birds found. Try a shorter name or choose all groups.','Geen vogels gevonden. Probeer een kortere naam of kies alle groepen.')}
 q.addEventListener('input',filter);g.addEventListener('change',filter);[fp,fc].forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');filter()})});
 function jump(){var m=/^#b(\d+)$/.exec(location.hash),r=m&&document.getElementById('b'+m[1]);if(r){cur=null;show(r);if(nar.matches)r.scrollIntoView({block:'center'});else list.scrollTop=r.offsetTop-list.offsetTop-120;return true}}
 filter();if(!jump()&&!nar.matches)show(document.getElementById('b361'));window.addEventListener('hashchange',jump);
})()}
/* my list */
var mine=$('#mine');
function drawMine(){mine.textContent='';[['m',L('Must see','Must')],['w',L('Nice to have','Gewenst')]].forEach(function(k){var d=el('div'),a=ids(k[0]);d.appendChild(el('h3','',k[1]+' ('+a.length+')'));if(!a.length){var p=el('p','',k[0]==='m'?L('No birds yet. ','Nog geen vogels. '):L('No birds yet.','Nog geen vogels.'));if(k[0]==='m'){var h=el('a','',L('Choose your birds','Kies je vogels'));h.href='birds.html';p.appendChild(h)}d.appendChild(p)}a.forEach(function(n){var r=el('div','br'),o=el('a','bo');o.href='birds.html#b'+n;o.appendChild(el('span','nr',n));var t=el('span','bt');t.appendChild(el('b','',name(by[n])));t.appendChild(el('span','',other(by[n])));o.appendChild(t);r.appendChild(o);r.appendChild(pickBtns(n));d.appendChild(r)});mine.appendChild(d)});req()}
var F=['trip','kind','month','days','ppl','walk','stay','hide','note'];
function b64(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function req(){
 var f={};F.forEach(function(k){f[k]=$('#'+k).value.trim()});
 var tx=function(k){var e=$('#'+k);return e.options[e.selectedIndex].text},m=ids('m'),w=ids('w'),o=[],bl=function(a){return a.map(function(n){return '- '+n+' '+name(by[n])}).join('\n')};
 var code='SGE1.'+b64(JSON.stringify({l:nl?'nl':'en',f:f,m:m,w:w}));
 o.push(L('Trip: ','Reis: ')+tx('trip'),L('Kind of trip: ','Soort reis: ')+tx('kind'),L('Month: ','Maand: ')+tx('month'),L('Days: ','Dagen: ')+(f.days||'-'),L('People: ','Personen: ')+(f.ppl||'-'),L('Walking: ','Wandelen: ')+tx('walk'),'Lodges: '+tx('stay'),L('Photo hides: ','Fotohutten: ')+tx('hide'));
 if(f.note)o.push(L('Other wishes: ','Andere wensen: ')+f.note);
 var head=o.join('\n'),birds='\n\n'+L('Must see','Must')+' ('+m.length+')\n'+(bl(m)||'-')+'\n\n'+L('Nice to have','Gewenst')+' ('+w.length+')\n'+(bl(w)||'-'),end='\n\n'+L('Code for SeneGambia Experience (please leave this in):','Code voor SeneGambia Experience (laat deze staan):')+'\n'+code;
 full=head+birds+end;$('#out').textContent=full;
 var u=function(b){return 'mailto:info@gambia-birdingexperience.com?subject='+encodeURIComponent(L('Trip request','Reisaanvraag')+' · '+tx('trip'))+'&body='+encodeURIComponent(b.replace(/\n/g,'\r\n'))},x=u(full);long=false;
 if(x.length>1900){long=true;x=u(L('Paste your copied request here.','Plak hier je gekopieerde aanvraag.')+'\n\n'+head.slice(0,600))}
 $('#mail').href=x}
var full='',long=false;
function copy(){return navigator.clipboard?navigator.clipboard.writeText(full):Promise.reject()}
if(mine){
 F.forEach(function(k){var e=$('#'+k);if(S.f[k]!=null)e.value=S.f[k];e.addEventListener('input',function(){S.f[k]=e.value;save();req()})});
 drawMine();
 $('#copy').addEventListener('click',function(){copy().then(function(){$('#msg').textContent=L('Copied. You can paste it into an email.','Gekopieerd. Je kunt hem in een e-mail plakken.')},function(){var r=document.createRange();r.selectNodeContents($('#out'));var s=getSelection();s.removeAllRanges();s.addRange(r);$('#msg').textContent=L('The text is selected. Copy it yourself.','De tekst is geselecteerd. Kopieer hem zelf.')})});
 $('#mail').addEventListener('click',function(){if(long){copy().catch(function(){});$('#msg').textContent=L('Your list is too long to fill in automatically. We copied it: paste it into the email.','Je lijst is te lang om automatisch in te vullen. We hebben hem gekopieerd: plak hem in de e-mail.')}});
}
/* journals search */
var js=$('#js');
if(js){(function(){var ul=$('#jl'),m={};D.sights.forEach(function(s){(m[s[0]]=m[s[0]]||[]).push(s)});
 function go(){var q=norm(js.value.trim()),k=Object.keys(m).filter(function(n){return norm(by[n][2]+' '+by[n][3]).indexOf(q)>=0});if(!q)k=k.sort(function(a,b){return m[b].length-m[a].length||a-b}).slice(0,6);ul.textContent='';
  k.forEach(function(n){var li=el('li'),a=m[n];li.appendChild(el('b','',name(by[n])));var s=el('span');a.forEach(function(x,i){if(i)s.appendChild(document.createTextNode(' · '));var h=el('a','',L('Group ','Groep ')+x[1]+', '+L('day ','dag ')+x[2]);h.href=x[1]==='A'?'day-report.html#day-'+x[2]:'trip-report.html';h.title=D.days[x[2]-1][nl?1:0];s.appendChild(h)});li.appendChild(s);ul.appendChild(li)});
  $('#jc').textContent=!q?L('Most seen in these examples:','Het vaakst gezien in deze voorbeelden:'):k.length?k.length+L(' species found',k.length===1?' soort gevonden':' soorten gevonden'):L('Not in these example journals.','Niet in deze voorbeeldverslagen.')}
 js.addEventListener('input',go);go()})()}
/* day report tabs */
var reps=$('#reps');
if(reps){(function(){var s=$$('.rep',reps),t=$$('.tabs a');function go(){var h=location.hash||'#day-9',i=Math.max(0,t.findIndex(function(a){return a.hash===h}));s.forEach(function(x,j){x.hidden=j!==i});t.forEach(function(a,j){if(j===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});var a=t[i],p=a.parentNode;p.scrollLeft=a.offsetLeft-p.clientWidth/2+40}
 t.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();history.replaceState(null,'',a.hash);go()})});window.addEventListener('hashchange',go);go();if(location.hash)window.scrollTo(0,0)})()}
/* part 2 */
function mailto(s,b){return 'mailto:info@gambia-birdingexperience.com?subject='+encodeURIComponent(s)+'&body='+encodeURIComponent(b.replace(/\n/g,'\r\n'))}
$$('[data-hide]').forEach(function(b){b.addEventListener('click',function(){if(S.f.hide!=='2')S.f.hide='1';save();location.href='my-list.html'})});
/* filters: lodges, team */
$$('.fl').forEach(function(fl){var c={},it=$$('[data-c],[data-r]',fl.parentNode).filter(function(e){return e.classList.contains('blk')});$$('.tg',fl).forEach(function(g){g.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;c[g.dataset.f]=b.dataset.v;$$('button',g).forEach(function(x){x.setAttribute('aria-pressed',x===b)});var n=0,on=[];it.forEach(function(i,x){var ok=Object.keys(c).every(function(k){return !c[k]||i.dataset[k]===c[k]});i.hidden=!ok;if(ok){n++;on.push(x+1)}});var mw=$('.mapw',fl.parentNode);if(mw){mw.dataset.on=on.join(',');$$('svg [data-n]',mw).forEach(function(e){e.style.display=on.indexOf(+e.dataset.n)<0?'none':''});mw.dispatchEvent(new Event('mapfilter'))}var o=$('#nol');if(o)o.hidden=!!n})})});
/* vehicle calendar */
var wks=$('#weeks');
if(wks)(function(){
 var V=[{n:'Minibus · Mitsubishi Rosa',t:20,c:['00000001111100','11111111111111','00000000000000','00010000000000','00000000111111','11111111000000','00000000000000','00001100000000']},{n:L('4×4 · off-road','4×4 · terreinwagen'),t:7,c:['11111111000000','00011100001000','00000000000000','11111111110000','00000000000000','00110000001100','11110000000000','00000000000000']}];
 var M=L('Jan Feb Mar','jan feb mrt').split(' '),DN=L('Mon Tue Wed Thu Fri Sat Sun','ma di wo do vr za zo').split(' '),HP=[L('Morning','Ochtend'),L('Afternoon','Middag')],w=0,sel={};
 function dt(k,d){var x=new Date(Date.UTC(2027,0,4+k*7+d));return x.getUTCDate()+' '+M[x.getUTCMonth()]}
 function free(b){var f=b.split('0').length-1;return f===14?L('All free','Alles vrij'):f?String(f/2).replace('.',L('.',','))+L(' of 7 free',' van 7 vrij'):L('Full','Vol')}
 function weeks(){wks.textContent='';V.forEach(function(v){var r=el('div','wkr');r.appendChild(el('h3','',v.n));var g=el('div');v.c.forEach(function(b,k){var t=el('button','wkt');t.type='button';t.setAttribute('aria-pressed',k===w);t.appendChild(el('b','',L('Wk ','Wk ')+(k+1)));t.appendChild(el('span','',dt(k,0)));var a=el('div','bar');a.setAttribute('aria-hidden','true');b.split('').forEach(function(c){a.appendChild(el('i',c==='1'?'b':''))});t.appendChild(a);t.appendChild(el('b','',free(b)));t.addEventListener('click',function(){w=k;weeks();plan();$('#planner').scrollIntoView({block:'nearest'})});g.appendChild(t)});r.appendChild(g);wks.appendChild(r)})}
 function plan(){var p=$('#planner');p.textContent='';$('#wkh').textContent=L('2. Choose your half days: week ','2. Kies je halve dagen: week ')+(w+1)+' ('+dt(w,0)+' – '+dt(w,6)+')';V.forEach(function(v,i){var b=el('div','pl');b.appendChild(el('h3','',v.n));var g=el('div','pg');g.appendChild(el('span'));DN.forEach(function(d,k){g.appendChild(el('b','',d+' '+dt(w,k).split(' ')[0]))});HP.forEach(function(h,a){g.appendChild(el('span','rw',h));for(var d=0;d<7;d++){(function(d){var id=i+'-'+w+'-'+d+'-'+a;if(v.c[w][d*2+a]==='1'){var x=el('div','bk');x.appendChild(el('span','',L('booked','geboekt')));x.setAttribute('aria-label',DN[d]+' '+h+', '+L('booked','geboekt'));g.appendChild(x)}else{var t=el('button','',sel[id]?'✓':'+');t.type='button';t.setAttribute('aria-pressed',!!sel[id]);t.setAttribute('aria-label',v.n+', '+DN[d]+' '+dt(w,d)+', '+h);t.addEventListener('click',function(){if(sel[id])delete sel[id];else sel[id]=1;t.textContent=sel[id]?'✓':'+';t.setAttribute('aria-pressed',!!sel[id]);sum()});g.appendChild(t)}})(d)}});b.appendChild(g);p.appendChild(b)});sum()}
 function sum(){var ks=Object.keys(sel).sort(),k=$('#vk').value,n=+$('#vn').value||1,o=[],warn='';V.forEach(function(v,i){var a=ks.filter(function(x){return x[0]===String(i)});if(!a.length)return;var g=v.t-2,m=k==='p'?Math.floor(g/2):k==='c'?g-4:g;o.push(v.n+': '+a.map(function(x){var q=x.split('-');return DN[q[2]]+' '+dt(+q[1],+q[2])+' '+HP[q[3]].toLowerCase()}).join(', '));if(n>m)warn+=' '+v.n+L(' takes up to ',' heeft plaats voor hoogstens ')+m+L(' guests on this kind of trip.',' gasten bij dit soort uitje.')});
  $('#vsum').textContent=o.length?o.join(' | ')+'.'+warn:L('Nothing chosen yet. Tap a + in the calendar.','Nog niets gekozen. Tik op een + in de kalender.');
  var b=$('#vmail');if(o.length)b.removeAttribute('aria-disabled');else b.setAttribute('aria-disabled','true');
  var s=$('#vk');b.href=o.length?mailto(L('Vehicle request','Aanvraag vervoer'),o.join('\n')+'\n'+L('Kind of trip: ','Soort uitje: ')+s.options[s.selectedIndex].text+'\n'+L('People: ','Personen: ')+n):'#plan'}
 $('#vk').addEventListener('change',sum);$('#vn').addEventListener('input',sum);weeks();plan()})();
/* review form */
var rv=$('#rv');
if(rv)(function(){function go(){var n=+$('#rr').value,d=$('#rd');d.textContent='';for(var i=0;i<5;i++)d.appendChild(el('i',i<n?'b':''));$('#ro').textContent=$('#rt').value||L('[Your title]','[Je titel]');$('#rp').textContent=$('#rx').value||L('[Your text]','[Je tekst]');$('#rm').textContent=n+L(' of 5 · ',' van 5 · ')+$('#ra').value}
 rv.addEventListener('input',go);go();$('#rc').addEventListener('click',function(){var t=$('#rt').value+'\n\n'+$('#rx').value;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){$('#rs').textContent=L('Copied.','Gekopieerd.')},function(){$('#rs').textContent=L('Copying did not work. Select the text and copy it yourself.','Kopiëren lukte niet. Selecteer de tekst en kopieer hem zelf.')})})})();
/* app example */
var phn=$('#phone');
if(phn)(function(){var n=2;function show(k){$$('.scr',phn).forEach(function(s){s.hidden=s.dataset.s!==k});$$('nav [data-go],.apl [data-go]').forEach(function(b){if(b.dataset.go===k)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});$('.ps',phn).scrollTop=0}
 $$('[data-go]').forEach(function(b){b.addEventListener('click',function(){show(b.dataset.go);if(b.closest('.apl')&&window.innerWidth<901)phn.scrollIntoView({block:'start'})})});
 function cnt(){n=$$('[data-seen][aria-pressed=true]',phn).length;$$('[data-n]',phn).forEach(function(e){e.textContent=n});$$('[data-nt]',phn).forEach(function(e){e.textContent=n+5})}
 phn.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var r=b.closest('.lg');
  if('seen' in b.dataset||'photo' in b.dataset){var on=b.getAttribute('aria-pressed')!=='true',s=$('[data-seen]',r),p=$('[data-photo]',r);b.setAttribute('aria-pressed',on);if(b===p&&on)s.setAttribute('aria-pressed',true);if(b===s&&!on)p.setAttribute('aria-pressed',false);cnt();$('[data-gps]',phn).textContent=on?$('b',r).textContent+L(' logged · 07:12 · Abuko',' vastgelegd · 07:12 · Abuko'):$('b',r).textContent+L(' changed',' aangepast')}
  if('plus' in b.dataset){var c=$('[data-hc]',r),h=$('[data-ht]',phn);c.textContent=+c.textContent+1;h.textContent=+h.textContent+1}
  if('ready' in b.dataset){$('[data-st]',phn).textContent=L('waiting for the guide','wacht op de gids');b.textContent=L('Sent to the guide','Naar de gids gestuurd');b.disabled=true}});
 $('.cf',phn).addEventListener('submit',function(e){e.preventDefault();var i=$('input',e.target);if(i.value.trim()){$('.ch',phn).appendChild(el('p','me',i.value.trim()));i.value='';$('.ps',phn).scrollTop=9999}});show('today')})();
})();
