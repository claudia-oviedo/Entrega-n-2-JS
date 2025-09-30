/**
* Simulador DOM — Tienda de Trajes de Baño
* Reemplaza prompts/alerts por formularios, botones y mensajes en el DOM.
* Persiste: nombre del cliente + carrito en LocalStorage.
*/
import { Storage } from "./storage.js";

const IVA = 0.19;

let cliente = Storage.get ("cliente", "");

/**@type {Array<{id:number, nombre:string, valor:number, tallas:string[]}>} */

let catalogo = Storage.get("catalogo", [
 { id: 1, nombre: "Bikini Río", valor: 21990, tallas: ["s","m","l","xl"] },
 { id: 2, nombre: "Trikini Amazona", valor: 28990, tallas: ["s","m","l","xl"] },
 { id: 3, nombre: "Entero Océano", valor: 35990, tallas: ["s","m","l","xl"] },
 ]);

 /** @type {Array<{id:number, nombre:string, talla:string, valor:number, 
cantidad:number}>} */
 let carrito = Storage.get("carrito", []);

  // ===== Helpers =====
 const $ = (s) => document.querySelector(s);
 const formatCLP = (n) => new Intl.NumberFormat("es-CL").format(n);
 const saveState = () => {
 Storage.set("cliente", cliente);
 Storage.set("catalogo", catalogo);
 Storage.set("carrito", carrito);
 };
// ===== Elementos =====
const clientForm = $("#clientForm");
const clientNameInput = $("#clientName");
const clientMsg = $("#clientMsg");

const productList = $("#productList");
const searchInput = $("#searchInput");
const sortSelect = $("#sortSelect");

const cartList = $("#cartList");
const cartItemsEl = $("#cartItems");
const cartSubtotalEl = $("#cartSubtotal");
const cartTaxEl = $("#cartTax");
const cartTotalEl = $("#cartTotal");
const clearCartBtn = $("#clearCartBtn");
const checkoutBtn = $("#checkoutBtn");
const cartMsg = $("#cartMsg");

const addProductForm = $("#addProductForm");
const formMsg = $("#formMsg");

// ===== Render =====
function renderProducts(list = catalogo) {
  productList.innerHTML = list.map(p => {
    const tallas = p.tallas.map(t => `<option value="${t}">${t.toUpperCase()}</option>`).join("");
    return `
     <li class="card" data-id="${p.id}">
     <h3>${p.nombre}</h3>
     <p class="price">$${formatCLP(p.valor)} CLP</p>
     <label>Selecciona talla
       <select class="sel-talla">${tallas}</select>
     </label>
     <div class="actions">
        <button data-action="add">Agregar</button>
      </div>
    </li>`;
}).join("");
}
function renderCart() {
  if (carrito.length === 0) {
    cartList.innerHTML = `<li>Tu carrito está vacío.</li>`;
} else {
  cartList.innerHTML = carrito.map(item => `
    <li data-id="${item.id}" data-talla="${item.talla}">
        <div>
          <strong>${item.nombre}</strong> — Talla ${item.talla.toUpperCase()}<br>
          $${formatCLP(item.valor)} c/u
        </div>
        <div class="qty">
          <label for="qty-${item.id}-${item.talla}">Cant.</label>
          <input id="qty-${item.id}-${item.talla}" class="qty-input" type="number" min="1" step="1" value="${item.cantidad}" />
          <button class="remove" data-action="remove">Quitar</button>
        </div>
    </li>
  `).join("");
}
const { items, subtotal, impuesto, total } = calcularTotales();
cartItemsEl.textContent = String(items);
cartSubtotalEl.textContent = formatCLP(subtotal);
cartTaxEl.textContent = formatCLP(impuesto);
cartTotalEl.textContent = formatCLP(total);
}

// ===== Lógica =====
function filtrarYOrdenar() {
  const q = searchInput.value.trim().toLowerCase();
  let list = catalogo.filter(p => p.nombre.toLowerCase().includes(q));
  switch (sortSelect.value) {
    case "price-asc": list.sort((a,b)=>a.valor-b.valor); break;
    case "price-desc": list.sort((a,b)=>b.valor-a.valor); break;
    case "name-asc": list.sort((a,b)=>a.nombre.localeCompare(b.nombre)); break;
    case "name-desc": list.sort((a,b)=>b.nombre.localeCompare(a.nombre)); break;
    default: break;
}
 renderProducts(list);
}


function agregarAlCarrito(id, talla) {
  const p = catalogo.find(x=>x.id===id);
  if (!p) return;
  const key = carrito.findIndex(i=>i.id===id && i.talla===talla);
  if (key>-1) carrito[key].cantidad += 1;
  else carrito.push({ id: p.id, nombre: p.nombre, talla, valor: p.valor, cantidad: 1 });
  saveState();
  renderCart();
  cartMsg.textContent = `Agregado 1 x ${p.nombre} (talla ${talla.toUpperCase()}).`;
}


function eliminarDelCarrito(id, talla) {
  const idx = carrito.findIndex(i=>i.id===id && i.talla===talla);
  if (idx>-1) {
    const it = carrito[idx];
    carrito.splice(idx, 1);
    saveState();
    renderCart();
    cartMsg.textContent = `Eliminado ${it.nombre} (talla ${talla.toUpperCase()}).`;
  }
}
function actualizarCantidad(id, talla, nuevaCantidad) {
  const it = carrito.find(i=>i.id===id && i.talla===talla);
  if (!it) return;
  const n = Number(nuevaCantidad);
  if (!Number.isInteger(n) || n<1) return;
  it.cantidad = n;
  saveState();
  renderCart();
}

function calcularTotales() {
  let items = 0, subtotal = 0;
  for (const it of carrito) {
    items += it.cantidad;
    subtotal += it.valor * it.cantidad;
}
  const impuesto = Math.round(subtotal * IVA);
  const total = subtotal + impuesto;
  return { items, subtotal, impuesto, total };
}
function checkout() {
  if (!cliente) {
    cartMsg.textContent = "Por favor ingresa tu nombre antes de continuar.";
    return;
}
  if (carrito.length===0) {
    cartMsg.textContent = "Tu carrito está vacío.";
    return;
}
  const { subtotal, impuesto, total } = calcularTotales();
  cartMsg.textContent = `Gracias por tu compra, ${cliente}. Subtotal $${formatCLP(subtotal)}, IVA $${formatCLP(impuesto)}, TOTAL $${formatCLP(total)}.`;
  carrito = [];
  saveState();
  renderCart();
}

// ===== Eventos =====
clientForm.addEventListener("submit", (e)=>{
  e.preventDefault();
  const v = clientNameInput.value.trim();
  if (v.length<2) {
    clientMsg.textContent = "Nombre muy corto.";
    return;
}
  cliente = v;
  saveState();
  clientMsg.textContent = `¡Hola, ${cliente}!`;
});


productList.addEventListener("click", (e)=>{
  const btn = e.target.closest("button[data-action='add']");
  if (!btn) return;
  const card = e.target.closest(".card");
  const id = Number(card.dataset.id);
  const talla = card.querySelector(".sel-talla").value;
  agregarAlCarrito(id, talla);
});

searchInput.addEventListener("input", filtrarYOrdenar);
sortSelect.addEventListener("change", filtrarYOrdenar);

cartList.addEventListener("input", (e)=>{
  const input = e.target.closest(".qty-input");
  if (!input) return;
  const li = e.target.closest("li[data-id]");
  const id = Number(li.dataset.id);
  const talla = li.dataset.talla;
  actualizarCantidad(id, talla, input.value);
});

cartList.addEventListener("click", (e)=>{
  const btn = e.target.closest("button[data-action='remove']");
  if (!btn) return;
  const li = e.target.closest("li[data-id]");
  eliminarDelCarrito(Number(li.dataset.id), li.dataset.talla);
});

clearCartBtn.addEventListener("click", ()=>{
  carrito = [];
  saveState();
  renderCart();
  cartMsg.textContent = "Carrito vaciado.";
});

checkoutBtn.addEventListener("click", checkout);

addProductForm.addEventListener("submit", (e)=>{
  e.preventDefault();
  const name = addProductForm.name.value.trim();
  const price = Number(addProductForm.price.value);
  const sizes = addProductForm.sizes.value.split(",").map(s=>s.trim().toLowerCase()).filter(Boolean);
  if (name.length<2 || !Number.isFinite(price) || price<1 || sizes.length===0) {
    formMsg.textContent = "Verifica los campos.";
    return;
}
  const newId = (catalogo.at(-1)?.id ?? 0) + 1;
  catalogo.push({ id:newId, nombre:name, valor:Math.round(price), tallas:sizes });
  saveState();
  addProductForm.reset();
  formMsg.textContent = `Producto \"${name}\" agregado.`;
  filtrarYOrdenar();
});

// ===== Init =====
function init() {
  if (cliente) {
    clientNameInput.value = cliente;
    clientMsg.textContent = `¡Hola, ${cliente}!`;
 }
 filtrarYOrdenar();
 renderCart();
}
init();


