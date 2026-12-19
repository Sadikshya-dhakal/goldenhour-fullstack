// Hospital admin: ER staff update capacity, every screen updates live
function renderAdmin(){
 const ctr=(h,k,l)=>`<div class="flex items-center justify-between py-1.5"><span>${l}</span><span class="flex items-center gap-2"><button class="b !px-2.5 !py-1" data-adm data-h="${h.id}" data-k="${k}" data-d="-1">-</button><b class="w-6 text-center tabular-nums">${h[k]}</b><button class="b !px-2.5 !py-1" data-adm data-h="${h.id}" data-k="${k}" data-d="1">+</button></span></div>`;
 const tg=(h,k,l)=>`<div class="flex items-center justify-between py-1.5"><span>${l}</span><button class="chip ${h[k]?'ok':'no'} cursor-pointer" data-adm data-h="${h.id}" data-k="${k}">${h[k]?'Available':'Unavailable'}</button></div>`;
 $('adm').innerHTML=H.map(h=>`<div class="pn !mb-0"><h3>${h.name}</h3><div class="pb divide-y divide-slate-100">${ctr(h,'icu','ICU beds free')}${ctr(h,'vent','Ventilators free')}${tg(h,'ct','CT / MRI')}${tg(h,'cath','Cath lab')}${tg(h,'blood','Blood bank')}<div class="pt-2 text-xs mt">Updated ${h.age} ago</div></div></div>`).join('')}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-adm]');if(!b)return;
 const h=H.find(x=>x.id===b.dataset.h),k=b.dataset.k;
 const val=b.dataset.d?Math.max(0,h[k]+Number(b.dataset.d)):(h[k]?0:1);
 api('/hospitals/'+h.id,{method:'PATCH',body:JSON.stringify({[k]:val})}).catch(err=>alert(err.message))});
