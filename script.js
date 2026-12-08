(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const KEYS = { user: "ach_user", products: "ach_products", wishlist: "ach_wishlist", sales: "ach_sales" };
  const artCategories = ["Digital Paintings","Illustrations","Abstract Art","Art Posters","Landscape Art","Portrait Art","Photography"];
  const craftCategories = ["Handmade Jewelry","Pottery","Wooden Crafts","Home Decor","Paper Crafts","Clay Crafts","Handmade Gifts","Macrame Crafts"];
  const images = {
    art1:"https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=900&q=85",
    art2:"https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=85",
    art3:"https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=900&q=85",
    art4:"https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=900&q=85",
    art5:"https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=900&q=85",
    art6:"https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=900&q=85",
    craft1:"https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=85",
    craft2:"https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=85",
    craft3:"https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=85",
    craft4:"https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=900&q=85",
    craft5:"https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85",
    craft6:"https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85"
  };
  const seedProducts = [
    ["seed-a1","Abstract Dream","art","Abstract Art",599,"Mira Studio","A joyful abstract composition with layered colors and expressive shapes.",images.art1],
    ["seed-a2","Nature Canvas","art","Landscape Art",899,"Arun Creates","A peaceful nature-inspired digital artwork for your favorite corner.",images.art2],
    ["seed-a3","Digital Fantasy","art","Illustrations",1200,"Nila Arts","A whimsical digital illustration full of color and imagination.",images.art3],
    ["seed-a4","Modern Portrait","art","Portrait Art",750,"Kavi Designs","A contemporary portrait study with a warm artistic palette.",images.art4],
    ["seed-a5","Sunset Landscape","art","Digital Paintings",650,"Mira Studio","A dreamy sunset scene made to bring warmth to your walls.",images.art5],
    ["seed-a6","Floral Art Print","art","Art Posters",550,"Ira Illustrates","A delicate floral composition inspired by botanical forms.",images.art6],
    ["seed-a7","Colorful Story","art","Illustrations",499,"Nila Arts","A playful illustrated story in a bright, modern style.",images.art3],
    ["seed-a8","Quiet Morning","art","Photography",450,"Arun Creates","A calming visual study of light, nature and stillness.",images.art2],
    ["seed-c1","Handmade Clay Pot","craft","Pottery",450,"Earth & Ember","A handcrafted clay pot with a naturally textured finish.",images.craft1],
    ["seed-c2","Woodland Sculpture","craft","Wooden Crafts",850,"The Little Maker","A small wooden sculpture shaped and finished by hand.",images.craft2],
    ["seed-c3","Everyday Necklace","craft","Handmade Jewelry",350,"Thread & Trinket","A handmade necklace created with thoughtful little details.",images.craft3],
    ["seed-c4","Macrame Wall Art","craft","Macrame Crafts",700,"Knot & Nest","A warm, handmade wall hanging woven with care.",images.craft4],
    ["seed-c5","Paper Quilling Bloom","craft","Paper Crafts",550,"Paper Petals","A detailed paper artwork made from delicate rolled strips.",images.craft5],
    ["seed-c6","Ceramic Vase","craft","Pottery",950,"Earth & Ember","A one-of-a-kind ceramic vase with an organic silhouette.",images.craft6],
    ["seed-c7","Handmade Gift Charm","craft","Handmade Gifts",299,"Thread & Trinket","A thoughtful little handmade keepsake for someone special.",images.craft3],
    ["seed-c8","Clay Miniature Art","craft","Clay Crafts",400,"The Little Maker","A tiny clay creation sculpted and painted by hand.",images.craft1]
  ].map(([id,name,type,category,price,seller,description,image]) => ({id,name,type,category,price,seller,description,image,status:"available",createdAt:Date.now()-Math.floor(Math.random()*10000000),seed:true}));

  let selectedRole = "buyer";
  let currentView = "welcome";
  let pendingImage = "";
  let toastTimer;

  function read(key, fallback) { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } }
  function write(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function getUser() { return read(KEYS.user, null); }
  function getProducts() { return read(KEYS.products, []); }
  function getWishlist() { return read(KEYS.wishlist, []); }
  function getSales() { return read(KEYS.sales, []); }
  function escapeHTML(value="") { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function money(value) { return "₹" + Number(value || 0).toLocaleString("en-IN"); }
  function toast(message) { const node=$("#toast"); node.textContent=message; node.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>node.classList.remove("show"),2600); }
  function initData() {
    const existing = read(KEYS.products, null);
    if (!Array.isArray(existing) || existing.length === 0) write(KEYS.products, seedProducts);
    if (!Array.isArray(read(KEYS.wishlist, null))) write(KEYS.wishlist, []);
    if (!Array.isArray(read(KEYS.sales, null))) write(KEYS.sales, []);
  }
  function showScreen(screen) {
    $("#welcome-screen").classList.toggle("hidden", screen!=="welcome");
    $("#login-screen").classList.toggle("hidden", screen!=="login");
    $("#marketplace").classList.toggle("hidden", screen!=="marketplace");
    window.scrollTo({top:0,behavior:"instant"});
  }
  function enterMarketplace() {
    const user=getUser();
    if (!user) { showScreen("welcome"); return; }
    showScreen("marketplace"); $("#profile-shortcut").textContent=(user.name[0]||"A").toUpperCase();
    $("#year").textContent=new Date().getFullYear();
    renderAll(); navigate("home");
  }
  function navigate(view, productId) {
    const user=getUser();
    if (!user && view!=="welcome" && view!=="login") { showScreen("login"); return; }
    currentView=view;
    $$(".view").forEach(v=>v.classList.add("hidden"));
    const target=$("#"+view+"-view");
    if (target) target.classList.remove("hidden");
    $$(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
    $("#main-nav").classList.remove("open");
    if(view==="home") renderHome();
    if(view==="art") renderListing("art");
    if(view==="craft") renderListing("craft");
    if(view==="sell") prepareSell();
    if(view==="my-products") renderMyProducts();
    if(view==="sales") renderSales();
    if(view==="wishlist") renderWishlist();
    if(view==="artists") renderCreators();
    if(view==="profile") renderProfile();
    if(view==="details") renderDetails(productId);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function productCard(p) {
    const liked=getWishlist().includes(p.id);
    return `<article class="product-card"><div class="product-image-wrap"><img class="product-image" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy" onerror="this.src='https://placehold.co/600x450/f5e7d8/24352f?text=Creative+Piece'"><button class="wish-btn ${liked?"active":""}" data-action="wish" data-id="${escapeHTML(p.id)}" aria-label="Toggle wishlist">${liked?"♥":"♡"}</button></div><div class="product-info"><span class="product-type">${p.type==="art"?"Digital Art":"Handmade Craft"}</span><h3>${escapeHTML(p.name)}</h3><div class="product-maker">by ${escapeHTML(p.seller)}</div><div class="product-bottom"><span class="product-price">${money(p.price)}</span><button class="view-product" data-action="details" data-id="${escapeHTML(p.id)}">View details ↗</button></div></div></article>`;
  }
  function renderHome() {
    const products=getProducts().filter(p=>p.status!=="sold").slice().sort((a,b)=>b.createdAt-a.createdAt).slice(0,8);
    $("#featured-products").innerHTML=products.map(productCard).join("") || emptyState("No creations yet","Be the first to share something wonderful.");
    updateWishlistCount();
  }
  function renderListing(type) {
    const search=$("#"+type+"-search").value.toLowerCase().trim();
    const category=$("#"+type+"-category").value;
    const sort=$("#"+type+"-sort").value;
    let list=getProducts().filter(p=>p.type===type && p.status!=="sold");
    if(search) list=list.filter(p=>(p.name+" "+p.seller+" "+p.description+" "+p.category).toLowerCase().includes(search));
    if(category) list=list.filter(p=>p.category===category);
    if(sort==="low") list.sort((a,b)=>a.price-b.price);
    else if(sort==="high") list.sort((a,b)=>b.price-a.price);
    else list.sort((a,b)=>b.createdAt-a.createdAt);
    $("#"+type+"-products").innerHTML=list.length?list.map(productCard).join(""):emptyState("Nothing here just yet","Try another search or category.");
    updateWishlistCount();
  }
  function emptyState(title,desc) { return `<div class="empty-state"><span>✿</span><h3>${escapeHTML(title)}</h3><p>${escapeHTML(desc)}</p></div>`; }
  function updateWishlistCount() { $("#wishlist-count").textContent=getWishlist().length; }
  function toggleWishlist(id) {
    const list=getWishlist(); const index=list.indexOf(id);
    if(index>=0){list.splice(index,1);toast("Removed from your wishlist.");}
    else{list.push(id);toast("Added to your wishlist ♡");}
    write(KEYS.wishlist,list); updateWishlistCount(); renderCurrent();
  }
  function renderCurrent() {
    if(currentView==="home")renderHome();
    if(currentView==="art")renderListing("art");
    if(currentView==="craft")renderListing("craft");
    if(currentView==="wishlist")renderWishlist();
  }
  function renderWishlist() {
    const ids=getWishlist(); const list=getProducts().filter(p=>ids.includes(p.id));
    $("#wishlist-grid").innerHTML=list.length?list.map(productCard).join(""):emptyState("Your wishlist is waiting","Tap the heart on any artwork or craft to save it here.");
    updateWishlistCount();
  }
  function renderDetails(id) {
    const p=getProducts().find(item=>item.id===id);
    if(!p){navigate("home");toast("That product could not be found.");return;}
    const liked=getWishlist().includes(p.id);
    $("#product-details").innerHTML=`<img class="details-image" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}"><div class="details-copy"><span class="eyebrow">${p.type==="art"?"DIGITAL ART":"HANDMADE CRAFT"} · ${escapeHTML(p.category)}</span><h1>${escapeHTML(p.name)}</h1><div class="details-price">${money(p.price)}</div><p>${escapeHTML(p.description)}</p><p><b>Created by:</b> ${escapeHTML(p.seller)}</p><p><b>Availability:</b> ${p.status==="sold"?"Sold":"Available"}</p><div class="details-actions"><button class="btn btn-primary" data-action="buy" data-id="${escapeHTML(p.id)}" ${p.status==="sold"?"disabled":""}>${p.status==="sold"?"Sold out":"Buy now"}</button><button class="btn btn-secondary" data-action="wish" data-id="${escapeHTML(p.id)}">${liked?"♥ Saved":"♡ Add to wishlist"}</button></div><button class="text-link" style="margin-top:25px" data-view="${p.type}">← Back to ${p.type==="art"?"digital art":"handmade crafts"}</button></div>`;
  }
  function prepareSell() {
    if(!getUser())return;
    $("#product-form").reset(); pendingImage=""; $("#image-preview").src=""; $("#image-preview").classList.add("hidden");
    $("#product-category").innerHTML='<option value="">Choose product type first</option>'; $("#product-category").disabled=true;
    const user=getUser(); if(user.role!=="artist")toast("You can explore as a buyer. Select Artist / Seller to publish creations.");
  }
  function renderMyProducts() {
    const user=getUser(); const list=getProducts().filter(p=>p.seller===user.name);
    $("#my-products-grid").innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image-wrap"><img class="product-image" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}"><span class="status-pill" style="position:absolute;left:10px;top:10px">${p.status==="sold"?"Sold":"Available"}</span></div><div class="product-info"><span class="product-type">${p.type==="art"?"Digital Art":"Handmade Craft"}</span><h3>${escapeHTML(p.name)}</h3><div class="product-bottom"><b class="product-price">${money(p.price)}</b><button class="view-product" data-action="details" data-id="${escapeHTML(p.id)}">View ↗</button></div><div class="my-product-actions"><button class="btn-secondary" data-action="edit" data-id="${escapeHTML(p.id)}">Edit</button><button class="btn-secondary" data-action="delete" data-id="${escapeHTML(p.id)}">Delete</button>${p.status!=="sold"?`<button class="btn-secondary" data-action="mark-sold" data-id="${escapeHTML(p.id)}">Mark sold</button>`:""}</div></div></article>`).join(""):emptyState("Your studio is ready","Publish your first digital artwork or handmade craft.",true);
  }
  function renderSales() {
    const user=getUser(); const products=getProducts().filter(p=>p.seller===user.name); const sales=getSales().filter(s=>s.seller===user.name);
    const total=sales.reduce((sum,s)=>sum+Number(s.price),0);
    $("#sales-summary").innerHTML=`<div class="stat-card"><span>Total listings</span><b>${products.length}</b></div><div class="stat-card"><span>Available</span><b>${products.filter(p=>p.status!=="sold").length}</b></div><div class="stat-card"><span>Products sold</span><b>${sales.length}</b></div><div class="stat-card"><span>Total sales</span><b>${money(total)}</b></div>`;
    $("#sales-list").innerHTML=sales.length?sales.slice().reverse().map(s=>`<div class="sale-row"><img src="${escapeHTML(s.image)}" alt=""><b>${escapeHTML(s.name)}</b><span class="sale-price">${money(s.price)}</span><span class="sale-date">${new Date(s.date).toLocaleDateString("en-IN")}</span><span class="status-pill">Completed</span></div>`).join(""):emptyState("No sales yet","When one of your creations is marked as sold, it will appear here.");
  }
  function renderCreators() {
    const products=getProducts(); const names=[...new Set(products.filter(p=>p.type==="art").map(p=>p.seller))];
    const craftNames=[...new Set(products.filter(p=>p.type==="craft").map(p=>p.seller))];
    const all=[...new Set([...names,...craftNames])];
    $("#creators-grid").innerHTML=all.map((name,i)=>{const count=products.filter(p=>p.seller===name&&p.type==="art").length;return `<article class="creator-card"><div class="creator-avatar">${escapeHTML(name[0].toUpperCase())}</div><h3>${escapeHTML(name)}</h3><p>Independent ${count?"artist":"maker"} · ${products.filter(p=>p.seller===name).length} creations</p><button class="text-link" data-action="creator" data-name="${escapeHTML(name)}">Explore creations ↗</button></article>`}).join("")||emptyState("Creators are arriving","Check back soon.");
  }
  function renderProfile() {
    const user=getUser(); const own=getProducts().filter(p=>p.seller===user.name).length;
    $("#profile-card").innerHTML=`<div class="profile-avatar">${escapeHTML(user.name[0].toUpperCase())}</div><div><span class="eyebrow">YOUR CREATIVE IDENTITY</span><h2>${escapeHTML(user.name)}</h2><div class="profile-meta">${user.role==="artist"?"Artist / Seller":"Buyer"} · Art & Craft Hub member</div><p class="muted" style="font-size:12px">${own} products shared by you</p><button class="btn btn-secondary" id="logout-button">Log out</button></div>`;
  }
  function renderAll(){updateWishlistCount();renderHome();}
  function showModal(title,body,confirmText,onConfirm) {
    const root=$("#modal-root"); root.innerHTML=`<div class="modal-backdrop"><div class="modal"><h3>${escapeHTML(title)}</h3><p>${body}</p><div class="modal-actions"><button class="btn-secondary" data-modal-cancel>Cancel</button><button class="btn btn-primary" data-modal-confirm>${escapeHTML(confirmText)}</button></div></div></div>`;
    $("[data-modal-cancel]",root).onclick=()=>root.innerHTML="";
    $("[data-modal-confirm]",root).onclick=()=>{root.innerHTML="";onConfirm();};
  }
  function markSold(id) {
    const products=getProducts(); const p=products.find(x=>x.id===id); if(!p)return;
    if(p.seller!==getUser().name){toast("You can only update your own listings.");return;}
    if(p.status==="sold"){toast("This product is already sold.");return;}
    showModal("Mark this creation as sold?","This will move the listing into your sales history and mark it unavailable.","Yes, mark sold",()=>{
      p.status="sold";write(KEYS.products,products);
      const sales=getSales();sales.push({id:p.id,name:p.name,type:p.type,price:p.price,seller:p.seller,image:p.image,date:new Date().toISOString()});write(KEYS.sales,sales);
      toast("Product marked as sold.");renderMyProducts();
    });
  }
  function deleteProduct(id) {
    const p=getProducts().find(x=>x.id===id); if(!p||p.seller!==getUser().name)return;
    showModal("Delete this listing?","This product will be removed from the marketplace. This cannot be undone.","Delete listing",()=>{
      write(KEYS.products,getProducts().filter(x=>x.id!==id));
      write(KEYS.wishlist,getWishlist().filter(x=>x!==id));
      toast("Listing deleted.");renderMyProducts();updateWishlistCount();
    });
  }
  function editProduct(id) {
    const p=getProducts().find(x=>x.id===id); if(!p||p.seller!==getUser().name)return;
    const root=$("#modal-root");
    root.innerHTML=`<div class="modal-backdrop"><div class="modal"><h3>Edit your listing</h3><form id="edit-form"><label>Product name</label><input id="edit-name" required value="${escapeHTML(p.name)}"><label style="display:block;margin-top:12px">Price (₹)</label><input id="edit-price" type="number" min="1" required value="${p.price}"><label style="display:block;margin-top:12px">Description</label><textarea id="edit-description" rows="3" required>${escapeHTML(p.description)}</textarea><div class="modal-actions"><button type="button" class="btn-secondary" data-modal-cancel>Cancel</button><button class="btn btn-primary">Save changes</button></div></form></div></div>`;
    $("[data-modal-cancel]",root).onclick=()=>root.innerHTML="";
    $("#edit-form").onsubmit=e=>{e.preventDefault();const list=getProducts();const item=list.find(x=>x.id===id);item.name=$("#edit-name").value.trim();item.price=Number($("#edit-price").value);item.description=$("#edit-description").value.trim();write(KEYS.products,list);root.innerHTML="";toast("Product updated.");renderMyProducts();};
  }
  function buyProduct(id) {
    const products=getProducts(); const p=products.find(x=>x.id===id); if(!p||p.status==="sold"){toast("This product is not available.");return;}
    showModal("Complete demo purchase?","This is a frontend demonstration. Confirming will mark the product as sold and add it to the seller's sales history.","Confirm purchase",()=>{
      p.status="sold";write(KEYS.products,products);
      const sales=getSales();sales.push({id:p.id,name:p.name,type:p.type,price:p.price,seller:p.seller,buyer:getUser().name,image:p.image,date:new Date().toISOString()});write(KEYS.sales,sales);
      toast("Purchase recorded in this demo. Thank you!");navigate("details",id);
    });
  }
  function handleClick(e) {
    const viewBtn=e.target.closest("[data-view]");
    if(viewBtn){e.preventDefault();const v=viewBtn.dataset.view;if(v==="profile")navigate("profile");else navigate(v);return;}
    const action=e.target.closest("[data-action]");
    if(!action)return;
    const {action:kind,id}=action.dataset;
    if(kind==="wish")toggleWishlist(id);
    if(kind==="details")navigate("details",id);
    if(kind==="buy")buyProduct(id);
    if(kind==="edit")editProduct(id);
    if(kind==="delete")deleteProduct(id);
    if(kind==="mark-sold")markSold(id);
    if(kind==="creator"){const name=action.dataset.name;const own=getProducts().filter(p=>p.seller===name);$("#creators-grid").innerHTML=own.map(productCard).join("");}
  }
  function setupEvents() {
    document.addEventListener("click",handleClick);
    $("#get-started").addEventListener("click",()=>showScreen("login"));
    $$(".role-card").forEach(card=>card.addEventListener("click",()=>{$$(".role-card").forEach(c=>c.classList.remove("selected"));card.classList.add("selected");selectedRole=card.dataset.role;}));
    $("#continue-login").addEventListener("click",()=>{
      const name=$("#username").value.trim();if(!name){toast("Please enter your name to continue.");$("#username").focus();return;}
      write(KEYS.user,{name,role:selectedRole});enterMarketplace();toast(`Welcome to Art & Craft Hub, ${name}!`);
    });
    $("#profile-shortcut").addEventListener("click",()=>navigate("profile"));
    $("#mobile-menu").addEventListener("click",()=>$("#main-nav").classList.toggle("open"));
    $("#art-search").addEventListener("input",()=>renderListing("art"));
    $("#art-category").addEventListener("change",()=>renderListing("art"));
    $("#art-sort").addEventListener("change",()=>renderListing("art"));
    $("#craft-search").addEventListener("input",()=>renderListing("craft"));
    $("#craft-category").addEventListener("change",()=>renderListing("craft"));
    $("#craft-sort").addEventListener("change",()=>renderListing("craft"));
    $("#product-type").addEventListener("change",e=>{
      const select=$("#product-category");const options=e.target.value==="art"?artCategories:e.target.value==="craft"?craftCategories:[];
      select.innerHTML=options.length?'<option value="">Choose a category</option>'+options.map(x=>`<option>${escapeHTML(x)}</option>`).join(""):'<option value="">Choose product type first</option>';select.disabled=!options.length;
    });
    $("#product-image").addEventListener("change",e=>{
      const file=e.target.files[0];if(!file)return;
      if(file.size>1.5*1024*1024){toast("Please choose an image smaller than 1.5 MB.");e.target.value="";return;}
      const reader=new FileReader();reader.onload=()=>{pendingImage=reader.result;$("#image-preview").src=pendingImage;$("#image-preview").classList.remove("hidden");};reader.readAsDataURL(file);
    });
    $("#product-form").addEventListener("submit",e=>{
      e.preventDefault();const user=getUser();if(!user){showScreen("login");return;}
      if(!pendingImage){toast("Please upload a product image.");return;}
      const type=$("#product-type").value;if(!type){toast("Choose Digital Art or Handmade Craft.");return;}
      const product={id:"user-"+Date.now(),name:$("#product-name").value.trim(),type,category:$("#product-category").value,description:$("#product-description").value.trim(),price:Number($("#product-price").value),seller:user.name,image:pendingImage,status:"available",createdAt:Date.now()};
      if(!product.name||!product.category||!product.description||product.price<=0){toast("Please complete all required fields.");return;}
      const products=getProducts();products.unshift(product);write(KEYS.products,products);toast("Your creation has been published!");pendingImage="";navigate("my-products");
    });
    document.addEventListener("click",e=>{if(e.target.id==="logout-button"){showModal("Log out of Art & Craft Hub?","You can come back any time and sign in again.","Log out",()=>{localStorage.removeItem(KEYS.user);showScreen("welcome");toast("You have been logged out.");});}});
  }
  function init() {
    initData();setupEvents();$("#year").textContent=new Date().getFullYear();
    // Resume a demo session on refresh; otherwise show the welcome page.
    if(getUser())enterMarketplace();else showScreen("welcome");
  }
  document.addEventListener("DOMContentLoaded",init);
})();
