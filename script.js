/* ============================================================
   GIFTIFY — Storefront interactions
   ============================================================ */
(function(){
"use strict";

/* ---------- Product data (real Giftify catalogue) ---------- */
const PRODUCTS = [
  {t:"To My Soulmate — Alluring Beauty Necklace", img:"assets/products/necklace-soulmate.jpg", now:61, was:122, rate:4.9, rev:412, stock:7, badge:"Best Seller"},
  {t:'Engraved Men’s Watch — "We’ve Got Your Six"', img:"assets/products/watch-mens.jpg", now:71, was:142, rate:5.0, rev:318, stock:5, badge:"50% Off"},
  {t:"Sherpa Fleece Blanket for Daughter", img:"assets/products/blanket-daughter.jpg", now:46, was:66, rate:4.8, rev:207, stock:12, badge:"Trending"},
  {t:"To My Wife — Leather Journal", img:"assets/products/journal-wife.jpg", now:31, was:61, rate:4.9, rev:156, stock:9, badge:"50% Off"},
  {t:"Love Knot Necklace — The Perfect Gift for Her", img:"assets/products/necklace-loveknot.jpg", now:61, was:122, rate:4.9, rev:289, stock:6, badge:"Best Seller"},
  {t:"Grandpaw — Ceramic Mug", img:"assets/products/mug-grandpaw.jpg", now:16, was:36, rate:4.7, rev:143, stock:15, badge:"56% Off"},
  {t:"Titanium Steel Retro Dragon Ring", img:"assets/products/ring-dragon.jpg", now:37, was:58, rate:4.8, rev:98, stock:8, badge:"New"},
  {t:"To My Son — Black Leather Wallet", img:"assets/products/wallet-son.jpg", now:71, was:142, rate:5.0, rev:176, stock:4, badge:"50% Off"},
  {t:"I Am So Grateful — Coral Fleece Blanket", img:"assets/products/blanket-grateful.jpg", now:36, was:56, rate:4.8, rev:121, stock:11, badge:"Trending"},
  {t:"To My Daughter Old Lion — Acrylic Keepsake", img:"assets/products/acrylic-daughter.jpg", now:41, was:61, rate:4.9, rev:134, stock:10, badge:"Loved"},
  {t:"Straighten Your Crown — Eternal Hope Necklace", img:"assets/products/necklace-eternalhope.jpg", now:61, was:122, rate:4.9, rev:201, stock:7, badge:"Best Seller"},
  {t:"Engraved Groomsman Watch — Wedding Gift", img:"assets/products/watch-groomsman.jpg", now:71, was:142, rate:5.0, rev:167, stock:5, badge:"50% Off"}
];

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const money = n => "$" + n;

/* ---------- Render product cards ---------- */
const grid = $("#productGrid");
if(grid){
  grid.innerHTML = PRODUCTS.map((p,i)=>{
    const save = Math.round((1 - p.now/p.was)*100);
    const stockPct = Math.min(100, Math.max(12, 100 - p.stock*6));
    const heart = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.5A3.7 3.7 0 0 1 12 8a3.7 3.7 0 0 1 7 2.5C19 15.4 12 20 12 20z"/></svg>';
    return `<article class="card reveal" style="transition-delay:${(i%4)*70}ms">
      <div class="card__media">
        <span class="card__badge">${p.badge}</span>
        <button class="card__wish" aria-label="Add to wishlist">${heart}</button>
        <img src="${p.img}" alt="${p.t}" loading="lazy">
        <div class="card__quick"><button class="btn btn--gold btn--block" data-add="${i}">Add to Bag · ${money(p.now)}</button></div>
      </div>
      <div class="card__body">
        <div class="card__rate"><span class="stars">★★★★★</span> ${p.rate} (${p.rev})</div>
        <h3 class="card__title">${p.t}</h3>
        <div class="card__price">
          <span class="card__now">${money(p.now)}</span>
          <span class="card__was">${money(p.was)}</span>
          <span class="card__save">-${save}%</span>
        </div>
        <div class="card__stock">
          <div class="card__stock-bar"><div class="card__stock-fill" style="width:${stockPct}%"></div></div>
          <div class="card__stock-txt">🔥 Only ${p.stock} left in stock</div>
        </div>
      </div>
    </article>`;
  }).join("");
}

/* ---------- Cart ---------- */
const cart = [];
const cartCount = $("#cartCount");
const drawer = $("#drawer"), drawerScrim = $("#drawerScrim");
const drawerBody = $("#drawerBody"), drawerTotal = $("#drawerTotal"), drawerShip = $("#drawerShip");
const shipbar = $("#shipbar"), shipbarText = $("#shipbarText"), shipbarFill = $("#shipbarFill");
const FREE_SHIP = 70;

function openDrawer(){drawer.classList.add("open");drawerScrim.classList.add("open");document.body.style.overflow="hidden";}
function closeDrawer(){drawer.classList.remove("open");drawerScrim.classList.remove("open");document.body.style.overflow="";}
$("#cartBtn").addEventListener("click",openDrawer);
$("#drawerClose").addEventListener("click",closeDrawer);
drawerScrim.addEventListener("click",closeDrawer);

function renderCart(){
  const qty = cart.reduce((a,c)=>a+c.qty,0);
  cartCount.textContent = qty;
  cartCount.style.display = qty ? "grid" : "none";
  const total = cart.reduce((a,c)=>a+c.now*c.qty,0);
  if(!cart.length){
    drawerBody.innerHTML = `<div class="drawer__empty"><p>Your gift bag is empty.</p><p style="margin-top:.5rem;font-size:.85rem">Add something they'll treasure.</p></div>`;
  } else {
    drawerBody.innerHTML = cart.map((c,idx)=>`<div class="drawer__item">
      <img src="${c.img}" alt="${c.t}">
      <div><h4>${c.t}</h4><div class="di-price">${money(c.now)} × ${c.qty}</div>
      <button class="di-remove" data-rm="${idx}">Remove</button></div></div>`).join("");
  }
  drawerTotal.textContent = money(total);
  const away = FREE_SHIP - total;
  drawerShip.textContent = total>0 ? (away>0 ? `Add ${money(away)} more for FREE shipping 🚚` : "🎉 You've unlocked FREE shipping!") : "";
  updateShipBar(total);
}

grid && grid.addEventListener("click",e=>{
  const add = e.target.closest("[data-add]");
  if(add){
    const p = PRODUCTS[+add.dataset.add];
    const ex = cart.find(c=>c.t===p.t);
    if(ex) ex.qty++; else cart.push({...p,qty:1});
    renderCart(); openDrawer();
  }
});
drawerBody.addEventListener("click",e=>{
  const rm = e.target.closest("[data-rm]");
  if(rm){cart.splice(+rm.dataset.rm,1);renderCart();}
});
renderCart();

/* ---------- Free shipping floating bar ---------- */
function updateShipBar(total){
  if(total<=0){shipbar.classList.remove("show");return;}
  shipbar.classList.add("show");
  const pct = Math.min(100, total/FREE_SHIP*100);
  shipbarFill.style.width = pct+"%";
  const away = FREE_SHIP-total;
  shipbarText.innerHTML = away>0
    ? `You're <strong>${money(away)}</strong> away from <strong>free shipping!</strong>`
    : `🎉 <strong>Free shipping unlocked!</strong>`;
}

/* ---------- Countdown (offer band) — resets to ~2 days rolling ---------- */
function getDeadline(){
  const key="giftify_deadline";
  let d = localStorage.getItem(key);
  const now = Date.now();
  if(!d || +d < now){ d = now + (47*3600+ 22*60)*1000; localStorage.setItem(key,d); }
  return +d;
}
const deadline = getDeadline();
const cdD=$("#cdDays"),cdH=$("#cdHours"),cdM=$("#cdMins"),cdS=$("#cdSecs"),announceTimer=$("#announceTimer");
function pad(n){return String(n).padStart(2,"0");}
function tick(){
  let diff = Math.max(0, deadline - Date.now());
  const s = Math.floor(diff/1000);
  const days=Math.floor(s/86400), hrs=Math.floor(s%86400/3600), mins=Math.floor(s%3600/60), secs=s%60;
  if(cdD){cdD.textContent=pad(days);cdH.textContent=pad(hrs);cdM.textContent=pad(mins);cdS.textContent=pad(secs);}
  if(announceTimer)announceTimer.textContent=`${pad(days*24+hrs)}:${pad(mins)}:${pad(secs)}`;
}
tick(); setInterval(tick,1000);

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver((ents)=>{
  ents.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target);} });
},{threshold:.12,rootMargin:"0px 0px -40px 0px"});
$$(".reveal").forEach(el=>io.observe(el));

/* ---------- Header solid on scroll + back to top ---------- */
const header=$("#header"), toTop=$("#toTop");
window.addEventListener("scroll",()=>{
  const y=window.scrollY;
  header.classList.toggle("header--solid", y>40);
  toTop.classList.toggle("show", y>600);
},{passive:true});
toTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));

/* ---------- Mobile nav ---------- */
const nav=$("#nav"), burger=$("#burger"), navScrim=$("#navScrim");
function toggleNav(open){nav.classList.toggle("open",open);navScrim.classList.toggle("open",open);}
burger.addEventListener("click",()=>toggleNav(!nav.classList.contains("open")));
navScrim.addEventListener("click",()=>toggleNav(false));
nav.addEventListener("click",e=>{if(e.target.tagName==="A")toggleNav(false);});

/* ---------- Newsletter ---------- */
const nf=$("#newsletterForm"), ne=$("#newsletterEmail"), nn=$("#newsletterNote");
nf && nf.addEventListener("submit",e=>{
  e.preventDefault();
  const v=ne.value.trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){nn.textContent="Please enter a valid email address.";nn.style.color="#e0c078";return;}
  nf.innerHTML=`<p style="font-family:var(--ff-serif);font-size:1.5rem;color:#e0c078">🎁 You're in! Check your inbox for your 10% code.</p>`;
});

/* ---------- Social proof toasts ---------- */
const toast=$("#toast"), toastImg=$("#toastImg"), toastText=$("#toastText"), toastTime=$("#toastTime");
const cities=["New York","London","Los Angeles","Toronto","Sydney","Chicago","Austin","Dublin","Manchester","Seattle","Denver","Miami"];
const names=["Emma","James","Olivia","Noah","Sophia","Liam","Ava","Ethan","Isabella","Mason","Mia","Lucas"];
let toastIdx=0;
function showToast(){
  const p=PRODUCTS[Math.floor(Math.random()*PRODUCTS.length)];
  const city=cities[Math.floor(Math.random()*cities.length)];
  const nm=names[Math.floor(Math.random()*names.length)];
  const mins=Math.floor(Math.random()*28)+2;
  toastImg.src=p.img;
  toastText.innerHTML=`<strong>${nm} in ${city}</strong> just bought<br>${p.t.split("—")[0].trim()}`;
  toastTime.textContent=`${mins} minutes ago · ✓ Verified`;
  toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),5000);
}
setTimeout(function loop(){ showToast(); setTimeout(loop, 11000+Math.random()*6000); }, 4500);

})();
