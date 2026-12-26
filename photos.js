// Version 12 — centralized project photo library.
// Bytes share the existing site attachment store; report snapshots remain separate.
const photoPage=12;
const photoCategories=['Site progress','Selections & finishes','Defects & issues','Reference & inspiration','Completion & handover','General'];
const photoAreas=['House','Garage','Project-wide'];
const photoTypes=['image/jpeg','image/png','image/webp'];
const photoFilters={q:'',category:'All',area:'All',from:'',to:'',linked:'All',entry:'',selection:''};
let photoActive=null, photoMode='', photoLimit=24, photoBusy=false, photoMessage='', photoUrls=[],photoGeneration=0;
const photoRecords=()=>data.projectPhotos||(data.projectPhotos=[]);
const photoById=id=>photoRecords().find(x=>x.id===id);
const photoEntries=id=>data.entries.filter(x=>(x.attachments||[]).some(a=>a.id===id));
const photoSelection=p=>data.selections.find(x=>x.id===p.selectionId);
const photoIsImage=a=>typeof a.type==='string'&&a.type.startsWith('image/');
const photoDisplay=p=>p.title||p.name||'Untitled photo';
const photoDate=p=>p.date||'Date not recorded';
function photoSync(){
 const list=photoRecords(), known=new Set(list.map(p=>p.id));let changed=false;
 for(const e of data.entries)for(const a of (e.attachments||[])){
  if(!photoIsImage(a)||known.has(a.id))continue;
  list.push({id:a.id,name:a.name,type:a.type,title:a.name,caption:'',date:e.date||'',area:e.area||'Project-wide',category:'Site progress',author:e.author||'',selectionId:'',source:'Site entry',includeInReport:true});
  known.add(a.id);changed=true;
 }
 // Existing entries are the source of truth for entry links. No binary copies.
 if(changed){try{save()}catch(e){console.warn('Photo metadata could not be saved; check storage capacity.',e)}}
}
function photoRows(){
 return photoRecords().filter(p=>{
  const entries=photoEntries(p.id),selection=photoSelection(p);
  const hay=[p.name,p.title,p.caption,p.author,p.area,p.category,p.location,p.date,selection?.name,...entries.map(e=>e.title||e.work)].join(' ').toLowerCase();
  return (!photoFilters.q||hay.includes(photoFilters.q.toLowerCase()))&&
   (photoFilters.category==='All'||p.category===photoFilters.category)&&
   (photoFilters.area==='All'||p.area===photoFilters.area)&&
   (!photoFilters.from||(p.date&&p.date>=photoFilters.from))&&
   (!photoFilters.to||(p.date&&p.date<=photoFilters.to))&&
   (photoFilters.linked==='All'||(photoFilters.linked==='Site entry'&&entries.length)||(photoFilters.linked==='Selection'&&selection)||(photoFilters.linked==='Unlinked'&&!entries.length&&!selection))&&
   (!photoFilters.entry||entries.some(e=>e.id===photoFilters.entry))&&
   (!photoFilters.selection||p.selectionId===photoFilters.selection);
 }).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.addedAt||'').localeCompare(a.addedAt||'')||a.name.localeCompare(b.name));
}
function photoClearFilters(){Object.assign(photoFilters,{q:'',category:'All',area:'All',from:'',to:'',linked:'All',entry:'',selection:''});photoLimit=24}
function photoEntryLabel(e){return [e.date,e.area,e.title||e.work||'Site entry'].filter(Boolean).join(' · ')}
function photoLinkOptions(rows,value,fn){return '<option value="">None</option>'+rows.map(x=>`<option value="${esc(x.id)}" ${x.id===value?'selected':''}>${esc(fn(x))}</option>`).join('')}
function photoContextName(){
 if(photoFilters.entry)return photoEntryLabel(data.entries.find(x=>x.id===photoFilters.entry)||{title:'Site entry'});
 if(photoFilters.selection)return data.selections.find(x=>x.id===photoFilters.selection)?.name||'Selection';
 return '';
}
function photoEditor(p){
 const existing=!!p;
 const e=existing?photoEntries(p.id)[0]:data.entries.find(x=>x.id===photoFilters.entry);
 const selectionId=existing?p.selectionId:photoFilters.selection;
 const category=p?.category||(selectionId?'Selections & finishes':photoFilters.category!=='All'?photoFilters.category:'Site progress');
 const area=p?.area||e?.area||(photoFilters.area!=='All'?photoFilters.area:'House');
 const field=(k,l,val='',type='text',req=false)=>`<label>${l}<input type="${type}" name="${k}" value="${esc(val)}" ${req?'required':''}></label>`;
 return `<div class="panel photo-editor" id="photo-editor"><div class="section-head"><h3>${existing?'Edit photo details':'Upload photos'}</h3><button class="site-secondary" id="photo-cancel">Cancel</button></div>
 <form id="photo-form">
 ${existing?'':`<label>Choose images<input type="file" name="images" id="photo-files" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple required></label><p class="muted" id="photo-file-summary">JPG, PNG or WebP · up to 20 images per upload · 10 MB each. iPhone HEIC photos must be converted first.</p>`}
 <div class="site-fields">${field('title',existing?'Photo title':'Title (optional; filenames used if blank)',p?.title||'')}
 <label>Category<select name="category" id="photo-category-edit">${options(photoCategories,category)}</select></label>
 <label>Area<select name="area">${options([...new Set([...photoAreas,area])],area)}</select></label>
 ${field('location','Room / location',p?.location||'')}${field('date','Photo date',p?.date||e?.date||today(),'date',true)}${field('author','Uploaded / recorded by',p?.author||e?.author||'')}
 <label>Link to site entry<select name="entryId">${photoLinkOptions(data.entries,e?.id,photoEntryLabel)}</select></label>
 <label>Link to selection<select name="selectionId">${photoLinkOptions(data.selections,selectionId,x=>[x.schedule,x.room,x.name].filter(Boolean).join(' / '))}</select></label></div>
 <label>Caption / notes<textarea name="caption" rows="3" placeholder="Describe what this photo shows">${esc(p?.caption||'')}</textarea></label>
 <label class="photo-check"><input type="checkbox" name="includeInReport" id="photo-include-report" ${(existing?p.includeInReport!==false:category==='Site progress')?'checked':''}> Include in contractor report photographs</label>
 <p class="muted">Linked photos use the site entry date for reporting. Unlinked photos use their photo date. Only photos marked for reporting are included in newly generated reports.</p>
 <div class="site-buttons"><button type="submit" ${photoBusy?'disabled':''}>${existing?'Save changes':'Upload photos'}</button></div></form>
 </div>`;
}
function photoDetail(p){
 const entries=photoEntries(p.id),selection=photoSelection(p);
 return `<div class="panel photo-detail" id="photo-detail-panel"><div class="section-head"><div><h3>${esc(photoDisplay(p))}</h3><p class="muted">${esc(p.name)} · ${esc(photoDate(p))}</p></div><div class="site-buttons"><button class="site-secondary" id="photo-edit">Edit details</button><button class="site-secondary" id="photo-close">Close</button></div></div>
 <div class="photo-detail-layout"><div class="photo-full" data-gallery-image="${esc(p.id)}" data-full="true"><div class="photo-placeholder">Loading image…</div></div><div class="photo-information">
 <dl><dt>Category</dt><dd>${esc(p.category)}</dd><dt>Area / location</dt><dd>${esc([p.area,p.location].filter(Boolean).join(' · '))}</dd><dt>Photo date</dt><dd>${esc(photoDate(p))}</dd><dt>Recorded by</dt><dd>${esc(p.author||'Not recorded')}</dd><dt>Contractor report</dt><dd>${p.includeInReport!==false?'Include in new reports':'Excluded from new reports'}</dd></dl>
 <h4>Caption / notes</h4><p class="photo-note">${esc(p.caption||'No caption recorded.')}</p>
 <h4>Linked records</h4>${entries.map(e=>`<button class="photo-ref" data-photo-open-entry="${esc(e.id)}">${icon(3)}<span>${esc(photoEntryLabel(e))}</span><span>›</span></button>`).join('')}${selection?`<button class="photo-ref" data-photo-open-selection="${esc(selection.id)}">${icon(2)}<span>${esc(selection.name)}</span><span>›</span></button>`:''}${!entries.length&&!selection?'<p class="muted">No linked project records.</p>':''}
 <button class="photo-delete" id="photo-delete" ${photoBusy?'disabled':''}>Delete photo</button><p class="muted">Copies already included in saved reports are retained.</p></div></div></div>`;
}
function photoCard(p){
 const entries=photoEntries(p.id),selection=photoSelection(p);
 return `<article class="photo-card"><button class="photo-thumb" data-photo-view="${esc(p.id)}" aria-label="View ${esc(photoDisplay(p))}"><span data-gallery-image="${esc(p.id)}"><span class="photo-placeholder">${icon(photoPage)}<span>Loading…</span></span></span></button><div class="photo-card-body"><span class="photo-category">${esc(p.category)}</span><strong title="${esc(photoDisplay(p))}">${esc(photoDisplay(p))}</strong><small>${esc([photoDate(p),p.area,p.location].filter(Boolean).join(' · '))}</small>${entries.length||selection?`<small class="photo-link-label">${entries.length?'Linked site entry':''}${entries.length&&selection?' · ':''}${selection?'Linked selection':''}</small>`:'<small class="photo-link-label">Project photo</small>'}<button class="site-secondary photo-card-action" data-photo-view="${esc(p.id)}">View details</button></div></article>`;
}
function photoRevoke(){photoGeneration++;for(const url of photoUrls)URL.revokeObjectURL(url);photoUrls=[]}
async function photoHydrate(){
 const gen=photoGeneration;
 for(const node of document.querySelectorAll('[data-gallery-image]')){
  if(gen!==photoGeneration)return;
  try{
   const p=photoById(node.dataset.galleryImage);const blob=p&&await siteFile('get',p.id);
   if(gen!==photoGeneration||!node.isConnected)return;
   if(!blob){node.innerHTML='<span class="photo-placeholder">Image file unavailable in this browser.</span>';continue}
   const url=URL.createObjectURL(blob);photoUrls.push(url);
   const im=document.createElement('img');im.src=url;im.alt=photoDisplay(p);im.loading=node.dataset.full?'eager':'lazy';
   im.onerror=()=>{if(node.isConnected)node.innerHTML='<span class="photo-placeholder">Image could not be displayed.</span>'};
   node.replaceChildren(im);
   if(node.dataset.full){
    const a=document.createElement('a');a.href=url;a.download=p.name||'photo';a.className='photo-download';a.textContent='Download original';node.append(a);
   }
  }catch(e){if(gen===photoGeneration&&node.isConnected)node.innerHTML='<span class="photo-placeholder">Local image storage unavailable.</span>'}
 }
}
function photoDrawGallery(){
 const target=document.querySelector('#photo-results');if(!target)return;
 photoRevoke();const rows=photoRows();
 document.querySelector('#photo-result-count').textContent=rows.length+' matching '+(rows.length===1?'photo':'photos');
 target.innerHTML=rows.length?`<div class="photo-grid">${rows.slice(0,photoLimit).map(photoCard).join('')}</div>${rows.length>photoLimit?`<div class="photo-more"><button class="site-secondary" id="photo-more">Load more photos (${rows.length-photoLimit} remaining)</button></div>`:''}`:`<div class="photo-empty">${icon(photoPage)}<h3>${photoRecords().length?'No matching photos':'No project photos yet'}</h3><p class="muted">${photoRecords().length?'Try changing your filters or upload a photo in this category.':'Upload a photo or attach one to a site entry to start the gallery.'}</p><button id="photo-empty-add">Upload photos</button></div>`;
 photoHydrate();
}
function photoUI(){
 const rows=photoRecords(),linked=rows.filter(p=>photoEntries(p.id).length||photoSelection(p)).length;
 const f=photoFilters,ctx=photoContextName(),p=photoById(photoActive);
 return `<h2>Photos</h2><p class="muted">Central project gallery · uploads stay in this browser.</p>
 <div class="grid docmetrics">${[['Project photos',rows.length],['Linked to records',linked],['For contractor reports',rows.filter(p=>p.includeInReport!==false).length]].map(([label,n])=>`<div class="panel"><small>${label}</small><strong class="metric">${n}</strong></div>`).join('')}</div>
 <div class="panel photo-toolbar"><div class="section-head"><h3>Project gallery</h3><button id="photo-new" ${photoBusy?'disabled':''}>+ Upload photos</button></div>
 ${photoMessage?`<p class="photo-message" role="status">${esc(photoMessage)}</p>`:''}
 ${ctx?`<div class="photo-context"><span>Showing photos linked to <strong>${esc(ctx)}</strong></span><button class="link-button" id="photo-context-clear">Show all</button></div>`:''}
 <div class="photo-albums">${['All',...photoCategories].map(c=>`<button class="photo-album ${f.category===c?'selected':''}" aria-pressed="${f.category===c}" data-photo-category="${esc(c)}"><span>${c==='All'?'All photos':esc(c)}</span><small>${c==='All'?rows.length:rows.filter(p=>p.category===c).length}</small></button>`).join('')}</div>
 <div class="photo-filters"><label>Search<input id="photo-q" value="${esc(f.q)}" placeholder="Title, caption or location"></label><label>Area<select id="photo-area">${options(['All',...new Set([...photoAreas,...rows.map(p=>p.area).filter(Boolean)])],f.area)}</select></label><label>Linked to<select id="photo-linked">${options(['All','Site entry','Selection','Unlinked'],f.linked)}</select></label><label>From<input type="date" id="photo-from" value="${esc(f.from)}"></label><label>To<input type="date" id="photo-to" value="${esc(f.to)}"></label><button class="site-secondary" id="photo-clear">Clear filters</button></div>
 <p class="muted" id="photo-result-count"></p></div>
 ${photoMode==='add'?photoEditor():photoMode==='edit'&&p?photoEditor(p):photoMode==='view'&&p?photoDetail(p):''}
 <section id="photo-results"></section>`;
}
function photoFocus(){(document.querySelector('#photo-editor')||document.querySelector('#photo-detail-panel'))?.scrollIntoView({behavior:'smooth',block:'start'})}
function photoNavigate(entry='',selection=''){
 photoClearFilters();photoFilters.entry=entry;photoFilters.selection=selection;photoMode='';photoActive=null;photoMessage='';page=photoPage;render();window.scrollTo(0,0);
}
// Apply metadata and entry association in a single localStorage write.
function photoAttach(entries,p,entryId){
 return entries.map(e=>{
  const current=e.attachments||[],has=current.some(a=>a.id===p.id);
  if(e.id!==entryId&&!has)return e;
  const next=current.filter(a=>a.id!==p.id);
  if(e.id===entryId)next.push({id:p.id,name:p.name,type:p.type});
  return {...e,attachments:next};
 });
}
function photoCommit(records,entries){
 const before=data.projectPhotos,oldEntries=data.entries;
 data.projectPhotos=records;data.entries=entries;
 try{save()}catch(e){data.projectPhotos=before;data.entries=oldEntries;throw Error('Unable to save photo details. Browser storage may be full.')}
}
async function photoValidate(file){
 if(!file||!file.size||file.size>10*1024*1024)throw Error('Each image must be non-empty and no larger than 10 MB.');
 const b=new Uint8Array(await file.slice(0,12).arrayBuffer());
 const type=b[0]===255&&b[1]===216&&b[2]===255?'image/jpeg':b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10?'image/png':String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'?'image/webp':'';
 if(!type)throw Error('Choose valid JPG, PNG or WebP photographs. HEIC and other formats are not supported.');
 return type===file.type?file:new File([file],file.name,{type,lastModified:file.lastModified});
}
async function photoSaveForm(form){
 if(photoBusy)return;
 const old=photoMode==='edit'?photoById(photoActive):null, f=new FormData(form);
 const v=Object.fromEntries(['title','caption','date','area','category','location','author','entryId','selectionId'].map(k=>[k,String(f.get(k)||'').trim()]));
 if(!photoCategories.includes(v.category)||!v.area||!/^\d{4}-\d{2}-\d{2}$/.test(v.date))return alert('Complete the category, area and photo date.');
 if(v.entryId&&!data.entries.some(e=>e.id===v.entryId))return alert('The linked site entry is no longer available.');
 if(v.selectionId&&!data.selections.some(x=>x.id===v.selectionId))return alert('The linked selection is no longer available.');
 const entryId=v.entryId;delete v.entryId;v.includeInReport=f.has('includeInReport');
 const files=f.getAll('images').filter(x=>x.size);
 if(!old&&(!files.length||files.length>20))return alert('Choose between 1 and 20 photos at a time.');
 photoBusy=true;const btn=form.querySelector('button[type=submit]');if(btn)btn.disabled=true;
 const written=[];let saved=false;
 try{
  if(old){
   const p={...old,...v,title:v.title||old.name,updatedAt:new Date().toISOString()};
   photoCommit(photoRecords().map(x=>x.id===p.id?p:x),photoAttach(data.entries,p,entryId));
   photoActive=p.id;photoMode='view';photoMessage='Photo details saved.';saved=true;
  }else{
   const valid=await Promise.all(files.map(photoValidate));
   const added=[];
   for(const file of valid){
    const id=crypto.randomUUID();await siteFile('put',id,file);written.push(id);
    added.push({...v,id,name:file.name,type:file.type,title:v.title?(files.length>1?v.title+' — '+file.name:v.title):file.name,size:file.size,source:'Gallery',addedAt:new Date().toISOString()});
   }
   let entries=data.entries;for(const p of added)entries=photoAttach(entries,p,entryId);
   photoCommit([...photoRecords(),...added],entries);saved=true;
   const contextEntry=photoFilters.entry,contextSelection=photoFilters.selection;photoClearFilters();photoFilters.category=v.category;if(contextEntry===entryId)photoFilters.entry=contextEntry;if(contextSelection===v.selectionId)photoFilters.selection=contextSelection;photoMode='';photoActive=null;photoMessage=added.length+' '+(added.length===1?'photo':'photos')+' uploaded successfully.';
  }
 }catch(e){
  if(!saved)for(const id of written)await siteFile('delete',id).catch(()=>{});
  alert(e.message||'Unable to save photos.');
 }finally{photoBusy=false;if(btn)btn.disabled=false}
 if(saved&&page===photoPage)render();
}
async function photoDelete(){
 const p=photoById(photoActive);if(!p||photoBusy)return;
 if(!confirm('Delete this photo from the project gallery and all linked site entries? Existing contractor report copies will remain.'))return;
 photoBusy=true;const before=photoRecords(),oldEntries=data.entries;let committed=false;
 try{
  photoCommit(before.filter(x=>x.id!==p.id),photoAttach(oldEntries,p,''));committed=true;
  await siteFile('delete',p.id);
  photoMode='';photoActive=null;photoMessage='Photo deleted.';
 }catch(e){if(committed){try{photoCommit(before,oldEntries)}catch(rollback){alert('Unable to restore photo metadata. Check your backup.')}}alert('Unable to delete photo: '+(e.message||'storage error'))}
 finally{photoBusy=false;render()}
}
// Existing site-linked images use the entry date. Standalone uploads use photo date.
// Snapshot each source once and retain separate binary copies in reports.
function photoReportCandidates(rows,start,end){
 photoSync();const result=[],seen=new Set();
 for(const e of rows)for(const a of e.attachments||[]){
  if(!photoIsImage(a)||seen.has(a.id))continue;seen.add(a.id);
  const p=photoById(a.id);if(p?.includeInReport===false)continue;
  result.push({id:a.id,name:a.name,caption:[e.date,e.title||e.area,p?.caption||p?.title||a.name].filter(Boolean).join(' — ')});
 }
 for(const p of photoRecords()){
  if(seen.has(p.id)||p.includeInReport===false||!p.date||p.date<start||p.date>end||photoEntries(p.id).length)continue;
  seen.add(p.id);result.push({id:p.id,name:p.name,caption:[p.date,p.area,p.location,p.caption||photoDisplay(p)].filter(Boolean).join(' — ')});
 }
 return result;
}
function photoSelectionButton(x){return `<div class="site-buttons"><button class="site-secondary" data-photo-selection="${esc(x.id)}">${icon(photoPage)} Photos (${photoRecords().filter(p=>p.selectionId===x.id).length})</button></div>`}
function photoEntryButton(x){return `<button class="site-secondary" data-photo-entry="${esc(x.id)}">View linked photos (${(x.attachments||[]).filter(photoIsImage).length})</button>`}
const photoPrev=render;
pages.push('Photos');paths[photoPage]='<path d="M3 6h4l2-3h6l2 3h4v15H3z"/><circle cx="12" cy="13" r="4"/>';
groups.find(([name])=>name==='Construction')[1].splice(1,0,photoPage);
render=function(){
 photoRevoke();photoSync();photoPrev();
 if(page===photoPage){app.innerHTML=photoUI();photoDrawGallery()}
 if(page===0){app.querySelector('.module-grid')?.insertAdjacentHTML('beforeend',`<button data-page="${photoPage}" class="module-card">${icon(photoPage)}<strong>Photos</strong><small>${photoRecords().length} project photos</small></button>`)}
};
document.addEventListener('input',e=>{if(e.target.id==='photo-q'){photoFilters.q=e.target.value;photoLimit=24;photoDrawGallery()}});
document.addEventListener('change',e=>{
 const k=e.target.id?.slice(6);
 if(['area','linked','from','to'].includes(k)&&e.target.id.startsWith('photo-')){photoFilters[k]=e.target.value;photoLimit=24;photoDrawGallery()}
 if(e.target.id==='photo-files'){const n=e.target.files.length;document.querySelector('#photo-file-summary').textContent=n?n+' image'+(n===1?'':'s')+' selected · maximum 20 images, 10 MB each':'JPG, PNG or WebP · up to 20 images · 10 MB each.'}
 if(e.target.id==='photo-category-edit'&&photoMode==='add'){const c=document.querySelector('#photo-include-report');if(c)c.checked=e.target.value==='Site progress'}
});
document.addEventListener('submit',async e=>{if(e.target.id==='photo-form'){e.preventDefault();await photoSaveForm(e.target)}});
// Do not allow page navigation or other mutations during a gallery write.
document.addEventListener('click',e=>{const b=e.target.closest('button');if(photoBusy&&b){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||photoBusy)return;
 if(b.dataset.photoEntry){photoNavigate(b.dataset.photoEntry,'');return}
 if(b.dataset.photoSelection){photoNavigate('',b.dataset.photoSelection);return}
 if(b.id==='photo-site-gallery'){photoNavigate();return}
 if(b.dataset.photoOpenEntry){const entry=data.entries.find(x=>x.id===b.dataset.photoOpenEntry);if(!entry)return;page=3;siteTab='timeline';siteOpen=false;siteFilters.q='';siteFilters.area=siteFilters.status='All';render();[...document.querySelectorAll('[data-site-record]')].find(n=>n.dataset.siteRecord===entry.id)?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(b.dataset.photoOpenSelection){const x=data.selections.find(y=>y.id===b.dataset.photoOpenSelection);if(!x)return;page=2;selResetFilters();sf.schedule=x.schedule;sf.room=x.room;sid=x.id;selEditing=false;render();selFocus();return}
 if(page!==photoPage)return;
 if(b.dataset.photoCategory){photoFilters.category=b.dataset.photoCategory;photoLimit=24;photoMessage='';render();return}
 if(b.id==='photo-clear'||b.id==='photo-context-clear'){photoClearFilters();photoMessage='';render();return}
 if(b.id==='photo-more'){photoLimit+=24;photoDrawGallery();return}
 if(b.id==='photo-new'||b.id==='photo-empty-add'){photoActive=null;photoMode='add';photoMessage='';render();photoFocus();return}
 if(b.dataset.photoView){photoActive=b.dataset.photoView;photoMode='view';photoMessage='';render();photoFocus();return}
 if(b.id==='photo-close'||b.id==='photo-cancel'){photoMode=photoMode==='edit'?'view':'';if(!photoMode)photoActive=null;render();return}
 if(b.id==='photo-edit'){photoMode='edit';render();photoFocus();return}
 if(b.id==='photo-delete')await photoDelete();
});
render();
