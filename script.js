/* =========================================================
   VELOURS — script.js (JavaScript vanilla)
   1. Données  2. Utilitaires  3. Catalogue & filtres  4. Slider
   5. Panier   6. Modale/galerie  7. Quiz  8. Formulaires
   9. Navigation, scroll, effets
   ========================================================= */

/* ---------- 1. DONNÉES ---------- */
const PRODUCTS = [
  { id: 1,  name: "Iris Nocturne",   cat: "Femme", fam: "Floral",   price: 120, color: "#B58AD6", notes: "Iris, poudre, musc blanc" },
  { id: 2,  name: "Cèdre Fumé",      cat: "Homme", fam: "Boisé",    price: 135, color: "#A9744F", notes: "Cèdre, vétiver, tabac blond" },
  { id: 3,  name: "Mer de Citron",   cat: "Mixte", fam: "Frais",    price: 85,  color: "#E8D86A", notes: "Citron de Sicile, sel marin, néroli" },
  { id: 4,  name: "Ambre Sauvage",   cat: "Mixte", fam: "Oriental", price: 160, color: "#D9923F", notes: "Ambre, vanille, benjoin" },
  { id: 5,  name: "Pivoine Glacée",  cat: "Femme", fam: "Floral",   price: 95,  color: "#F0709F", notes: "Pivoine, litchi, thé blanc" },
  { id: 6,  name: "Encre & Cuir",    cat: "Homme", fam: "Oriental", price: 175, color: "#5B4A66", notes: "Cuir, encens, patchouli" },
  { id: 7,  name: "Rosée Verte",     cat: "Mixte", fam: "Frais",    price: 70,  color: "#6CC48C", notes: "Thé vert, menthe, figuier" },
  { id: 8,  name: "Santal Doré",     cat: "Mixte", fam: "Boisé",    price: 145, color: "#E2B873", notes: "Santal, cardamome, miel" },
  { id: 9,  name: "Jasmin Minuit",   cat: "Femme", fam: "Floral",   price: 110, color: "#C9A7E8", notes: "Jasmin sambac, tubéreuse, ylang" },
  { id: 10, name: "Oud Velours",     cat: "Homme", fam: "Oriental", price: 195, color: "#7A2E4B", notes: "Oud, rose, safran" },
  { id: 11, name: "Brise d’Agrumes", cat: "Homme", fam: "Frais",    price: 65,  color: "#6FB8E0", notes: "Bergamote, gingembre, musc" },
  { id: 12, name: "Forêt Humide",    cat: "Femme", fam: "Boisé",    price: 125, color: "#5F9C7A", notes: "Mousse de chêne, sapin, violette" }
];
const FEATURED = [1, 4, 8, 10, 5];
const QUIZ = [
  { q: "Un samedi idéal, c’est…", a: [["Un marché aux fleurs", "Floral"], ["Une randonnée en forêt", "Boisé"], ["Une plage au lever du jour", "Frais"], ["Un dîner aux chandelles", "Oriental"]] },
  { q: "Votre matière préférée ?", a: [["La soie", "Floral"], ["Le bois brut", "Boisé"], ["Le lin", "Frais"], ["Le velours", "Oriental"]] },
  { q: "Votre sillage doit être…", a: [["Délicat et poudré", "Floral"], ["Profond et chaleureux", "Boisé"], ["Léger et vif", "Frais"], ["Intense et mémorable", "Oriental"]] }
];

/* ---------- 2. UTILITAIRES ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = n => n.toFixed(0) + " €";
const byId = id => PRODUCTS.find(p => p.id === id);

/** Dessine un flacon en SVG ; `view` change la composition (0 : face, 1 : détail doré, 2 : ombre). */
function bottle(color, view = 0) {
  const cap = view === 1 ? "#D9B26F" : "#2B2233";
  const id = `g${view}${color.slice(1)}`;
  const shadow = view === 2 ? `<ellipse cx="60" cy="168" rx="46" ry="6" fill="#000" opacity=".25"/>` : "";
  return `<svg viewBox="0 0 120 180" role="img" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${color}" stop-opacity=".95"/><stop offset="1" stop-color="${color}" stop-opacity=".5"/></linearGradient></defs>
    ${shadow}
    <rect x="50" y="8" width="20" height="26" rx="4" fill="${cap}"/>
    <rect x="54" y="32" width="12" height="12" fill="#999" opacity=".6"/>
    <rect x="18" y="44" width="84" height="120" rx="18" fill="url(#${id})" stroke="rgba(43,34,51,.35)"/>
    <rect x="34" y="82" width="52" height="42" rx="4" fill="#fff" opacity=".9"/>
    <rect x="42" y="94" width="36" height="3" fill="#2B2233" opacity=".7"/><rect x="48" y="104" width="24" height="3" fill="#2B2233" opacity=".4"/>
    <path d="M28 56 q4 30 0 90" stroke="#fff" stroke-opacity=".7" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/** Nom de fichier d’une photo : « Iris Nocturne » -> images/iris-nocturne.jpg (vues 2 et 3 : -2, -3). */
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/* Photos de parfums libres de droits (licence Unsplash). Chaque produit en reçoit 3 (carte + 2 vues de la fiche). */
const UNSPLASH = ["j1vg92xdoX4", "-j6LLsAehUo", "fNl-G7mbRqQ", "DoXaiQ__JEI", "eEHpQu2lzN8", "P7z5i8iBUVE", "D1P-vxlB_K0", "-3xCJnzpdTY"];
const remote = (n) => `https://unsplash.com/photos/${UNSPLASH[n % UNSPLASH.length]}/download?w=700`;

/**
 * Affiche une photo pour un parfum. Ordre d’essai : 1) votre fichier local images/<nom>.jpg,
 * 2) la photo Unsplash, 3) le flacon SVG dessiné (toujours présent en dessous).
 */
function pic(p, view = 0) {
  const local = `images/${slug(p.name)}${view ? "-" + (view + 1) : ""}.jpg`;
  const n = (p.id || 5) + view * 3; // décalage pour varier les vues
  return `<span class="pic">${bottle(p.color, view)}<img src="${local}" data-r="${remote(n)}" alt="${p.name}" loading="lazy"
    onerror="if(this.dataset.r){this.src=this.dataset.r;delete this.dataset.r}else{this.remove()}"></span>`;
}

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

/* ---------- 3. CATALOGUE & FILTRES ---------- */
function cardHTML(p) {
  return `<article class="card glass" data-id="${p.id}" style="--c:${p.color}">
    <button class="thumb" data-view="${p.id}" aria-label="Voir ${p.name}">${pic(p)}</button>
    <h3>${p.name}</h3>
    <p class="meta">${p.cat} · ${p.fam}</p>
    <div class="card-foot"><span class="price">${money(p.price)}</span>
      <button class="btn small" data-add="${p.id}">Ajouter</button></div>
  </article>`;
}

function renderGrid() {
  const q = $("#search").value.trim().toLowerCase();
  const cat = $("#fCat").value, fam = $("#fFam").value, max = +$("#fPrice").value;
  $("#priceOut").textContent = max;

  const list = PRODUCTS.filter(p =>
    (!cat || p.cat === cat) && (!fam || p.fam === fam) && p.price <= max &&
    (!q || (p.name + " " + p.notes).toLowerCase().includes(q)));

  $("#grid").innerHTML = list.length
    ? list.map(cardHTML).join("")
    : `<p class="empty">Aucun parfum ne correspond. Élargissez le prix ou réinitialisez les filtres.</p>`;
  $$("#grid .card").forEach((c, i) => c.style.setProperty("--i", i)); // entrée en cascade
  $("#resultInfo").textContent = `${list.length} parfum${list.length > 1 ? "s" : ""} affiché${list.length > 1 ? "s" : ""}`;
}

["input", "change"].forEach(ev => $("#filters").addEventListener(ev, renderGrid));
$("#filters").addEventListener("reset", () => setTimeout(renderGrid));

/* Délégation d’événements : ajout au panier et ouverture de la fiche (grille + slider) */
document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]"), view = e.target.closest("[data-view]");
  if (add) addToCart(+add.dataset.add);
  if (view) openModal(+view.dataset.view);
});

/* ---------- 4. SLIDER ---------- */
function renderSlider() {
  $("#slider").innerHTML = FEATURED.map(id => cardHTML(byId(id))).join("");
}
const slide = dir => $("#slider").scrollBy({ left: dir * 300, behavior: "smooth" });
$("#prev").onclick = () => slide(-1);
$("#next").onclick = () => slide(1);
$("#slider").addEventListener("keydown", e => {
  if (e.key === "ArrowRight") slide(1);
  if (e.key === "ArrowLeft") slide(-1);
});

/* ---------- 5. PANIER (sauvegardé dans localStorage) ---------- */
let cart = {}; // { idProduit: quantité }
try { cart = JSON.parse(localStorage.getItem("velours-cart")) || {}; } catch { cart = {}; }

function saveCart() {
  try { localStorage.setItem("velours-cart", JSON.stringify(cart)); } catch { /* stockage indisponible */ }
  renderCart();
}
function addToCart(id) { cart[id] = (cart[id] || 0) + 1; saveCart(); toast(`${byId(id).name} ajouté au panier`); }
function setQty(id, qty) { if (qty <= 0) delete cart[id]; else cart[id] = qty; saveCart(); }

function renderCart() {
  const ids = Object.keys(cart).map(Number).filter(byId);
  let total = 0, count = 0;
  $("#cartItems").innerHTML = ids.length ? ids.map(id => {
    const p = byId(id), q = cart[id]; total += p.price * q; count += q;
    return `<div class="line">${pic(p)}
      <div><strong>${p.name}</strong>
        <div class="qty"><button data-dec="${id}" aria-label="Diminuer">−</button><span>${q}</span><button data-inc="${id}" aria-label="Augmenter">+</button></div></div>
      <div><div class="price">${money(p.price * q)}</div><button class="rm" data-rm="${id}" aria-label="Retirer ${p.name}">&times;</button></div>
    </div>`;
  }).join("") : `<p class="empty">Votre panier est vide. Ajoutez un parfum depuis la collection.</p>`;
  $("#cartTotal").textContent = money(total);
  const badge = $("#cartCount");
  badge.textContent = count;
  badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump"); // petit rebond
}

$("#cartItems").addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.inc) setQty(+t.dataset.inc, cart[t.dataset.inc] + 1);
  if (t.dataset.dec) setQty(+t.dataset.dec, cart[t.dataset.dec] - 1);
  if (t.dataset.rm) setQty(+t.dataset.rm, 0);
});
$("#clearCart").onclick = () => { cart = {}; saveCart(); };
$("#checkout").onclick = () => {
  if (!Object.keys(cart).length) return toast("Ajoutez d’abord un parfum");
  cart = {}; saveCart(); closeAll(); toast("Merci ! Commande enregistrée (démo)");
};

const overlay = $("#overlay");
function openCart() { $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false"); overlay.classList.add("show"); }
function closeAll() {
  $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true");
  $("#modal").classList.remove("open"); $("#modal").setAttribute("aria-hidden", "true");
  overlay.classList.remove("show");
}
$("#cartOpen").onclick = openCart;
$("#cartClose").onclick = closeAll;
overlay.onclick = closeAll;
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });

/* ---------- 6. MODALE & GALERIE ---------- */
let current = null;
function showView(i) {
  $("#gMain").innerHTML = pic(current, i);
  $$("#gDots button").forEach((b, n) => b.classList.toggle("on", n === i));
}
function openModal(id) {
  current = byId(id);
  $("#mTitle").textContent = current.name;
  $("#mMeta").textContent = `${current.cat} · ${current.fam}`;
  $("#mNotes").textContent = "Notes : " + current.notes + ".";
  $("#mPrice").textContent = money(current.price);
  $("#gDots").innerHTML = [0, 1, 2].map(n => `<button aria-label="Vue ${n + 1}"></button>`).join("");
  $$("#gDots button").forEach((b, n) => b.onclick = () => showView(n));
  showView(0);
  $("#modal").classList.add("open"); $("#modal").setAttribute("aria-hidden", "false");
}
$("#mAdd").onclick = () => addToCart(current.id);
$("#modalClose").onclick = closeAll;
$("#modal").addEventListener("click", e => { if (e.target.id === "modal") closeAll(); });

/* ---------- 7. QUIZ DE DÉCOUVERTE ---------- */
let step = 0, scores = {};
function renderQuiz() {
  const box = $("#quizBody");
  if (step >= QUIZ.length) {
    const fam = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
    const picks = PRODUCTS.filter(p => p.fam === fam).slice(0, 3);
    box.innerHTML = `<p>Votre famille olfactive : <strong>${fam}</strong>. Nos trois choix pour vous :</p>
      <div class="grid" style="margin:1rem 0">${picks.map(cardHTML).join("")}</div>
      <button class="btn ghost small" id="quizFilter">Voir toute la famille ${fam}</button>
      <button class="btn ghost small" id="quizRestart">Recommencer</button>`;
    $("#quizFilter").onclick = () => { $("#fFam").value = fam; renderGrid(); location.hash = "collection"; };
    $("#quizRestart").onclick = () => { step = 0; scores = {}; renderQuiz(); };
    return;
  }
  const { q, a } = QUIZ[step];
  box.innerHTML = `<div class="q-progress"><i style="width:${(step / QUIZ.length) * 100}%"></i></div>
    <h3>${q}</h3><div class="q-opts">${a.map(([t, f]) => `<button data-fam="${f}">${t}</button>`).join("")}</div>`;
  $$(".q-opts button", box).forEach(b => b.onclick = () => {
    scores[b.dataset.fam] = (scores[b.dataset.fam] || 0) + 1; step++; renderQuiz();
  });
}

/* ---------- 8. VALIDATION DES FORMULAIRES ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RULES = {
  name:    v => v.trim().length >= 2 || "Entrez votre nom (2 caractères minimum).",
  email:   v => EMAIL_RE.test(v.trim()) || "Entrez une adresse e-mail valide, par exemple nom@exemple.com.",
  message: v => v.trim().length >= 10 || "Votre message doit faire au moins 10 caractères."
};
function validateForm(form, okMsg) {
  let valid = true;
  $$("input, textarea", form).forEach(f => {
    const res = RULES[f.name](f.value);
    f.classList.toggle("invalid", res !== true);
    $(".error", f.parentElement).textContent = res === true ? "" : res;
    if (res !== true) valid = false;
  });
  $(".ok", form).textContent = valid ? okMsg : "";
  if (valid) form.reset();
}
[["#newsletterForm", "Merci, vous êtes inscrit(e)."], ["#contactForm", "Message envoyé. Nous répondons sous 48 h."]]
  .forEach(([sel, msg]) => $(sel).addEventListener("submit", e => { e.preventDefault(); validateForm(e.target, msg); }));

/* ---------- 9. NAVIGATION, SCROLL, EFFETS ---------- */
const burger = $("#burger"), nav = $("#nav");
burger.onclick = () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
};
nav.addEventListener("click", e => { if (e.target.matches("a")) { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });

window.addEventListener("scroll", () => $("#header").classList.toggle("scrolled", scrollY > 20), { passive: true });

/* Apparition au scroll (Intersection Observer) */
const revealObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add("visible"); revealObs.unobserve(en.target); }
}), { threshold: .15 });
$$(".reveal").forEach(el => revealObs.observe(el));

/* Lien actif dans le menu selon la section visible */
const linkObs = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) $$(".nav a").forEach(a => a.classList.toggle("active", a.hash === "#" + en.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => linkObs.observe(s));

/* Halo lumineux qui suit la souris */
const glow = $(".glow");
window.addEventListener("pointermove", e => {
  glow.style.opacity = 1;
  glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px";
}, { passive: true });

/* Inclinaison 3D des cartes selon la souris */
document.addEventListener("pointermove", e => {
  const c = e.target.closest(".card");
  if (!c || matchMedia("(hover: none)").matches) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  c.style.transform = `perspective(700px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateY(-6px)`;
});
document.addEventListener("pointerout", e => { const c = e.target.closest(".card"); if (c) c.style.transform = ""; });

/* ---------- INITIALISATION ---------- */
$("#heroArt").innerHTML = pic({ name: "Velours", color: "#D93C7A" });
renderGrid(); renderSlider(); renderCart(); renderQuiz();
