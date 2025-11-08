
const PRODUCTS=[
  {id:'p100',name:'샐러드 키트',price:6900,cat:'식품/생필품',rating:4.5,options:['일반','대용량'],img:'assets/prod_1.svg'},
  {id:'p101',name:'드립 커피팩',price:11900,cat:'식품/생필품',rating:4.3,options:['오리지널','디카페인'],img:'assets/prod_2.svg'},
  {id:'p200',name:'코튼 티셔츠',price:14900,cat:'패션/뷰티',rating:4.2,options:['S','M','L'],img:'assets/prod_3.svg'},
  {id:'p201',name:'러닝 스니커즈',price:49900,cat:'패션/뷰티',rating:4.6,options:['230','240','250','260'],img:'assets/prod_4.svg'},
  {id:'p300',name:'우드 사이드테이블',price:39900,cat:'리빙/인테리어',rating:4.1,options:['내추럴','월넛'],img:'assets/prod_5.svg'},
  {id:'p400',name:'블루투스 이어버드',price:59900,cat:'디지털/가전',rating:4.7,options:['화이트','블랙'],img:'assets/prod_6.svg'},
];
function qs(s,el=document){return el.querySelector(s)} function qsa(s,el=document){return Array.from(el.querySelectorAll(s))}
function krw(n){return new Intl.NumberFormat('ko-KR').format(n)+'원'}
function getCart(){try{return JSON.parse(localStorage.getItem('cart')||'[]')}catch(e){return[]}}
function saveCart(items){localStorage.setItem('cart',JSON.stringify(items));updateCartBadge()}
function cartCount(){return getCart().reduce((s,i)=>s+i.qty,0)}
function updateCartBadge(){const el=qs('[data-cart-badge]'); if(el) el.textContent=cartCount()}
function getProduct(id){return PRODUCTS.find(p=>p.id===id)}
function toast(msg){let t=qs('.toast'); if(!t){t=document.createElement('div'); t.className='toast'; document.body.appendChild(t)} t.textContent=msg; t.classList.add('show'); clearTimeout(window.__t); window.__t=setTimeout(()=>t.classList.remove('show'),1800)}
function addToCart(id,opt,qty=1){const items=getCart(); const i=items.findIndex(x=>x.id===id&&x.option===opt); if(i>-1) items[i].qty+=qty; else items.push({id,option:opt,qty}); saveCart(items); toast(`${getProduct(id).name} · ${opt} 담김`)}
document.addEventListener('DOMContentLoaded',()=>{
  updateCartBadge();
  const page=document.body.dataset.page;
  if(page==='home'){ qs('#hero-1').innerHTML=`<img src="assets/banner_1.svg" alt="오늘만 특가">`; qs('#hero-2').innerHTML=`<img src="assets/banner_2.svg" alt="신선식품 새벽배송">`; }
  if(page==='category'){
    const grid=qs('#category-grid'); const sort=qs('#sort'); const cat=qs('#cat');
    function render(){ let items=PRODUCTS.slice(); if(cat.value) items=items.filter(p=>p.cat===cat.value);
      if(sort.value==='rating') items.sort((a,b)=>b.rating-a.rating);
      if(sort.value==='priceAsc') items.sort((a,b)=>a.price-b.price);
      if(sort.value==='priceDesc') items.sort((a,b)=>b.price-a.price);
      grid.innerHTML=items.map(p=>`<div class="card">
        <img class="prod-img" src="${p.img}" alt="${p.name}"/>
        <div class="card-body">
          <div class="prod-title">${p.name}</div>
          <div class="prod-meta">${p.cat} · ★ ${p.rating}</div>
          <div class="price">${krw(p.price)}</div>
          <div class="actions"><a class="btn" href="product.html?id=${p.id}">상세보기</a><button class="btn primary" data-quick="${p.id}">즉시 담기</button></div>
        </div></div>`).join(''); }
    render(); sort.addEventListener('change',render); cat.addEventListener('change',render);
    grid.addEventListener('click',(e)=>{const id=e.target?.dataset?.quick; if(!id) return; const p=getProduct(id); addToCart(id,p.options[0],1)});
  }
  if(page==='product'){
    const id=new URLSearchParams(location.search).get('id')||'p100'; const p=getProduct(id)||PRODUCTS[0];
    qs('#p-img').src=p.img; qs('#p-img').alt=p.name; qs('#p-title').textContent=p.name; qs('#p-price').textContent=krw(p.price);
    const sel=qs('#p-option'); sel.innerHTML=p.options.map(o=>`<option>${o}</option>`).join('');
    qs('#add-btn').addEventListener('click',()=> addToCart(p.id, sel.value, parseInt(qs('#p-qty').value||'1',10)) );
    const thumbs=qs('.thumbs'); thumbs.innerHTML = [1,2,3,4].map(i=>`<img src="${p.img}" alt="썸네일 ${i}" />`).join('');
  }
  if(page==='checkout'){
    renderCart(); qs('#pay-now').addEventListener('click',()=>{const items=getCart(); if(!items.length){alert('장바구니가 비어있습니다.'); return;} alert('결제가 완료되었다고 가정합니다. (데모)'); localStorage.removeItem('cart'); updateCartBadge(); renderCart(); });
  }
});
function renderCart(){
  const tbody=qs('#cart-body'); if(!tbody) return; const empty=qs('#cart-empty'); const totals=qs('#cart-totals'); const items=getCart();
  if(!items.length){ tbody.innerHTML=''; empty.style.display='block'; totals.textContent=''; return; }
  empty.style.display='none'; let sum=0;
  tbody.innerHTML=items.map(it=>{ const p=getProduct(it.id); const line=p.price*it.qty; sum+=line; return `<tr>
    <td><div style="display:flex;align-items:center;gap:12px"><img src="${p.img}" alt="${p.name}" style="width:64px;height:64px;border-radius:8px;border:1px solid var(--line)"/><div><b>${p.name}</b><div style="color:#64748b;font-size:12px">옵션: ${it.option}</div></div></div></td>
    <td>${krw(p.price)}</td>
    <td><input type="number" min="1" value="${it.qty}" style="width:90px" data-qty="${p.id}::${it.option}"/></td>
    <td>${krw(line)}</td>
    <td><button class="btn" data-remove="${p.id}::${it.option}">삭제</button></td></tr>`; }).join('');
  const ship=(sum>50000?0:3000);
  totals.textContent=`상품 합계 ${krw(sum)} · 배송비 ${krw(ship)} · 총액 ${krw(sum+ship)}`;
  tbody.onclick=(e)=>{const rem=e.target?.dataset?.remove; if(rem){ const [id,opt]=rem.split('::'); const next=getCart().filter(i=>!(i.id===id&&i.option===opt)); saveCart(next); renderCart(); }}
  tbody.onchange=(e)=>{const idopt=e.target?.dataset?.qty; if(idopt){ const [id,opt]=idopt.split('::'); const qty=Math.max(1,parseInt(e.target.value||'1',10)); const items=getCart(); const it=items.find(x=>x.id===id&&x.option===opt); if(it){ it.qty=qty; saveCart(items); renderCart(); }}}
}
