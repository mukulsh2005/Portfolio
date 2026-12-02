/* ShopEasy - all pages, cart, orders and admin logic. Data is stored in the browser (localStorage). */
const ICONS=[['watch','⌚'],['earbud','🎧'],['power bank','🔋'],['t-shirt','👕'],['jacket','🧥'],['shoe','👟'],['mug','☕'],['lamp','💡'],['bedsheet','🛏️'],['notebook','📓'],['php','💻'],['structures','📘'],['book','📚']];
const CATI={Electronics:'🎧',Fashion:'👕',Home:'🏠',Books:'📚'};
const SEED=()=>({
  users:[{id:1,name:'Store Admin',email:'admin@shop.com',password:'admin123',phone:'9999900000',role:'admin'},{id:2,name:'Demo Customer',email:'customer@shop.com',password:'customer123',phone:'9876543210',role:'customer'}],
  products:[
   [1,'Wireless Earbuds','Bluetooth 5.3 earbuds with charging case and up to 24 hours of playtime.',1499,25,'Electronics'],
   [2,'Smart Watch','Fitness tracker with heart-rate monitor, step counter and 7-day battery.',2999,15,'Electronics'],
   [3,'Power Bank 10000mAh','Slim fast-charging power bank with dual USB output.',999,40,'Electronics'],
   [4,'Cotton T-Shirt','Soft 100% cotton round-neck t-shirt, regular fit.',499,60,'Fashion'],
   [5,'Denim Jacket','Classic blue denim jacket with button closure.',1799,12,'Fashion'],
   [6,'Running Shoes','Lightweight breathable running shoes with cushioned sole.',2199,20,'Fashion'],
   [7,'Ceramic Coffee Mug','Set of two 350ml ceramic mugs, microwave safe.',349,50,'Home'],
   [8,'LED Desk Lamp','Adjustable LED lamp with three brightness modes and USB port.',899,18,'Home'],
   [9,'Cotton Bedsheet','Double bedsheet with two pillow covers, floral print.',1099,22,'Home'],
   [10,'Learning PHP & MySQL','Beginner friendly guide to building dynamic websites with PHP and MySQL.',599,30,'Books'],
   [11,'Data Structures Made Easy','Concepts and solved problems for BCA/BTech students.',449,35,'Books'],
   [12,'Spiral Notebook Pack','Pack of 5 ruled notebooks, 200 pages each.',299,80,'Books']
  ].map(p=>({id:p[0],name:p[1],description:p[2],price:p[3],stock:p[4],category:p[5]})),
  carts:{}, orders:[], seq:{user:3,product:13,order:1}
});
let db; try{db=JSON.parse(localStorage.getItem('shopeasy-data'))}catch(e){} if(!db||!db.products)db=SEED();
let sessionId=null; try{sessionId=JSON.parse(localStorage.getItem('shopeasy-session'))}catch(e){}
const save=()=>{try{localStorage.setItem('shopeasy-data',JSON.stringify(db));localStorage.setItem('shopeasy-session',JSON.stringify(sessionId))}catch(e){}};
let view={name:'shop',q:'',cat:'',id:null,flash:null,prefill:null};
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+Number(n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const user=()=>db.users.find(u=>u.id===sessionId)||null;
const cart=()=>db.carts[sessionId]||(db.carts[sessionId]=[]);
const pBy=id=>db.products.find(p=>p.id===id);
const icon=p=>{const n=p.name.toLowerCase();for(const [k,i] of ICONS)if(n.includes(k))return i;return CATI[p.category]||'🛍️'};
const thumb=(p,cls='')=>`<div class="thumb ph-${p.category.toLowerCase().replace(/\W/g,'')} ${cls}" ${cls==='mini'||cls==='big'?'':`data-go="product:${p.id}"`}><span>${icon(p)}</span></div>`;
const badge=s=>`<span class="badge b-${s.toLowerCase()}">${s}</span>`;
const dt=d=>new Date(d).toLocaleString('en-IN',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const flash=(m,t='ok')=>{view.flash=[m,t]};
const go=(name,extra={})=>{view={...view,name,flash:view.flash,prefill:null,...extra};render();window.scrollTo(0,0)};
const theme=()=>document.documentElement.getAttribute('data-theme');

function bar(){
  const u=user();
  $('#bar').innerHTML=`<a class="logo" data-go="shop">Shop<span>Easy</span></a>
  ${view.name.startsWith('admin')?'':`<form class="search" id="sf"><input id="q" type="search" placeholder="Search products…" value="${esc(view.q)}" aria-label="Search products"><button>Search</button></form>`}
  <nav class="nav"><a data-go="shop" data-reset="1">Shop</a>
  ${u?`<a data-go="cart">Cart <b class="pill">${cart().reduce((a,b)=>a+b.qty,0)}</b></a><a data-go="orders">My Orders</a>${u.role==='admin'?'<a data-go="admin">Admin</a>':''}<span class="hi">Hi, ${esc(u.name.split(' ')[0])}</span><a id="lo">Logout</a>`
  :`<a data-go="login">Login</a><a class="btn-sm" data-go="register" style="color:#fff">Register</a>`}
  <button class="tbtn" id="tg" aria-label="Toggle dark mode">◐</button></nav>`;
}
const need=()=>{if(!user()){flash('Please log in to continue.','err');go('login');return false}return true};
const adminOnly=()=>{const u=user();if(!u||u.role!=='admin'){flash('Admin access only.','err');go('login');return false}return true};

function vShop(){
  const cats=[...new Set(db.products.map(p=>p.category))].sort();
  let ps=db.products.slice().sort((a,b)=>b.id-a.id);
  const q=view.q.trim().toLowerCase();
  if(q)ps=ps.filter(p=>(p.name+' '+p.description).toLowerCase().includes(q));
  if(view.cat)ps=ps.filter(p=>p.category===view.cat);
  return `<section class="hero"><p class="eyebrow">Mini E-Commerce Website</p><h1>Everything you need,<br>one simple storefront.</h1><p>Browse products, add them to your cart, place an order and track it until it reaches your door.</p></section>
  <div class="chips"><a class="chip ${view.cat?'':'on'}" data-cat="">All</a>${cats.map(c=>`<a class="chip ${view.cat===c?'on':''}" data-cat="${c}">${CATI[c]||'🛍️'} ${c}</a>`).join('')}</div>
  <h2 class="sec">${q?'Results for “'+esc(view.q)+'”':(view.cat||'All Products')} <small>${ps.length} item${ps.length===1?'':'s'}</small></h2>
  ${!ps.length?'<div class="empty"><p>No products found.</p><a class="btn" data-go="shop" data-reset="1">Show all products</a></div>':`<div class="grid">${ps.map(p=>`<article class="card"><a>${thumb(p)}</a><div class="card-b"><span class="cat">${esc(p.category)}</span><h3 data-go="product:${p.id}">${esc(p.name)}</h3><div class="row"><span class="price">${money(p.price)}</span>${p.stock>0?`<span class="stock ${p.stock<=5?'low':''}">${p.stock<=5?'Only '+p.stock+' left':'In stock'}</span>`:'<span class="stock out">Out of stock</span>'}</div><button class="btn block" data-add="${p.id}" ${p.stock<1?'disabled':''}>Add to Cart</button></div></article>`).join('')}</div>`}`;
}
function vProduct(){
  const p=pBy(view.id); if(!p)return '<div class="empty"><p>Product not found.</p><a class="btn" data-go="shop">Back to shop</a></div>';
  return `<p class="crumb"><a data-go="shop" data-reset="1">Shop</a> › <a data-cat="${p.category}">${esc(p.category)}</a> › ${esc(p.name)}</p>
  <div class="detail">${thumb(p,'big')}<div><span class="cat">${esc(p.category)}</span><h1>${esc(p.name)}</h1><div class="price lg">${money(p.price)}</div><p class="muted">${esc(p.description)}</p>
  <p>${p.stock>0?`<span class="stock ${p.stock<=5?'low':''}">${p.stock<=5?'Only '+p.stock+' left':p.stock+' in stock'}</span>`:'<span class="stock out">Out of stock</span>'}</p>
  <div class="inline"><label>Qty <input id="pq" type="number" class="qty" value="1" min="1" max="${Math.max(1,p.stock)}"></label><button class="btn" data-add="${p.id}" data-qty="pq" ${p.stock<1?'disabled':''}>Add to Cart</button></div></div></div>`;
}
function vAuth(reg){
  const e=view.err||[],o=view.prefill||{};
  return `<div class="authbox"><h1>${reg?'Create account':'Log in'}</h1><p class="muted">${reg?'Register to add items to your cart and track your orders.':'Welcome back! Log in to continue shopping.'}</p>
  ${e.map(x=>`<div class="flash err">${esc(x)}</div>`).join('')}
  <form id="${reg?'rf':'lf'}">
  ${reg?`<label for="n">Full name<input id="n" required value="${esc(o.n)}"></label>`:''}
  <label for="em">Email<input id="em" type="email" required value="${esc(o.em)}"></label>
  ${reg?`<label for="ph">Phone <small>(optional)</small><input id="ph" value="${esc(o.ph)}"></label>`:''}
  <label for="pw">Password<input id="pw" type="password" required minlength="${reg?6:1}"></label>
  ${reg?'<label for="pw2">Confirm password<input id="pw2" type="password" required></label>':''}
  <button class="btn block">${reg?'Register':'Log in'}</button></form>
  <p class="muted center">${reg?'Already have an account? <a data-go="login">Log in</a>':'New here? <a data-go="register">Create an account</a>'}</p>
  ${reg?'':`<div class="hint"><b>Demo logins</b> (tap to fill)<br><button data-fill="customer@shop.com|customer123">Customer: customer@shop.com / customer123</button><br><button data-fill="admin@shop.com|admin123">Admin: admin@shop.com / admin123</button></div>`}</div>`;
}
function vCart(){
  const items=cart().map(c=>({...c,p:pBy(c.pid)})).filter(c=>c.p);
  const total=items.reduce((a,c)=>a+c.p.price*c.qty,0);
  if(!items.length)return '<h1 class="sec">Shopping Cart</h1><div class="empty"><p>Your cart is empty.</p><a class="btn" data-go="shop">Start shopping</a></div>';
  return `<h1 class="sec">Shopping Cart <small>${items.length} item${items.length===1?'':'s'}</small></h1><div class="two"><div class="panel"><div class="tw"><table class="tbl"><thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr></thead><tbody>
  ${items.map(c=>`<tr><td><div class="prod">${thumb(c.p,'mini')}<div><a data-go="product:${c.p.id}"><b>${esc(c.p.name)}</b></a>${c.qty>c.p.stock?`<br><small class="err-t">Only ${c.p.stock} in stock. Reduce quantity.</small>`:''}</div></div></td><td>${money(c.p.price)}</td>
  <td><span class="inline"><input type="number" class="qty" id="cq${c.pid}" value="${c.qty}" min="0" max="${c.p.stock}" aria-label="Quantity"><button class="btn-sm ghost" data-upd="${c.pid}">Update</button></span></td>
  <td><b>${money(c.p.price*c.qty)}</b></td><td><button class="link-danger" data-rm="${c.pid}" title="Remove">✕</button></td></tr>`).join('')}</tbody></table></div>
  <div class="right"><button class="link-danger" id="clr">Clear cart</button></div></div>
  <aside class="panel summary"><h3>Order Summary</h3><div class="line"><span>Subtotal</span><span>${money(total)}</span></div><div class="line"><span>Delivery</span><span class="ok-t">FREE</span></div><div class="line total"><span>Total</span><span>${money(total)}</span></div>
  <a class="btn block" data-go="checkout">Proceed to Checkout</a><a class="btn ghost block" data-go="shop">Continue shopping</a></aside></div>`;
}
function vCheckout(){
  const u=user(),items=cart().map(c=>({...c,p:pBy(c.pid)})).filter(c=>c.p);
  if(!items.length){return '<div class="empty"><p>Your cart is empty.</p><a class="btn" data-go="shop">Start shopping</a></div>'}
  const total=items.reduce((a,c)=>a+c.p.price*c.qty,0),o=view.prefill||{name:u.name,phone:u.phone||'',address:''};
  return `<h1 class="sec">Checkout</h1>${(view.err||[]).map(x=>`<div class="flash err">${esc(x)}</div>`).join('')}
  <div class="two"><form class="panel" id="cf"><h3>Delivery details</h3>
  <label for="cn">Receiver name<input id="cn" required value="${esc(o.name)}"></label>
  <label for="cp">Phone<input id="cp" required value="${esc(o.phone)}"></label>
  <label for="ca">Delivery address<textarea id="ca" rows="4" required placeholder="House no, street, city, PIN code">${esc(o.address)}</textarea></label>
  <h3>Payment</h3><p class="muted">Cash on Delivery <small>(online payment is planned as a future enhancement)</small></p>
  <button class="btn block">Place Order · ${money(total)}</button></form>
  <aside class="panel summary"><h3>Your items</h3>${items.map(c=>`<div class="line"><span>${esc(c.p.name)} × ${c.qty}</span><span>${money(c.p.price*c.qty)}</span></div>`).join('')}<div class="line"><span>Delivery</span><span class="ok-t">FREE</span></div><div class="line total"><span>Total</span><span>${money(total)}</span></div></aside></div>`;
}
function vOrders(){
  const os=db.orders.filter(o=>o.uid===sessionId).sort((a,b)=>b.id-a.id);
  return `<h1 class="sec">My Orders <small>${os.length}</small></h1>${!os.length?'<div class="empty"><p>You have not placed any orders yet.</p><a class="btn" data-go="shop">Start shopping</a></div>':
  `<div class="panel"><div class="tw"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>${os.map(o=>`<tr><td><b>#${o.id}</b></td><td>${dt(o.date)}</td><td>${o.items.reduce((a,i)=>a+i.qty,0)}</td><td>${money(o.total)}</td><td>${badge(o.status)}</td><td><a class="btn-sm" data-go="order:${o.id}">Track order</a></td></tr>`).join('')}</tbody></table></div></div>`}`;
}
function vOrder(){
  const o=db.orders.find(o=>o.id===view.id&&o.uid===sessionId); if(!o)return '<div class="empty"><p>Order not found.</p><a class="btn" data-go="orders">My Orders</a></div>';
  const steps=[['Pending','Order placed'],['Shipped','Shipped'],['Delivered','Delivered']],pos=steps.findIndex(s=>s[0]===o.status);
  return `<p class="crumb"><a data-go="orders">My Orders</a> › Order #${o.id}</p><h1 class="sec">Order #${o.id} ${badge(o.status)}</h1>
  <div class="panel">${o.status==='Cancelled'?'<p class="err-t"><b>This order was cancelled.</b></p>':`<ol class="tracker">${steps.map((s,i)=>`<li class="${i<=pos?'done':''} ${i===pos?'now':''}"><span class="dot">${i<=pos?'✓':i+1}</span><b>${s[1]}</b></li>`).join('')}</ol>`}</div>
  <div class="two"><div class="panel"><h3>Items</h3><div class="tw"><table class="tbl"><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Subtotal</th></tr></thead><tbody>${o.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${money(i.price)}</td><td>${i.qty}</td><td>${money(i.price*i.qty)}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3" class="right"><b>Total</b></td><td><b>${money(o.total)}</b></td></tr></tfoot></table></div></div>
  <aside class="panel summary"><h3>Delivery</h3><p><b>${esc(o.name)}</b><br>${esc(o.phone)}<br>${esc(o.address)}</p><p class="muted">Payment: Cash on Delivery<br>Placed on ${dt(o.date)}</p>
  ${o.status==='Pending'?(view.confirmCancel?`<p class="err-t"><b>Cancel this order?</b></p><button class="btn ghost danger block" data-cancel="${o.id}">Yes, cancel order</button><button class="btn ghost block" id="nocancel">Keep order</button>`:`<button class="btn ghost danger block" id="askcancel">Cancel order</button>`):''}</aside></div>`;
}
const sub=cur=>`<div class="subnav">${[['admin','Dashboard'],['admin-products','Products'],['admin-form','+ Add Product'],['admin-orders','Orders']].map(([k,l])=>`<a class="${cur===k?'on':''}" data-go="${k}" data-pid="">${l}</a>`).join('')}</div>`;
function vAdmin(){
  const rev=db.orders.filter(o=>o.status!=='Cancelled').reduce((a,o)=>a+o.total,0),rec=db.orders.slice().sort((a,b)=>b.id-a.id).slice(0,5),low=db.products.filter(p=>p.stock<=5).sort((a,b)=>a.stock-b.stock).slice(0,5);
  const st=[['Products',db.products.length],['Customers',db.users.filter(u=>u.role==='customer').length],['Orders',db.orders.length],['Pending',db.orders.filter(o=>o.status==='Pending').length],['Revenue',money(rev)]];
  return `${sub('admin')}<h1 class="sec">Dashboard</h1><div class="stats">${st.map(([k,v])=>`<div class="stat"><span>${k}</span><b>${v}</b></div>`).join('')}</div>
  <div class="two even"><div class="panel"><h3>Recent orders</h3>${!rec.length?'<p class="muted">No orders yet. Place one as a customer.</p>':`<div class="tw"><table class="tbl"><tbody>${rec.map(o=>`<tr><td><a data-go="admin-orders"><b>#${o.id}</b></a></td><td>${esc(o.name)}</td><td>${money(o.total)}</td><td>${badge(o.status)}</td></tr>`).join('')}</tbody></table></div>`}</div>
  <div class="panel"><h3>Low stock</h3>${!low.length?'<p class="muted">All products are well stocked.</p>':`<table class="tbl"><tbody>${low.map(p=>`<tr><td><a data-go="admin-form" data-pid="${p.id}">${esc(p.name)}</a></td><td class="${p.stock===0?'err-t':''}">${p.stock} left</td></tr>`).join('')}</tbody></table>`}</div></div>`;
}
function vAdminProducts(){
  return `${sub('admin-products')}<h1 class="sec">Products <small>${db.products.length}</small></h1><div class="panel"><div class="tw"><table class="tbl"><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead><tbody>
  ${db.products.slice().sort((a,b)=>b.id-a.id).map(p=>`<tr><td><div class="prod">${thumb(p,'mini')}<b>${esc(p.name)}</b></div></td><td>${esc(p.category)}</td><td>${money(p.price)}</td><td class="${p.stock<=5?'err-t':''}">${p.stock}</td><td style="white-space:nowrap"><a class="btn-sm ghost" data-go="admin-form" data-pid="${p.id}">Edit</a> ${view.delId===p.id?`<button class="btn-sm danger ghost" data-del="${p.id}">Confirm delete</button>`:`<button class="btn-sm danger ghost" data-askdel="${p.id}">Delete</button>`}</td></tr>`).join('')}</tbody></table></div></div>`;
}
function vAdminForm(){
  const p=view.pid?pBy(view.pid):{name:'',description:'',price:'',stock:'',category:'Electronics'},cats=['Electronics','Fashion','Home','Books','Accessories','Other'];
  return `${sub('admin-form')}<h1 class="sec">${view.pid?'Edit product':'Add new product'}</h1>${(view.err||[]).map(x=>`<div class="flash err">${esc(x)}</div>`).join('')}
  <form class="panel narrow" id="pf"><label for="fn">Product name<input id="fn" required value="${esc(p.name)}"></label><label for="fd">Description<textarea id="fd" rows="4">${esc(p.description)}</textarea></label>
  <div class="cols"><label for="fp">Price (₹)<input id="fp" type="number" step="0.01" min="0.01" required value="${esc(p.price)}"></label><label for="fs">Stock<input id="fs" type="number" min="0" required value="${esc(p.stock)}"></label><label for="fc">Category<select id="fc">${cats.map(c=>`<option ${p.category===c?'selected':''}>${c}</option>`).join('')}</select></label></div>
  <p class="muted">The PHP version also lets you upload a product image.</p><button class="btn">${view.pid?'Save changes':'Add product'}</button></form>`;
}
function vAdminOrders(){
  const os=db.orders.slice().sort((a,b)=>b.id-a.id);
  return `${sub('admin-orders')}<h1 class="sec">Orders <small>${os.length}</small></h1>${!os.length?'<div class="empty"><p>No orders yet. Log in as the customer, place an order, then come back.</p></div>':os.map(o=>`<div class="panel"><div class="oc-head"><div><b>Order #${o.id}</b> · ${dt(o.date)}<br><span class="muted">${esc(o.name)} · ${esc(o.phone)}</span></div><div>${badge(o.status)} <b>${money(o.total)}</b></div></div><p class="muted">${esc(o.address)}</p><ul>${o.items.map(i=>`<li>${esc(i.name)} × ${i.qty} · ${money(i.price*i.qty)}</li>`).join('')}</ul>
  ${o.status!=='Cancelled'?`<div class="inline"><label for="st${o.id}">Update status <select id="st${o.id}" style="width:auto">${['Pending','Shipped','Delivered'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></label><button class="btn-sm" data-status="${o.id}">Save</button></div>`:''}</div>`).join('')}`;
}
const V={shop:vShop,product:vProduct,login:()=>vAuth(0),register:()=>vAuth(1),cart:vCart,checkout:vCheckout,orders:vOrders,order:vOrder,admin:vAdmin,'admin-products':vAdminProducts,'admin-form':vAdminForm,'admin-orders':vAdminOrders};
function render(){
  const n=view.name;
  if(['cart','checkout','orders','order'].includes(n)&&!need())return;
  if(n.startsWith('admin')&&!adminOnly())return;
  bar();
  const f=view.flash;view.flash=null;
  $('#app').innerHTML=(f?`<div class="flash ${f[1]}">${esc(f[0])}</div>`:'')+V[n]();
  document.title='ShopEasy | Mini E-Commerce Website';
}
function addToCart(pid,qty){
  if(!need())return;
  const p=pBy(pid),c=cart().find(x=>x.pid===pid),have=c?c.qty:0;
  if(p.stock<1)flash(p.name+' is out of stock.','err');
  else if(have+qty>p.stock)flash(`Only ${p.stock} unit(s) of ${p.name} available.`,'err');
  else{c?c.qty+=qty:cart().push({pid,qty});flash(p.name+' added to cart.')}
  save();render();
}
document.addEventListener('click',ev=>{
  const t=ev.target.closest('[data-go],[data-cat],[data-add],[data-upd],[data-rm],[data-cancel],[data-status],[data-fill],[data-askdel],[data-del],#clr,#lo,#tg,#askcancel,#nocancel');
  if(!t)return; const d=t.dataset;
  if(t.id==='tg'){const c=theme()||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.setAttribute('data-theme',c==='dark'?'light':'dark');return}
  if(t.id==='lo'){sessionId=null;save();flash('You have been logged out.');view.cat='';view.q='';return go('shop')}
  if(t.id==='clr'){db.carts[sessionId]=[];save();flash('Cart cleared.');return render()}
  if(t.id==='askcancel'){view.confirmCancel=true;return render()}
  if(t.id==='nocancel'){view.confirmCancel=false;return render()}
  if(d.fill){const [e,p]=d.fill.split('|');$('#em').value=e;$('#pw').value=p;return}
  if(d.cat!==undefined&&!d.go){view.cat=d.cat;view.q='';return go('shop')}
  if(d.add){const q=d.qty?Math.max(1,parseInt($('#'+d.qty).value)||1):1;return addToCart(+d.add,q)}
  if(d.upd){const pid=+d.upd,q=parseInt($('#cq'+pid).value)||0,p=pBy(pid),c=cart().find(x=>x.pid===pid);
    if(q<1){db.carts[sessionId]=cart().filter(x=>x.pid!==pid);flash('Item removed.')}else if(q>p.stock)flash(`Only ${p.stock} unit(s) of ${p.name} available.`,'err');else{c.qty=q;flash('Cart updated.')}save();return render()}
  if(d.rm){db.carts[sessionId]=cart().filter(x=>x.pid!==+d.rm);flash('Item removed.');save();return render()}
  if(d.cancel){const o=db.orders.find(o=>o.id===+d.cancel);if(o&&o.status==='Pending'){o.items.forEach(i=>{const p=pBy(i.pid);if(p)p.stock+=i.qty});o.status='Cancelled';flash('Order #'+o.id+' cancelled.')}view.confirmCancel=false;save();return render()}
  if(d.status){const o=db.orders.find(o=>o.id===+d.status);o.status=$('#st'+o.id).value;flash(`Order #${o.id} marked as ${o.status}.`);save();return render()}
  if(d.askdel){view.delId=+d.askdel;return render()}
  if(d.del){const id=+d.del;db.products=db.products.filter(p=>p.id!==id);Object.keys(db.carts).forEach(k=>db.carts[k]=db.carts[k].filter(c=>c.pid!==id));view.delId=null;flash('Product deleted.');save();return render()}
  if(d.go){const [n,id]=d.go.split(':');if(d.reset){view.cat='';view.q=''}view.err=null;view.confirmCancel=false;view.delId=null;
    return go(n,{id:id?+id:null,pid:d.pid!==undefined?(d.pid?+d.pid:null):view.pid})}
});
document.addEventListener('submit',ev=>{
  ev.preventDefault();const id=ev.target.id;
  if(id==='sf'){view.q=$('#q').value;view.cat='';return go('shop')}
  if(id==='lf'){const em=$('#em').value.trim().toLowerCase(),u=db.users.find(u=>u.email===em&&u.password===$('#pw').value);
    if(!u){view.err=['Incorrect email or password.'];view.prefill={em};return render()}
    sessionId=u.id;save();view.err=null;flash('Logged in successfully.');return go(u.role==='admin'?'admin':'shop')}
  if(id==='rf'){const o={n:$('#n').value.trim(),em:$('#em').value.trim().toLowerCase(),ph:$('#ph').value.trim()},pw=$('#pw').value,e=[];
    if(o.n.length<2)e.push('Please enter your full name.');
    if(o.ph&&!/^[0-9+\- ]{10,15}$/.test(o.ph))e.push('Enter a valid phone number.');
    if(pw.length<6)e.push('Password must be at least 6 characters.');
    if(pw!==$('#pw2').value)e.push('Passwords do not match.');
    if(db.users.some(u=>u.email===o.em))e.push('This email is already registered. Try logging in.');
    if(e.length){view.err=e;view.prefill=o;return render()}
    const u={id:db.seq.user++,name:o.n,email:o.em,password:pw,phone:o.ph,role:'customer'};db.users.push(u);sessionId=u.id;save();view.err=null;flash('Welcome to ShopEasy, '+u.name+'! Your account is ready.');return go('shop')}
  if(id==='cf'){const o={name:$('#cn').value.trim(),phone:$('#cp').value.trim(),address:$('#ca').value.trim()},e=[];
    if(o.name.length<2)e.push('Enter the receiver name.');
    if(!/^[0-9+\- ]{10,15}$/.test(o.phone))e.push('Enter a valid phone number (10 digits).');
    if(o.address.length<10)e.push('Enter a complete delivery address.');
    const items=cart().map(c=>({...c,p:pBy(c.pid)})).filter(c=>c.p);
    const bad=items.find(c=>c.qty>c.p.stock);if(bad)e.push(`Sorry, "${bad.p.name}" does not have enough stock. Please update your cart.`);
    if(e.length){view.err=e;view.prefill=o;return render()}
    items.forEach(c=>c.p.stock-=c.qty);
    const ord={id:db.seq.order++,uid:sessionId,total:items.reduce((a,c)=>a+c.p.price*c.qty,0),status:'Pending',...o,date:new Date().toISOString(),items:items.map(c=>({pid:c.pid,name:c.p.name,price:c.p.price,qty:c.qty}))};
    db.orders.push(ord);db.carts[sessionId]=[];save();view.err=null;flash(`Order #${ord.id} placed successfully! You can track it below.`);return go('order',{id:ord.id})}
  if(id==='pf'){const o={name:$('#fn').value.trim(),description:$('#fd').value.trim(),price:parseFloat($('#fp').value),stock:parseInt($('#fs').value),category:$('#fc').value},e=[];
    if(!o.name)e.push('Product name is required.');if(!(o.price>0))e.push('Enter a valid price.');if(!(o.stock>=0))e.push('Stock must be a whole number (0 or more).');
    if(e.length){view.err=e;return render()}
    if(view.pid)Object.assign(pBy(view.pid),o);else db.products.push({id:db.seq.product++,...o});
    save();view.err=null;flash(view.pid?'Product updated.':'Product added successfully.');return go('admin-products',{pid:null})}
});
render();
