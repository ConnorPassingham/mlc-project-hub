// Version 13 — separate CAN and RFI registers, with existing discussions retained.
// All records, issue events and responses are local prototype data; no messages are sent.
const cmStages=['Draft','Awaiting response','Under review','Resolved','Closed'];
const canStages=['Draft','Issued','Acknowledged','Closed'];
const cmTypes=['RFI','CAN','Discussion','Announcement','Decision'];
const cmLegacyTypes=['Discussion','Announcement','Decision'];
const cmCanKinds=['Notice','Direction / instruction','Clarification','Change / variation','General'];
const cmPriorities=['Normal','High','Urgent'];
const cmRows=()=>data.communication||(data.communication=[]);
let cmTab='RFI',cmFilter='All',cmSearch='',cmPriority='All',cmArea='All',cmActive=null,cmEditing=false,cmCreating=false;
const cmGroup=x=>x.type==='CAN'?'CAN':x.type==='RFI'?'RFI':'Discussions';
const cmGroupLabel=t=>({RFI:'RFIs',CAN:'CANs',Discussions:'Discussions'}[t]||t);
const cmStageList=x=>x.type==='CAN'?canStages:['Announcement','Decision'].includes(x.type)&&['Draft','Resolved','Closed'].includes(x.status||'Draft')?['Draft','Resolved','Closed']:cmStages;
const cmTone=s=>({Draft:'grey','Awaiting response':'amber',Issued:'amber','Under review':'blue',Acknowledged:'blue',Resolved:'green',Closed:'teal'}[s]||'grey');
const cmOpen=x=>x.type==='CAN'?['Issued','Acknowledged'].includes(x.status):['Awaiting response','Under review'].includes(x.status);
const cmOverdue=x=>!!x.due&&x.due<today()&&(x.type==='CAN'?x.status==='Issued'||(x.status==='Acknowledged'&&x.actionRequired):x.status==='Awaiting response');
const cmTag=s=>`<span class="tag cm-status" data-tone="${cmTone(s)}">${esc(s)}</span>`;
const cmOpts=(a,v)=>a.map(s=>`<option ${s===v?'selected':''}>${esc(s)}</option>`).join('');
const cmText=(x)=>String(x??'').trim();
function cmSave(next,sequences){
 const before=data.communication,oldSequences=data.cmTypeSequences,oldGlobal=data.cmSequence;
 data.communication=next;
 if(sequences){data.cmTypeSequences=sequences;data.cmSequence=Math.max(Number(oldGlobal)||0,...Object.values(sequences).map(Number))}
 try{save();return true}catch{data.communication=before;data.cmTypeSequences=oldSequences;data.cmSequence=oldGlobal;alert('Unable to save. Browser storage may be full.');return false}
}
function cmUpdate(x){return cmSave(cmRows().map(r=>r.id===x.id?x:r))}
function cmEvent(x,text,kind='Activity',actor=''){(x.history||=[]).push({date:today(),time:new Date().toISOString(),text,kind,actor})}
function cmSequences(){return Object.fromEntries(cmTypes.map(type=>[type,Number(data.cmTypeSequences?.[type]??(type==='CAN'?0:data.cmSequence||0))||0]))}
function cmReserve(type,sequences){
 const prefix=type.toUpperCase();
 const existing=cmRows().filter(x=>x.type===type).reduce((max,x)=>Math.max(max,Number(String(x.ref||'').match(new RegExp('^'+prefix+'-(\\d+)$'))?.[1])||0),0);
 const oldGlobal=type==='CAN'?0:Number(data.cmSequence)||0;
 const n=Math.max(Number(sequences[type])||0,existing,sequences[type]===undefined?oldGlobal:0)+1;
 sequences[type]=n;return prefix+'-'+String(n).padStart(3,'0');
}
function cmLinks(){
 const sets=[['Document',data.documents],['Selection',data.selections],['Programme',data.programme||[]],['Site entry',data.entries],['Photo',data.projectPhotos||[]],['Communication',cmRows()]];
 return sets.flatMap(([type,rows])=>(rows||[]).map((x,i)=>({key:type+':'+(x.id||i),label:type+' · '+(x.ref?x.ref+' · ':'')+(type==='Selection'?[x.schedule,x.room,x.name].filter(Boolean).join(' / '):type==='Photo'?x.title||x.name:x.name||x.title||x.date||'Record'),type,id:x.id||String(i)})));
}
// Report integration: activity in period plus currently open, previously issued records.
// Current status is labelled as a snapshot, not reconstructed historical status.
function cmReport(start,end,group='RFI'){
 const rows=cmRows().filter(x=>cmGroup(x)===group&&x.status!=='Draft'&&(!x.created||x.created<=end)&&(!x.issuedDate||x.issuedDate<=end));
 return rows.flatMap(x=>{
  const events=(x.history||[]).filter(h=>h.date>=start&&h.date<=end);
  if(!events.length&&!cmOpen(x))return [];
  const heading=[x.ref,x.title,'Current status (at generation): '+x.status,x.owner?'Assigned to '+x.owner:'',x.due?'Due '+x.due:'',x.impact,x.sample?'Illustrative sample':''].filter(Boolean).join(' | ');
  return [heading,...events.map(h=>h.date+': '+h.text),...(x.type==='CAN'||x.type==='Decision'?[x.body]:[])].filter(Boolean);
 }).join('\n');
}
function cmResetFilters(){cmFilter='All';cmSearch='';cmPriority='All';cmArea='All'}
function cmGo(tab,id=null){page=7;cmTab=tab;cmResetFilters();cmActive=id;cmEditing=false;cmCreating=false;render();if(id)cmFocus();else window.scrollTo(0,0)}
function cmFocus(){document.querySelector('#cm-editor')?.scrollIntoView({behavior:'smooth',block:'start'})}
function cmCurrent(){return cmRows().find(x=>x.id===cmActive)}
function cmFiltered(){
 const q=cmSearch.toLowerCase();
 return cmRows().filter(x=>cmGroup(x)===cmTab&&(cmFilter==='All'||x.status===cmFilter)&&(cmPriority==='All'||x.priority===cmPriority)&&(cmArea==='All'||x.area===cmArea)&&[x.ref,x.title,x.owner,x.author,x.trade,x.recipients,x.area,x.body,x.externalRef].join(' ').toLowerCase().includes(q)).sort((a,b)=>(b.created||'').localeCompare(a.created||'')||String(b.ref||'').localeCompare(String(a.ref||''),undefined,{numeric:true}));
}
function cmMetrics(all){
 const quantity=s=>all.filter(x=>x.status===s).length;
 const entries=cmTab==='CAN'?[['Total CANs',all.length],['Awaiting acknowledgement',quantity('Issued')],['Acknowledged',quantity('Acknowledged')],['Overdue actions',all.filter(cmOverdue).length]]:cmTab==='RFI'?[['Total RFIs',all.length],['Awaiting response',quantity('Awaiting response')],['Under review',quantity('Under review')],['Overdue responses',all.filter(cmOverdue).length]]:[['Discussion records',all.length],['Drafts',quantity('Draft')],['Open',all.filter(cmOpen).length],['Closed',quantity('Closed')]];
 return `<div class="grid docmetrics cm-metrics">${entries.map(([label,n],i)=>`<div class="panel"><small>${label}</small><strong class="metric ${i===3&&n&&cmTab!=='Discussions'?'cm-metric-overdue':''}">${n}</strong></div>`).join('')}</div>`;
}
function cmUI(){
 const all=cmRows().filter(x=>cmGroup(x)===cmTab),rows=cmFiltered(),x=cmCurrent(),group=cmGroupLabel(cmTab),statuses=cmTab==='CAN'?canStages:cmStages;
 return `<div class="cm-register-tabs" role="navigation" aria-label="Communication registers">${['CAN','RFI','Discussions'].map(t=>`<button class="cm-register-tab ${cmTab===t?'selected':''}" aria-pressed="${cmTab===t}" data-cm-tab="${t}"><span>${cmGroupLabel(t)}</span><small>${cmRows().filter(r=>cmGroup(r)===t).length} records</small></button>`).join('')}</div>
 ${cmMetrics(all)}
 <div class="panel cm-list"><div class="section-head"><div><h3>${group} register</h3><p class="muted">${cmTab==='CAN'?'Record project notices and track acknowledgement and close-out.':cmTab==='RFI'?'Track queries, consultant responses and confirmed resolutions.':'Existing discussions, announcements and decisions. Full discussion boards are planned for a later version.'}</p></div><div class="cm-header-actions">${cmTab!=='Discussions'?'<button id="cm-sample" class="site-secondary">Load sample '+group+'</button>':''}<button id="cm-new">+ New ${cmTab==='Discussions'?'discussion':cmTab}</button></div></div>
 <form id="cm-search" class="cm-search-grid"><label>Search<input name="q" value="${esc(cmSearch)}" placeholder="Reference, subject or person"></label><label>Status<select name="status">${cmOpts(['All',...new Set([...statuses,...all.map(x=>x.status).filter(Boolean)])],cmFilter)}</select></label><label>Priority<select name="priority">${cmOpts(['All',...cmPriorities],cmPriority)}</select></label><label>Area<select name="area">${cmOpts(['All',...new Set(['House','Garage','Project',...all.map(x=>x.area).filter(Boolean)])],cmArea)}</select></label><button>Filter</button><button type="button" id="cm-clear" class="site-secondary">Clear</button></form>
 <p class="muted">${rows.length} matching ${rows.length===1?'record':'records'}</p>
 <div class="cm-table cm-v13-table"><div class="cm-row cm-head"><span>Reference / subject</span><span>Assigned to</span><span>Due date</span><span>Status</span><span></span></div>
 ${rows.map(r=>`<div class="cm-row"><div><small>${esc(r.ref)} · ${esc(r.area||'Project')}${r.sample?' · SAMPLE':''}</small><strong>${esc(r.title)}</strong><small>${esc(r.priority||'Normal')} priority${r.externalRef?' · '+esc(r.externalRef):''}${r.type==='CAN'&&r.canKind?' · '+esc(r.canKind):''}</small></div><span>${esc(r.owner||'Unassigned')}</span><span>${esc(r.due||'—')}${cmOverdue(r)?'<small class="pg-overdue">Overdue</small>':''}</span>${cmTag(r.status)}<button data-cm-open="${esc(r.id)}">Open</button></div>`).join('')||'<div class="cm-empty"><p>No matching records.</p><button class="site-secondary" id="cm-empty-new">Create '+(cmTab==='Discussions'?'a discussion':'a '+cmTab)+'</button></div>'}</div></div>
 ${cmCreating?cmForm({type:cmTab==='Discussions'?'Discussion':cmTab}):x&&cmGroup(x)===cmTab?(cmEditing?cmForm(x):cmDetail(x)):''}`;
}
function cmLinkPicker(x){
 const links=cmLinks().filter(l=>l.key!=='Communication:'+x.id),known=new Set(links.map(l=>l.key)),missing=(x.links||[]).filter(l=>!known.has(l.key));
 return `<details class="cm-link-picker" ${(x.links||[]).length?'open':''}><summary>Related project records (${(x.links||[]).length} selected)</summary><p class="muted">Select existing documents, selections, programme items, entries, photos or communications. No duplicate file upload is needed.</p><label>Find a record<input type="search" id="cm-link-search" placeholder="Search related records"></label><div class="cm-link-options">${links.map(l=>`<label class="cm-link-choice" data-cm-link-label="${esc(l.label.toLowerCase())}"><input type="checkbox" name="links" value="${esc(l.key)}" ${(x.links||[]).some(y=>y.key===l.key)?'checked':''}><span>${esc(l.label)}</span></label>`).join('')}${missing.map(l=>`<label class="cm-link-choice" data-cm-link-label="${esc(l.label.toLowerCase())}"><input type="checkbox" name="links" value="${esc(l.key)}" checked><span>${esc(l.label)} · record unavailable</span></label>`).join('')}</div></details>`;
}
function cmForm(x){
 const type=x.type,can=type==='CAN',legacy=cmLegacyTypes.includes(type);
 const field=(k,label,val='',required=false,typ='text')=>`<label>${label}<input type="${typ}" name="${k}" value="${esc(val)}" ${required?'required':''}></label>`;
 return `<div class="panel cm-editor" id="cm-editor"><div class="section-head"><h3>${x.id?'Edit draft · '+esc(x.ref):'New '+esc(type)}</h3><button id="cm-cancel" class="site-secondary">Cancel</button></div>
 <form id="cm-form">
 ${legacy&&!x.id?`<label>Record type<select name="recordType">${cmOpts(cmLegacyTypes,type)}</select></label>`:''}
 ${field('title','Subject',x.title||'',true)}
 <div class="site-fields">${can?`<label>CAN type<select name="canKind">${cmOpts(cmCanKinds,x.canKind||'Notice')}</select></label>`:''}<label>Area<select name="area">${cmOpts([...new Set(['House','Garage','Project',x.area].filter(Boolean))],x.area||'House')}</select></label>
 ${field('author',can?'Prepared by':'Raised by',x.author||'MLC Construction',true)}${field('owner',legacy?'Assigned to / audience':can?'Issued to / responsible party':'Assigned to / responding party',x.owner||'')}
 ${field('recipients','Other recipients / CC',x.recipients||'')}${field('trade','Responsible trade',x.trade||'')}
 <label>Priority<select name="priority">${cmOpts(cmPriorities,x.priority||'Normal')}</select></label>${field('due',can?'Acknowledgement / action due':'Response deadline',x.due||'',false,'date')}
 ${field('externalRef','External reference / drawing revision',x.externalRef||'')}
 <label>Programme impact<select name="impact">${cmOpts(['None recorded','Potential delay','Confirmed delay'],x.impact||'None recorded')}</select></label></div>
 <label>${can?'Notice / instruction details':type==='RFI'?'Question / information required':'Details'}<textarea name="body" required>${esc(x.body||'')}</textarea></label>
 ${can?`<label class="cm-checkbox"><input type="checkbox" name="actionRequired" ${x.actionRequired?'checked':''}> Follow-up action required</label>`:''}
 ${cmLinkPicker(x)}<div class="site-buttons"><button>Save draft</button></div></form></div>`;
}
function cmWorkflow(x){
 const stages=cmStageList(x),i=stages.indexOf(x.status);
 return `<div class="cm-workflow" style="--cm-steps:${stages.length}">${stages.map((s,j)=>`<div class="cm-step ${j<i?'done':j===i?'current':''}" ${j===i?'aria-current="step"':''}><b data-tone="${cmTone(s)}">${j<i?'✓':j+1}</b><span>${esc(s)}</span></div>`).join('')}</div>`;
}
function cmActionForm(kind,label,actorLabel,noteLabel,placeholder=''){
 return `<form id="cm-action-${kind}" class="cm-action-form"><div class="site-fields"><label>${actorLabel}<input name="actor" required placeholder="Name / role"></label><label>${noteLabel}<textarea name="note" required rows="2" placeholder="${esc(placeholder)}"></textarea></label></div><button type="submit">${label}</button></form>`;
}
function cmActionsUI(x){
 if(x.status==='Draft')return `<div class="site-buttons"><button id="cm-edit" class="site-secondary">Edit draft</button><button id="cm-next">Issue locally</button><button id="cm-delete" class="cm-danger">Delete draft</button></div><p class="muted">Issue locally records the event only. It does not send email or constitute a formal contractual instruction.</p>`;
 if(x.status==='Closed')return '<p class="cm-closed-note">✓ Closed record. Activity and decisions remain available for reference.</p>';
 if(x.type==='CAN'){
  if(x.status==='Issued')return cmActionForm('ack','Record acknowledgement','Acknowledged by','Acknowledgement / response','Confirm receipt or record comments');
  if(x.status==='Acknowledged')return cmActionForm('close','Close CAN','Closed by',x.actionRequired?'Action completion / close-out evidence':'Close-out note','Record the outcome before closing');
 }
 if(x.status==='Awaiting response')return cmActionForm('response','Record response','Responded by','Response / clarification','Record the actual response received');
 if(x.status==='Under review')return cmActionForm('resolve','Confirm resolution','Reviewed by','Accepted response / decision','Summarise the confirmed resolution')+`<details class="cm-clarification"><summary>Request further clarification</summary>${cmActionForm('clarify','Request clarification','Requested by','Further information required')}</details>`;
 if(x.status==='Resolved')return cmActionForm('close','Close record','Closed by','Close-out note','Confirm the final outcome')+`<details class="cm-clarification"><summary>Return for clarification</summary>${cmActionForm('clarify','Request clarification','Requested by','Reason / further information required')}</details>`;
 return '<p class="muted">No available transition for this historic status.</p>';
}
function cmDetail(x){
 const known=cmLinks(),can=x.type==='CAN';
 return `<div class="panel cm-editor" id="cm-editor"><div class="section-head"><div><small class="muted">${esc(x.ref)} · ${esc(x.type)}${x.sample?' · SAMPLE':''}</small><h3>${esc(x.title)}</h3></div><div class="cm-header-actions">${cmTag(x.status)}<button id="cm-close-detail" class="site-secondary">Close details</button></div></div>
 ${cmWorkflow(x)}
 <div class="cm-detail-grid">${[['Prepared / raised by',x.author],['Assigned to',x.owner],['Other recipients',x.recipients],['Area',x.area],['Trade',x.trade],['Priority',x.priority],['Created',x.created],['Issued locally',x.issuedDate||'Not recorded'],['Due date',x.due],['External reference',x.externalRef],['Programme impact',x.impact],...(can?[['CAN type',x.canKind],['Follow-up action',x.actionRequired?'Required':'Not marked as required']]:[])].map(([k,v])=>`<div><small>${k}</small><strong>${esc(v||'Not recorded')}</strong></div>`).join('')}</div>
 <div class="cm-description"><h4>${can?'Notice details':x.type==='RFI'?'Question / information required':'Details'}</h4><p class="cm-body">${esc(x.body)}</p></div>
 ${x.lastResponse?`<div class="cm-response"><h4>${can?'Latest acknowledgement':'Most recent response'}</h4><p class="muted">${esc(x.lastResponse.actor)} · ${esc(x.lastResponse.date)}</p><p class="cm-body">${esc(x.lastResponse.note)}</p></div>`:''}
 ${x.resolution?`<div class="cm-response"><h4>Confirmed resolution</h4><p class="muted">${esc(x.resolution.actor)} · ${esc(x.resolution.date)}</p><p class="cm-body">${esc(x.resolution.note)}</p></div>`:''}
 ${x.closeOut?`<div class="cm-response"><h4>Close-out</h4><p class="muted">${esc(x.closeOut.actor)} · ${esc(x.closeOut.date)}</p><p class="cm-body">${esc(x.closeOut.note)}</p></div>`:''}
 <h4>Related project records</h4>${(x.links||[]).map(l=>`<div class="line"><span>${esc(l.label)}</span>${known.some(k=>k.key===l.key)?`<button class="site-secondary" data-cm-link-open="${esc(l.key)}">Open record</button>`:'<span class="muted">Record unavailable</span>'}</div>`).join('')||'<p class="muted">No linked records.</p>'}
 <div class="cm-action-panel"><h4>${x.status==='Draft'?'Draft actions':x.status==='Closed'?'Record status':'Next action'}</h4>${cmActionsUI(x)}</div>
 ${x.status!=='Closed'?`<details class="cm-clarification"><summary>Add a comment (does not change status)</summary><form id="cm-message"><div class="site-fields"><label>Author<input name="author" required value="MLC Construction"></label><label>Comment<textarea name="message" required></textarea></label></div><button>Add comment</button></form></details>`:''}
 <h4>Activity history</h4><div class="cm-history">${[...(x.history||[])].reverse().map(h=>`<div class="cm-history-row"><span class="cm-history-dot"></span><div><small>${esc(h.date||'Date not recorded')}${h.kind?' · '+esc(h.kind):''}</small><p class="cm-body">${esc(h.text)}</p></div></div>`).join('')||'<p class="muted">No activity recorded.</p>'}</div></div>`;
}
function cmIssue(x){
 if(!x||x.status!=='Draft')return;
 if(['RFI','CAN'].includes(x.type)&&!cmText(x.owner))return alert('Assign a responsible party before issuing.');
 if(!confirm('Record this as issued locally? No email or formal notice will be sent.'))return;
 const y=structuredClone(x);y.issuedDate=today();
 y.status=y.type==='CAN'?'Issued':['Announcement','Decision'].includes(y.type)?'Resolved':'Awaiting response';
 cmEvent(y,'Issued locally — '+y.status,'Issue',y.author||'');if(cmUpdate(y)){cmEditing=false;render()}
}
function cmHandleAction(x,kind,v){
 if(!x||x.status==='Draft'||x.status==='Closed')return;
 const actor=cmText(v.actor),note=cmText(v.note);if(!actor||!note)return alert('Enter a name and the response or outcome.');
 const y=structuredClone(x),entry={actor,note,date:today()};
 if(kind==='ack'&&y.type==='CAN'&&y.status==='Issued'){y.lastResponse=entry;y.status='Acknowledged';cmEvent(y,actor+': '+note,'Acknowledgement',actor)}
 else if(kind==='response'&&y.type!=='CAN'&&y.status==='Awaiting response'){y.lastResponse=entry;y.status='Under review';cmEvent(y,actor+': '+note,'Response',actor)}
 else if(kind==='resolve'&&y.type!=='CAN'&&y.status==='Under review'){y.resolution=entry;y.status='Resolved';cmEvent(y,actor+': '+note,'Resolution',actor)}
 else if(kind==='clarify'&&y.type!=='CAN'&&['Under review','Resolved'].includes(y.status)){y.status='Awaiting response';delete y.resolution;cmEvent(y,actor+': '+note,'Further clarification requested',actor)}
 else if(kind==='close'&&((y.type==='CAN'&&y.status==='Acknowledged')||(y.type!=='CAN'&&y.status==='Resolved'))){y.closeOut=entry;y.status='Closed';y.closedDate=today();cmEvent(y,actor+': '+note,'Close-out',actor)}
 else return;
 cmEvent(y,'Status changed to '+y.status,'Status');if(cmUpdate(y))render();
}
function cmOpenLink(key){
 const l=cmLinks().find(x=>x.key===key);if(!l)return alert('This linked record is no longer available.');
 if(l.type==='Communication'){const x=cmRows().find(r=>r.id===l.id);if(x)cmGo(cmGroup(x),x.id);return}
 if(l.type==='Document'){page=1;selected=l.id;filters.q='';filters.category=filters.area=filters.status='All';render();document.querySelector('#doc-detail')?.scrollIntoView({behavior:'smooth'});return}
 if(l.type==='Selection'){const x=data.selections.find(r=>r.id===l.id);if(!x)return;page=2;selResetFilters();sf.schedule=x.schedule;sf.room=x.room;sid=x.id;selEditing=false;render();selFocus();return}
 if(l.type==='Programme'){page=5;pgEdit=l.id;pgStatus=pgArea='All';render();document.querySelector('#pg-editor')?.scrollIntoView({behavior:'smooth'});return}
 if(l.type==='Site entry'){page=3;siteTab='timeline';siteOpen=false;siteFilters.q='';siteFilters.area=siteFilters.status='All';render();[...document.querySelectorAll('[data-site-record]')].find(n=>n.dataset.siteRecord===l.id)?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(l.type==='Photo'&&typeof photoNavigate==='function'){photoClearFilters();photoActive=l.id;photoMode='view';photoMessage='';page=photoPage;render();photoFocus()}
}
function cmLoadSamples(){
 if(cmTab==='Discussions')return;
 if(cmRows().some(r=>r.sample&&r.type===cmTab))return alert('Illustrative '+cmGroupLabel(cmTab)+' already loaded.');
 const seq=cmSequences(),isCan=cmTab==='CAN';
 const samples=isCan?[['Confirm exterior finish sample','House','Painting contractor','Issued'],['Garage access coordination','Garage','Site supervisor','Acknowledged']]:[['Garage steel post positioning','Garage','Structural engineer','Awaiting response'],['Ceiling joist clarification','House','Architect','Under review']];
 const rows=samples.map(([title,area,owner,status])=>({id:crypto.randomUUID(),ref:cmReserve(cmTab,seq),type:cmTab,title,area,owner,status,author:'MLC Construction',priority:'High',due:'2023-03-24',created:'2023-03-20',issuedDate:'2023-03-20',impact:'Potential delay',body:isCan?'Illustrative notice for testing only; not a verified project instruction.':'Illustrative query for testing only; not a verified project instruction.',...(isCan?{canKind:'Notice',actionRequired:true}:{}),links:[],sample:true,history:[{date:'2023-03-20',text:'Illustrative record issued'},{date:'2023-03-22',text:'Illustrative status: '+status}]}));
 if(cmSave([...cmRows(),...rows],seq)){cmResetFilters();render()}
}
const cmPrev=render;
pages[7]='Communication';
render=function(){
 cmPrev();
 if(page===7)app.innerHTML='<h2>Communication</h2><p class="muted">Project coordination · local demonstration; no email or notifications sent.</p>'+cmUI();
 if(page===0){
  const renderGroup=t=>{const rows=cmRows().filter(x=>cmGroup(x)===t&&cmOpen(x));return `<div><div class="section-head"><h4>${cmGroupLabel(t)} · ${rows.length} open</h4><button class="site-secondary" data-cm-tab="${t}">View register</button></div>${rows.slice(0,3).map(x=>`<div class="line"><div><strong>${esc(x.ref)} · ${esc(x.title)}</strong><p class="muted">${esc(x.owner||'Unassigned')}${x.due?' · Due '+esc(x.due):''}${cmOverdue(x)?' · Overdue':''}</p></div><button data-cm-open="${esc(x.id)}" class="site-secondary">Open</button></div>`).join('')||'<p class="muted">No outstanding records.</p>'}</div>`};
  app.insertAdjacentHTML('beforeend',`<div class="panel"><h3>Outstanding communication</h3><div class="cm-overview-grid">${renderGroup('CAN')}${renderGroup('RFI')}</div></div>`);
 }
};
document.addEventListener('input',e=>{if(e.target.id==='cm-link-search'){const q=e.target.value.toLowerCase();document.querySelectorAll('[data-cm-link-label]').forEach(n=>{n.hidden=!n.dataset.cmLinkLabel.includes(q)})}});
document.addEventListener('submit',e=>{
 const id=e.target.id;if(!['cm-form','cm-message','cm-search'].includes(id)&&!id.startsWith('cm-action-'))return;
 e.preventDefault();const f=new FormData(e.target),v=Object.fromEntries(f),old=cmCurrent();
 if(id==='cm-search'){cmSearch=cmText(v.q);cmFilter=v.status||'All';cmPriority=v.priority||'All';cmArea=v.area||'All';render();return}
 if(id.startsWith('cm-action-')){cmHandleAction(old,id.slice(10),v);return}
 if(id==='cm-message'){if(!old||old.status==='Closed'||!cmText(v.message)||!cmText(v.author))return;const x=structuredClone(old);cmEvent(x,cmText(v.author)+': '+cmText(v.message),'Comment',cmText(v.author));if(cmUpdate(x))render();return}
 if(!cmText(v.title)||!cmText(v.body)||!cmText(v.author))return alert('Complete subject, details and author.');
 if(cmEditing&&old?.status!=='Draft')return;
 const type=cmEditing&&old?old.type:cmTab==='Discussions'&&cmLegacyTypes.includes(v.recordType)?v.recordType:cmTab==='Discussions'?'Discussion':cmTab;
 if(!cmTypes.includes(type))return;
 const keys=['title','author','owner','recipients','trade','area','priority','due','impact','externalRef','body'];
 const values=Object.fromEntries(keys.map(k=>[k,cmText(v[k])]));
 const chosen=new Set(f.getAll('links')),available=cmLinks().filter(l=>chosen.has(l.key)&&l.key!=='Communication:'+old?.id).map(({key,label})=>({key,label}));
 const links=[...available,...(old?.links||[]).filter(l=>chosen.has(l.key)&&!available.some(a=>a.key===l.key))];
 if(type==='CAN'){values.canKind=cmCanKinds.includes(v.canKind)?v.canKind:'Notice';values.actionRequired=f.has('actionRequired')}
 let x;
 if(cmEditing&&old){x={...structuredClone(old),...values,links};cmEvent(x,'Draft edited','Draft',x.author);if(!cmUpdate(x))return}
 else{const seq=cmSequences();x={...values,links,id:crypto.randomUUID(),ref:cmReserve(type,seq),type,status:'Draft',created:today(),history:[]};cmEvent(x,'Draft created','Draft',x.author);if(!cmSave([...cmRows(),x],seq))return}
 cmActive=x.id;cmEditing=false;cmCreating=false;cmResetFilters();render();cmFocus();
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.cmTab){cmGo(b.dataset.cmTab);return}
 if(b.dataset.cmOpen){const x=cmRows().find(r=>r.id===b.dataset.cmOpen);if(x)cmGo(cmGroup(x),x.id);return}
 if(b.dataset.cmLinkOpen){cmOpenLink(b.dataset.cmLinkOpen);return}
 if(page!==7)return;
 const x=cmCurrent();
 if(b.id==='cm-new'||b.id==='cm-empty-new'){cmActive=null;cmEditing=false;cmCreating=true;render();cmFocus();return}
 if(b.id==='cm-cancel'){cmEditing=false;cmCreating=false;render();return}
 if(b.id==='cm-close-detail'){cmActive=null;cmEditing=false;cmCreating=false;render();return}
 if(b.id==='cm-clear'){cmResetFilters();render();return}
 if(b.id==='cm-edit'&&x?.status==='Draft'){cmEditing=true;render();cmFocus();return}
 if(b.id==='cm-delete'&&x?.status==='Draft'&&confirm('Delete this draft? Linked project records will remain.')){if(cmSave(cmRows().filter(r=>r.id!==x.id))){cmActive=null;cmEditing=false;cmCreating=false;render()}return}
 if(b.id==='cm-next'){cmIssue(x);return}
 if(b.id==='cm-sample'){cmLoadSamples()}
});
render();
