/* Public site. All editable content is generated from the workbook/catalog. */
(()=>{'use strict';
const data=window.SIGED_DATA;
if(!data){const err=document.getElementById('load-error');err.hidden=false;err.textContent='No se pudieron cargar los contenidos. Aplicá el Excel desde el administrador local.';return;}
const $=id=>document.getElementById(id);
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function link(url,label){const a=el('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function paragraphs(target,text){String(text).split(/\n\s*\n/).filter(Boolean).forEach(t=>target.append(el('p','',t)));}
function details(row){const d=el('details','accordion');const s=el('summary','',row['Título']);const b=el('div','accordion-body');paragraphs(b,row['Texto']);d.append(s,b);return d;}
const visible=data.panels.filter(p=>p.Visible==='Sí').sort((a,b)=>a.Orden-b.Orden);
const groups=new Map();visible.filter(p=>p.Grupo!=='Fortalecimiento').forEach(p=>{if(!groups.has(p.Grupo))groups.set(p.Grupo,new Map());const cats=groups.get(p.Grupo);if(!cats.has(p['Categoría']))cats.set(p['Categoría'],[]);cats.get(p['Categoría']).push(p);});
for(const [group,categories] of groups){const block=el('div','dimension-group');block.append(el('h3','',group));for(const [category,rows] of categories){const c=el('div','category');if(rows.length>1||rows[0]['Título']!==category)c.append(el('h4','',category));rows.forEach(row=>c.append(details(row)));block.append(c);}$('dimensions-content').append(block);}
visible.filter(p=>p.Grupo==='Fortalecimiento').forEach(p=>$('strength-content').append(details(p)));

// Geometry is generated from the trusted local SVG, never from uploaded text.
const svgDoc=new DOMParser().parseFromString(data.svg,'image/svg+xml');
const svg=document.importNode(svgDoc.documentElement,true);svg.setAttribute('role','group');svg.setAttribute('aria-label','Jurisdicciones argentinas. Seleccioná una para consultar su ficha.');svg.removeAttribute('style');$('argentina-map').append(svg);
const mapRows=new Map(data.map.map(p=>[p['Código'],p]));
const select=$('province-select');
data.map.slice().sort((a,b)=>a['Jurisdicción'].localeCompare(b['Jurisdicción'],'es')).forEach(row=>{const o=el('option','',row['Jurisdicción']);o.value=row['Código'];select.append(o);});
for(const category of [...new Set(data.map.map(row=>row['Tipo de sistema']))]){const item=el('span');item.dataset.type=category;item.append(el('i'),document.createTextNode(category));$('map-legend').append(item);}
let selected=null;
function showProvince(code,focus=true){const row=mapRows.get(code);if(!row)return;selected=code;select.value=code;svg.querySelectorAll('#features path').forEach(p=>{p.classList.toggle('is-selected',p.id===code);p.setAttribute('aria-pressed',String(p.id===code));});const panel=$('province-detail');panel.replaceChildren();panel.hidden=false;const close=el('button','close','Cerrar');close.type='button';close.onclick=()=>{panel.hidden=true;selected=null;select.value='';svg.querySelectorAll('.is-selected').forEach(p=>{p.classList.remove('is-selected');p.setAttribute('aria-pressed','false');});select.focus();};panel.append(close,el('h3','',row['Jurisdicción']),el('p','',row['Tipo de sistema']));const dl=el('dl');for(const [field,label] of [['Nombre del sistema','Sistema'],['Año de inicio','Año de inicio'],['Sectores de gestión','Sectores de gestión'],['Indicadores','Indicadores'],['Unidades de registro','Unidades de registro'],['Variables','Variables'],['Perfiles','Perfiles'],['Niveles de enseñanza','Niveles de enseñanza'],['Fuente','Fuente'],['Fecha de referencia','Fecha de referencia'],['Observaciones','Observaciones']]){if(row[field]){const box=el('div');box.append(el('dt','',label),el('dd','',row[field]));dl.append(box);}}panel.append(dl);if(focus){panel.focus({preventScroll:true});panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});}}
svg.querySelectorAll('#features path').forEach(path=>{const row=mapRows.get(path.id);if(!row)return;path.dataset.type=row['Tipo de sistema'];path.setAttribute('tabindex','0');path.setAttribute('role','button');path.setAttribute('aria-label',`${row['Jurisdicción']}: ${row['Tipo de sistema']}`);path.setAttribute('aria-pressed','false');const title=document.createElementNS('http://www.w3.org/2000/svg','title');title.textContent=`${row['Jurisdicción']} · ${row['Tipo de sistema']}`;path.prepend(title);path.addEventListener('click',()=>showProvince(path.id));path.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showProvince(path.id);}});});
select.addEventListener('change',()=>{if(select.value)showProvince(select.value);else if(selected)$('province-detail').querySelector('.close').click();});

const mesas=data.documents.filter(d=>d.section==='mesas').sort((a,b)=>b.order-a.order);
for(const doc of mesas){const card=el('article','mesa-card');card.append(el('p','date',doc.date||String(doc.year||'')),el('h3','',doc.title),el('p','',doc.summary));card.append(doc.url?link(doc.url,doc.link_label||'Consultar minuta'):el('span','unavailable','Minuta no disponible'));$('mesas-list').append(card);}
for(const [id,direction] of [['mesas-prev',-1],['mesas-next',1]])$(id).onclick=()=>$('mesas-list').scrollBy({left:322*direction,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
const publications=data.documents.filter(d=>d.section==='publicaciones').sort((a,b)=>a.order-b.order);
function renderDocuments(){const docs=publications;const grid=$('documents-grid');grid.replaceChildren();$('document-count').textContent=`${docs.length} ${docs.length===1?'publicación':'publicaciones'}`;if(!docs.length){grid.append(el('p','empty-result','Todavía no hay publicaciones disponibles.'));return;}for(const doc of docs){const card=el('article','doc-card');const cover=el('div','doc-cover');if(doc.cover){const img=el('img');img.src=doc.cover;img.alt=`Portada: ${doc.title}`;img.loading='lazy';img.width=220;img.height=300;img.addEventListener('error',()=>img.replaceWith(el('div','cover-placeholder',doc.title)),{once:true});cover.append(img);}else cover.append(el('div','cover-placeholder',doc.title));const body=el('div','doc-info');body.append(el('h3','',doc.title));const meta=[doc.author,doc.institution,doc.year].filter(Boolean).join(' · ');if(meta)body.append(el('p','doc-meta',meta));if(doc.url)body.append(link(doc.url,'Consultar documento'));card.append(cover,body);grid.append(card);}}
renderDocuments();
// Gentle autoplay with explicit pause and support for reduced motion.
const photosTrack=$('photos-track');
if(photosTrack){
 const photos=window.SIGED_GALLERY||[];
 photos.forEach((photo,index)=>{const figure=el('figure','photo-frame');figure.setAttribute('role','group');figure.setAttribute('aria-label',`${index+1} de ${photos.length}`);const img=el('img');img.src=photo.src;img.alt=photo.alt;img.width=photo.width;img.height=photo.height;img.loading='lazy';img.decoding='async';figure.append(img);photosTrack.append(figure);});
 const prev=$('photos-prev'),next=$('photos-next'),toggle=$('photos-toggle');
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const behavior=()=>reducedMotion.matches?'instant':'smooth';
 let paused=reducedMotion.matches,visible=!('IntersectionObserver' in window),timer=null,focusPaused=false,hovered=false;
 function move(direction){const step=photosTrack.querySelector('.photo-frame')?.getBoundingClientRect().width||280;photosTrack.scrollBy({left:direction*(step+16),behavior:behavior()});}
 function updateControls(){prev.disabled=photosTrack.scrollLeft<2;next.disabled=photosTrack.scrollLeft+photosTrack.clientWidth>=photosTrack.scrollWidth-2;}
 function stop(){if(timer!==null){clearInterval(timer);timer=null;}}
 function schedule(){stop();if(paused||!visible||document.hidden||focusPaused||hovered)return;timer=setInterval(()=>{if(photosTrack.scrollLeft+photosTrack.clientWidth>=photosTrack.scrollWidth-2)photosTrack.scrollTo({left:0,behavior:'instant'});else move(1);},6500);}
 function updateToggle(){toggle.textContent=paused?'Reproducir':'Pausar';toggle.setAttribute('aria-label',paused?'Reproducir avance automático de fotografías':'Pausar avance automático de fotografías');}
 prev.onclick=()=>{move(-1);schedule();};next.onclick=()=>{move(1);schedule();};
 toggle.onclick=()=>{paused=!paused;if(!paused){focusPaused=false;hovered=false;}updateToggle();schedule();};
 const gallery=photosTrack.closest('.gallery-section');
 gallery.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;stop();}});gallery.addEventListener('pointerleave',()=>{hovered=false;schedule();});
 gallery.addEventListener('focusin',()=>{focusPaused=true;stop();});gallery.addEventListener('focusout',()=>setTimeout(()=>{focusPaused=gallery.contains(document.activeElement);schedule();},0));
 photosTrack.addEventListener('pointerdown',stop);photosTrack.addEventListener('pointerup',schedule);photosTrack.addEventListener('pointercancel',schedule);
 document.addEventListener('visibilitychange',schedule);
 reducedMotion.addEventListener('change',event=>{if(event.matches)paused=true;updateToggle();schedule();});
 if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();},{threshold:.2}).observe(gallery);}
 photosTrack.addEventListener('keydown',event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}});
 photosTrack.addEventListener('scroll',updateControls,{passive:true});window.addEventListener('resize',updateControls);requestAnimationFrame(updateControls);updateToggle();schedule();
}
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+entry.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}}},{rootMargin:'-15% 0px -55% 0px',threshold:0});document.querySelectorAll('main>section[id]').forEach(s=>observer.observe(s));}
})();
