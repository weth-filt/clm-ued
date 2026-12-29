'use strict';
const $=id=>document.getElementById(id);
const base=document.querySelector('meta[name=clm-api]').content;
const roles={unassigned:'Chưa cấp quyền',creator:'Người tạo hợp đồng',reviewer:'Người thẩm định hợp đồng',approver:'Người duyệt hợp đồng',manager:'Người quản lý hệ thống',partner:'Đối tác',admin:'Admin'};
let token=sessionStorage.getItem('clm_admin_token')||'',data={accounts:[],departments:[],categories:[],events:[],permissionPolicy:{}},tab='accounts',page=1,submitModal=null,openMenuEl=null,openMenuBtn=null;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const option=(value,name,selected=false)=>'<option value="'+esc(value)+'"'+(selected?' selected':'')+'>'+esc(name)+'</option>';
const active=a=>Boolean(a.assignment&&a.assignment.assignedRole!=='unassigned'&&a.assignment.active!==false);
const role=a=>a.assignment?.assignedRole||'unassigned';
const status=a=>a.status==='locked'?'Đã khóa':'Hoạt động';
const permStatus=a=>active(a)?'Đang có hiệu lực':a.assignment?.revokedAt?'Đã thu hồi quyền':'Chưa cấp quyền';
const badge=(label,kind='')=>'<span class="tag '+kind+'">'+esc(label)+'</span>';
const button=(label,action,id,cls='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" data-id="'+esc(id)+'">'+label+'</button>';
function notice(message,good=false){$('notice').hidden=!message;$('notice').className=good?'good':'';$('notice').textContent=message||'';}
async function api(path,method='GET',payload){
 const res=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:payload===undefined?undefined:JSON.stringify(payload)});
 const result=await res.json().catch(()=>({message:'Phản hồi API không hợp lệ'}));
 if(!res.ok){if(res.status===401&&path!=='/auth/login'){clearSession();}throw Error(result.message||'Lỗi HTTP '+res.status);}
 return result;
}
function clearSession(){closeActionMenu();token='';sessionStorage.removeItem('clm_admin_token');$('loginView').hidden=false;$('workspace').hidden=true;$('navigation').hidden=true;$('headerTitle').textContent='Đăng nhập quản trị';if($('modal').open)$('modal').close();}
async function refresh(){data=await api('/admin/accounts');$('loginView').hidden=true;$('workspace').hidden=false;$('navigation').hidden=false;$('adminName').textContent='Admin: '+data.adminName;buildFilters();render();}
const filter=()=>Object.fromEntries(new FormData($('filters')));
function buildFilters(){
 const f=filter();$('filterUnit').innerHTML=option('','Tất cả đơn vị')+data.departments.map(d=>option(d.id,d.name)).join('')+option('external','Đối tác bên ngoài');
 $('filterRole').innerHTML=option('','Tất cả vai trò')+Object.entries(roles).map(([k,v])=>option(k,v)).join('');
 $('filterStatus').innerHTML=option('','Tất cả trạng thái')+(tab==='permissions'?['Đang có hiệu lực','Chưa cấp quyền','Đã thu hồi quyền']:['Hoạt động','Đã khóa']).map(v=>option(v,v)).join('');
 for(const k of ['unit','role','status'])if(f[k])$('filters').elements[k].value=f[k];
}
function changeTab(next){tab=next;page=1;$('filters').reset();buildFilters();render();}
function render(){
 closeActionMenu();
 const titles={accounts:'Quản lý tài khoản',permissions:'Phân quyền sử dụng hệ thống CLM',history:'Lịch sử cấp quyền'};
 $('pageTitle').textContent=titles[tab];$('headerTitle').textContent=titles[tab];$('createBtn').hidden=tab!=='accounts';
 document.querySelectorAll('[data-tab]').forEach(el=>el.classList.toggle('active',el.dataset.tab===tab));
 const f=filter(),q=(f.search||'').toLowerCase();
 $('filterUnit').closest('label').hidden=tab==='history';$('filterRole').closest('label').hidden=tab==='history';$('filterStatus').closest('label').hidden=tab==='history';
 let rows=tab==='history'?data.events.filter(a=>JSON.stringify(a).toLowerCase().includes(q)):data.accounts.filter(a=>(!f.unit||a.unitId===f.unit)&&(!f.role||role(a)===f.role)&&(!f.status||(tab==='permissions'?permStatus(a):status(a))===f.status)&&[a.fullName,a.employeeCode,a.username,a.email,a.unitName].join(' ').toLowerCase().includes(q)).sort((a,b)=>a.unitName.localeCompare(b.unitName,'vi')||a.fullName.localeCompare(b.fullName,'vi'));
 const count=rows.length,max=Math.max(1,Math.ceil(count/12));page=Math.max(1,Math.min(page,max));const start=(page-1)*12;rows=rows.slice(start,start+12);
 const headers=tab==='accounts'?['STT','Mã CB / Mã TK','Đơn vị / Phòng / Khoa','Họ và tên','Tên đăng nhập','Vai trò hiện tại','Trạng thái','Thao tác']:tab==='permissions'?['STT','Đơn vị','Tên người dùng','Vai trò hiện tại','Phạm vi quyền','Trạng thái quyền','Thao tác']:['STT','Thời gian','Người thực hiện','Tài khoản','Thao tác','Trước','Sau','Lý do'];
 $('dataTable').tHead.innerHTML='<tr>'+headers.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr>';
 let last='', html='';
 rows.forEach((a,i)=>{
  if(tab==='accounts'&&last!==a.unitName){last=a.unitName;html+='<tr class="group"><td colspan="8">'+esc(last)+'<small>'+data.accounts.filter(x=>x.unitName===last).length+' tài khoản</small></td></tr>';}
  const root=a.id==='cb-admin-co';let cols;
  if(tab==='accounts')cols=[start+i+1,esc(a.employeeCode),esc(a.unitName),esc(a.fullName),esc(a.username),esc(roles[role(a)]||role(a)),badge(status(a),a.status==='locked'?'bad':'good'),root?'Tài khoản hệ thống':'<div class="row-actions">'+button('Cấp quyền','permission',a.id,'primary')+'<span class="action-divider" aria-hidden="true"></span><button type="button" class="menu-trigger" aria-haspopup="menu" aria-expanded="false" data-menu-id="'+esc(a.id)+'">Tác vụ <span class="menu-caret" aria-hidden="true">▾</span></button></div>'];
  else if(tab==='permissions'){const scope=active(a)?(role(a)==='partner'?'Hợp đồng của đối tác':(a.assignment.unitIds||[]).map(id=>data.departments.find(d=>d.id===id)?.name||id).join(', ')+' · '+(a.assignment.categories||[]).join(', ')):'—';cols=[start+i+1,esc(a.unitName),esc(a.fullName),esc(roles[role(a)]||role(a))+(active(a)&&!root?'<span class="permission-count">'+(a.effectivePermissions?.length||0)+' quyền · '+(a.assignment?.extraPermissions?.length||0)+' bổ sung</span>':''),esc(scope),badge(permStatus(a),active(a)?'good':a.assignment?.revokedAt?'bad':''),root?'—':button(active(a)?'Chỉnh sửa quyền':'Cấp quyền','permission',a.id,active(a)?'':'primary')];}
  else cols=[start+i+1,esc(new Date(a.timestamp).toLocaleString('vi-VN')),esc(a.actor),esc(a.account),esc(a.action),esc(roles[a.before]||a.before),esc(roles[a.after]||a.after),esc(a.reason)];
  html+='<tr>'+cols.map(v=>'<td>'+v+'</td>').join('')+'</tr>';
 });
 $('dataTable').tBodies[0].innerHTML=html||'<tr><td colspan="'+headers.length+'" class="empty">Không có dữ liệu phù hợp.</td></tr>';
 $('resultCount').textContent=count?'Hiển thị '+(start+1)+'–'+(start+rows.length)+' trên '+count+' bản ghi':'0 bản ghi';
 $('pageNum').textContent=page+' / '+max;$('prev').disabled=page<=1;$('next').disabled=page>=max;
}
function openModal(title,html,submit,label='Lưu'){$('modalTitle').textContent=title;$('modalBody').innerHTML=html;$('modalError').hidden=true;$('modalSubmit').textContent=label;submitModal=submit;$('modal').showModal();}
const input=(name,label,value='',type='text',required=true)=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+(required?'required':'')+'></label>';
function roleOptions(current='unassigned',kind=null){
 return Object.entries(roles).filter(([k])=>k!=='admin'&&(!kind||(kind==='partner'?['partner','unassigned'].includes(k):k!=='partner'))).map(([k,v])=>option(k,v,k===current)).join('');
}
function checkList(items,selected,name){
 return items.map(([id,label])=>'<label class="check"><input type="checkbox" name="'+name+'" value="'+esc(id)+'" '+(selected.includes(id)?'checked':'')+'>'+esc(label)+'</label>').join('');
}
function scopeMarkup(unitIds,cats){
 return '<fieldset id="scope"><legend>Phạm vi quyền</legend><p class="permission-hint">Chọn đơn vị và loại hợp đồng được phép. Việc chọn phạm vi không cấp quyền của vai trò khác.</p><div class="scope-grid"><div><strong>Phạm vi đơn vị</strong><label class="check"><input type="checkbox" data-all="unitIds">Tất cả đơn vị</label><div class="scope-list">'+checkList(data.departments.map(d=>[d.id,d.name]),unitIds,'unitIds')+'</div></div><div><strong>Phạm vi loại hợp đồng</strong><label class="check"><input type="checkbox" data-all="categories">Tất cả loại hợp đồng</label><div class="scope-list">'+checkList(data.categories.map(c=>[c,c]),cats,'categories')+'</div></div></div></fieldset>';
}
function rightsMarkup(){
 return '<fieldset id="rightsField"><legend>Quyền nghiệp vụ</legend><div class="permission-columns"><section class="permission-box"><h3>Quyền cơ bản của vai trò</h3><p>Hệ thống tự động cấp khi chọn vai trò.</p><div id="basicRights"></div></section><section class="permission-box"><h3>Quyền bổ sung</h3><p>Admin tích chọn nếu cần. Không cấp quyền ngoài vai trò.</p><div id="extraRights"></div></section></div><p id="permissionHint" class="permission-hint"></p></fieldset>';
}
function setChecks(name,values){
 $('modalBody').querySelectorAll('input[name="'+name+'"]').forEach(b=>{b.checked=values.includes(b.value);});
}
function syncAll(){
 $('modalBody').querySelectorAll('[data-all]').forEach(all=>{
  const boxes=[...$('modalBody').querySelectorAll('input[name='+all.dataset.all+']')];
  all.checked=boxes.length>0&&boxes.every(b=>b.checked);
  all.indeterminate=boxes.some(b=>b.checked)&&!all.checked;
 });
}
function wireScope(){
 $('modalBody').querySelectorAll('[data-all]').forEach(all=>{
  const boxes=[...$('modalBody').querySelectorAll('input[name='+all.dataset.all+']')];
  all.onchange=()=>{boxes.forEach(b=>b.checked=all.checked);syncAll();};
  boxes.forEach(b=>b.onchange=syncAll);
 });
 syncAll();
}
function renderRights(key,selected=[]){
 const policy=data.permissionPolicy?.[key]||{basic:[],optional:[]};
 $('basicRights').innerHTML=policy.basic.length?policy.basic.map(p=>'<label class="check"><input type="checkbox" checked disabled aria-label="Quyền cơ bản: '+esc(p.label)+'">'+esc(p.label)+'</label>').join(''):'<p>Chưa cấp quyền nghiệp vụ.</p>';
 $('extraRights').innerHTML=policy.optional.length?checkList(policy.optional.map(p=>[p.id,p.label]),selected,'extraPermissions'):'<p>Không có quyền bổ sung cho vai trò này.</p>';
 $('permissionHint').textContent=key==='partner'?'Đối tác chỉ được truy cập hồ sơ được mời; không có quyền nội bộ.':key==='unassigned'?'Tài khoản chưa được phép truy cập CLM.':'Quyền cơ bản luôn đi kèm vai trò; quyền bổ sung mặc định chưa được cấp.';
}
function grantPayload(f){
 const role=f.get('assignedRole')||'unassigned';
 return {assignedRole:role,active:f.has('active')||!$('modalForm').elements.active,unitIds:f.getAll('unitIds'),categories:f.getAll('categories'),extraPermissions:f.getAll('extraPermissions'),reason:f.get('reason')};
}
function accountModal(account){
 const editing=Boolean(account),a=account||{};
 const fields='<div class="form-grid">'+input('employeeCode','Mã cán bộ / Mã tài khoản *',a.employeeCode)+input('fullName','Họ và tên *',a.fullName)+input('username','Tên đăng nhập *',a.username)+input('email','Email *',a.email,'email')+input('phone','Số điện thoại',a.phone,'tel',false)+'<label>Loại người dùng<select name="kind">'+option('internal','Nội bộ',a.kind!=='partner')+option('partner','Đối tác',a.kind==='partner')+'</select></label><label>Đơn vị<select name="unitId">'+data.departments.map(d=>option(d.id,d.name,a.unitId===d.id)).join('')+'</select></label>'+input('password',editing?'Mật khẩu mới (để trống nếu giữ nguyên)':'Mật khẩu khởi tạo * (ít nhất 12 ký tự)','','password',!editing)+(!editing?'<label>Trạng thái tài khoản<select name="status">'+option('active','Hoạt động')+option('locked','Đã khóa')+'</select></label><label>Vai trò sử dụng CLM<select name="assignedRole" id="createRole">'+roleOptions()+'</select></label>':'')+'</div>';
 openModal(editing?'Chỉnh sửa tài khoản — '+a.fullName:'Tạo tài khoản mới',fields+(!editing?'<div id="createGrant">'+scopeMarkup([],data.categories)+rightsMarkup()+'</div>':''),async f=>{
  const payload=Object.fromEntries(f);
  if(!editing)Object.assign(payload,grantPayload(f));
  await api('/admin/accounts'+(editing?'/'+a.id:''),editing?'PATCH':'POST',payload);
 },editing?'Lưu thay đổi':'Tạo tài khoản');
 if(editing)return;
 const form=$('modalForm'),kind=form.elements.kind,unit=form.elements.unitId,select=$('createRole');
 wireScope();
 const update=()=>{
  const key=select.value;
  $('createGrant').hidden=key==='unassigned';
  $('scope').hidden=key==='partner'||key==='unassigned';
  unit.disabled=key==='partner';
  if(key==='partner'){setChecks('unitIds',[]);setChecks('categories',[]);}
  else {setChecks('unitIds',[unit.value]);setChecks('categories',data.categories);}
  syncAll();renderRights(key,[]);
 };
 select.onchange=()=>{kind.value=select.value==='partner'?'partner':'internal';update();};
 kind.onchange=()=>{if(kind.value==='partner')select.value='partner';else if(select.value==='partner')select.value='unassigned';update();};
 unit.onchange=()=>{setChecks('unitIds',[unit.value]);syncAll();};
 update();
}
function permissionModal(a){
 const g=a.assignment||{},r=role(a)==='admin'?'unassigned':role(a);
 const initialUnits=g.unitIds??(active(a)?data.departments.map(d=>d.id):[a.unitId]);
 const initialCats=g.categories??data.categories;
 openModal('Cấp quyền & chỉnh sửa quyền — '+a.fullName,
  '<fieldset><legend>Thông tin tài khoản (chỉ đọc)</legend><div class="readonly">'+esc(a.employeeCode)+' · '+esc(a.fullName)+' · '+esc(a.username)+'<br>'+esc(a.unitName)+' · '+esc(a.email)+'</div></fieldset>'+
  '<fieldset><legend>Vai trò và trạng thái quyền</legend><div class="form-grid"><label>Vai trò<select name="assignedRole" id="grantRole">'+roleOptions(r,a.kind)+'</select></label><label class="check"><input name="active" type="checkbox" '+(active(a)?'checked':'')+'> Quyền đang có hiệu lực</label></div></fieldset>'+
  scopeMarkup(initialUnits,initialCats)+rightsMarkup()+'<label>Lý do thay đổi quyền<textarea name="reason" required rows="2"></textarea></label>',
  async f=>{await api('/admin/accounts/'+a.id+'/permission','PATCH',grantPayload(f));},'Lưu phân quyền');
 const select=$('grantRole'),enabled=$('modalForm').elements.active;
 wireScope();
 const update=(reset=false)=>{
  const key=select.value;
  $('scope').hidden=key==='partner'||key==='unassigned';
  enabled.disabled=key==='unassigned';
  if(reset){
   enabled.checked=key!=='unassigned';
   setChecks('unitIds',key==='partner'?[]:[a.unitId]);
   setChecks('categories',key==='partner'?[]:data.categories);
  }
  syncAll();renderRights(key,reset?[]:g.extraPermissions||[]);
  $('rightsField').querySelectorAll('input[name="extraPermissions"]').forEach(b=>b.disabled=!enabled.checked);
 };
 select.onchange=()=>update(true);
 enabled.onchange=()=>{$('rightsField').querySelectorAll('input[name="extraPermissions"]').forEach(b=>b.disabled=!enabled.checked);};
 update();
}
function confirmAction(a,action){const label={lock:'Khóa tài khoản',unlock:'Mở khóa tài khoản',delete:'Xóa tài khoản'}[action];openModal('Xác nhận '+label.toLowerCase(),'<div class="readonly">'+esc(a.fullName)+' ('+esc(a.employeeCode)+')</div><div class="warning">'+(action==='delete'?'Tài khoản bị vô hiệu hóa. Hồ sơ và lịch sử nghiệp vụ vẫn được lưu.':action==='lock'?'Người dùng không thể tiếp tục sử dụng phiên đăng nhập đã xác thực.':'Tài khoản được mở khóa, quyền hiện tại không tự thay đổi.')+'</div><label>Lý do thực hiện<textarea name="reason" required rows="3"></textarea></label>',async f=>api('/admin/accounts/'+a.id,'PATCH',{action,reason:f.get('reason')}),'Xác nhận '+label.toLowerCase());}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();const btn=e.target.querySelector('button[type=submit]');btn.disabled=true;try{notice('');const r=await api('/auth/login','POST',Object.fromEntries(new FormData(e.target)));if(r.assignedRole!=='admin'){throw Error('Tài khoản này không có quyền Admin.');}token=r.token;sessionStorage.setItem('clm_admin_token',token);e.target.reset();await refresh();}catch(err){notice(err.message);}finally{btn.disabled=false;}});
$('togglePassword').onclick=()=>{const inp=$('loginPassword');inp.type=inp.type==='password'?'text':'password';$('togglePassword').textContent=inp.type==='password'?'Hiện':'Ẩn';};
$('logout').onclick=async()=>{try{await api('/auth/logout','POST');}finally{clearSession();notice('');}};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>changeTab(b.dataset.tab));
$('filters').oninput=()=>{page=1;render();};$('filters').onreset=()=>setTimeout(()=>{page=1;render();},0);
$('prev').onclick=()=>{page--;render();};$('next').onclick=()=>{page++;render();};
function closeActionMenu(){
 if(openMenuEl){openMenuEl.remove();openMenuEl=null;}
 if(openMenuBtn){openMenuBtn.setAttribute('aria-expanded','false');openMenuBtn=null;}
}
function toggleActionMenu(btn,a){
 if(openMenuBtn===btn){closeActionMenu();return;}
 closeActionMenu();
 const menu=document.createElement('div');
 menu.className='row-menu';
 menu.setAttribute('role','menu');
 const lockAction=a.status==='locked'?'unlock':'lock';
 const lockLabel=a.status==='locked'?'Mở khóa tài khoản':'Khóa tài khoản';
 menu.innerHTML=
  '<button type="button" role="menuitem" data-action="edit" data-id="'+esc(a.id)+'">Sửa thông tin</button>'+
  '<button type="button" role="menuitem" data-action="'+lockAction+'" data-id="'+esc(a.id)+'">'+lockLabel+'</button>'+
  '<hr>'+
  '<button type="button" role="menuitem" class="danger-item" data-action="delete" data-id="'+esc(a.id)+'">Xóa tài khoản</button>';
 document.body.appendChild(menu);
 const rect=btn.getBoundingClientRect(),mRect=menu.getBoundingClientRect();
 const top=(rect.bottom+6+mRect.height>window.innerHeight&&rect.top-6-mRect.height>8)?rect.top-mRect.height-6:rect.bottom+6;
 const left=Math.max(8,Math.min(rect.right-mRect.width,window.innerWidth-mRect.width-8));
 menu.style.top=top+'px';
 menu.style.left=left+'px';
 menu.onclick=e=>{
  const item=e.target.closest('button[data-action]');
  if(!item)return;
  closeActionMenu();
  if(item.dataset.action==='edit')accountModal(a);
  else confirmAction(a,item.dataset.action);
 };
 btn.setAttribute('aria-expanded','true');
 openMenuEl=menu;openMenuBtn=btn;
}
document.addEventListener('click',e=>{
 if(openMenuEl&&!openMenuEl.contains(e.target)&&(!openMenuBtn||!openMenuBtn.contains(e.target)))closeActionMenu();
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeActionMenu();});
window.addEventListener('scroll',closeActionMenu,true);
window.addEventListener('resize',closeActionMenu);
$('createBtn').onclick=()=>accountModal();$('dataTable').onclick=e=>{const m=e.target.closest('button[data-menu-id]');if(m){const a=data.accounts.find(x=>x.id===m.dataset.menuId);if(a)toggleActionMenu(m,a);return;}const b=e.target.closest('button[data-action]');if(!b)return;closeActionMenu();const a=data.accounts.find(x=>x.id===b.dataset.id);if(!a)return;if(b.dataset.action==='edit')accountModal(a);else if(b.dataset.action==='permission')permissionModal(a);else confirmAction(a,b.dataset.action);};
$('closeModal').onclick=$('cancelModal').onclick=()=>$('modal').close();
$('modalForm').onsubmit=async e=>{e.preventDefault();$('modalSubmit').disabled=true;try{await submitModal(new FormData(e.target));$('modal').close();await refresh();notice('Đã lưu thay đổi.',true);}catch(err){if($('modal').open){$('modalError').hidden=false;$('modalError').textContent=err.message;}else notice(err.message);}finally{$('modalSubmit').disabled=false;}};
if(token)refresh().catch(err=>notice(err.message));
