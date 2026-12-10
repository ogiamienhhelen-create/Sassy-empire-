const WHATSAPP_NUMBER = '2349075858463';
const ADMIN_PIN = '1234';
const STORAGE_KEYS = {
  PRODUCTS: 'bambis_signature_products_v1',
  CART: 'bambis_signature_cart_v1',
};

const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Blush Silk Scarf',
    price: 9500,
    category: 'Featured',
    description: 'Lightweight satin finish for effortless styling on campus or nights out.',
    image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-2',
    name: 'Rose Gold Layered Necklace',
    price: 14000,
    category: 'Featured',
    description: 'Dainty tarnish-resistant chain crafted for everyday layering.',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-3',
    name: 'Velvet Cloud Pouch',
    price: 11500,
    category: 'New Arrivals',
    description: 'Plush compact zip bag for beauty essentials, glosses, and small items.',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'prod-4',
    name: 'Vanilla Rose Body Mist',
    price: 8500,
    category: 'New Arrivals',
    description: 'Warm floral mist with a soft, lingering sweet finish.',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
  },
];

let products = loadProducts();
let cart = loadCart();
let activeCategory = 'All';
let isAdminUnlocked = false;

function loadProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load products:', err);
  }
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
  return [...DEFAULT_PRODUCTS];
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CART);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load cart:', err);
  }
  return [];
}

function saveCart() {
  localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

function formatNaira(amount) {
  return '₦' + Number(amount || 0).toLocaleString('en-NG');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  const icon = type === 'error' ? 'fa-circle-exclamation text-roseGlow' : 'fa-circle-check text-emerald-400';

  toast.className = 'liquid-glass px-4 py-3 rounded-2xl text-xs text-cream flex items-center gap-2.5 shadow-xl border border-blush/30';
  toast.innerHTML = `<i class="fa-solid ${icon} text-sm"></i><span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = String(text ?? '');
  return div.innerHTML;
}

function setCategoryFilter(category) {
  activeCategory = category;
  document.querySelectorAll('.cat-tab').forEach((btn) => {
    const isSelected = btn.dataset.cat === category;
    btn.className = isSelected
      ? 'cat-tab px-4 py-2 rounded-2xl text-xs sm:text-sm font-medium transition whitespace-nowrap bg-blush text-obsidian shadow-md'
      : 'cat-tab px-4 py-2 rounded-2xl text-xs sm:text-sm font-medium transition whitespace-nowrap bg-cream/5 text-cream/80 hover:bg-cream/10 border border-cream/15';
  });
  renderProducts();
}

function resetFilters() {
  activeCategory = 'All';
  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.value = '';
  setCategoryFilter('All');
}

function renderProducts() {
  const grid = document.getElementById('product-grid');
  const emptyState = document.getElementById('empty-catalog');
  const query = (document.getElementById('search-input')?.value || '').trim().toLowerCase();

  const filtered = products.filter((item) => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      (item.description || '').toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  if (filtered.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');
  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="liquid-glass-card rounded-3xl overflow-hidden flex flex-col">
        <div class="relative aspect-[4/4] bg-obsidian/60 overflow-hidden">
          <img
            src="${escapeHtml(item.image || DEFAULT_PRODUCTS[0].image)}"
            alt="${escapeHtml(item.name)}"
            class="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            onerror="this.src='${DEFAULT_PRODUCTS[0].image}'"
          />
          <span class="absolute top-3 left-3 px-3 py-1 rounded-full bg-obsidian/75 backdrop-blur-md border border-blush/25 text-[11px] font-medium text-blush">
            ${escapeHtml(item.category || 'Featured')}
          </span>
        </div>

        <div class="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div class="flex items-start justify-between gap-2 mb-1.5">
              <h3 class="font-serif text-xl font-semibold text-cream leading-snug">${escapeHtml(item.name)}</h3>
              <span class="font-semibold text-sm text-blush whitespace-nowrap">${formatNaira(item.price)}</span>
            </div>
            <p class="text-xs text-cream/65 line-clamp-2 leading-relaxed">
              ${escapeHtml(item.description || 'Signature piece from Bambi’s collection.')}
            </p>
          </div>

          <button
            onclick="addToCart('${item.id}')"
            class="btn-signature w-full py-2.5 px-4 rounded-2xl text-xs flex items-center justify-center gap-2"
          >
            <i class="fa-solid fa-bag-plus"></i>
            <span>Add to Bag</span>
          </button>
        </div>
      </article>
    `
    )
    .join('');
}

function addToCart(productId) {
  const product = products.find((p) => p.id === productId);
  if (!product) return;

  const existing = cart.find((c) => c.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      image: product.image,
      qty: 1,
    });
  }

  saveCart();
  renderCart();
  showToast(`${product.name} added to bag`);
}

function updateCartQty(productId, delta) {
  const idx = cart.findIndex((c) => c.id === productId);
  if (idx === -1) return;

  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) {
    cart.splice(idx, 1);
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((c) => c.id !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  const badge = document.getElementById('header-cart-badge');
  const container = document.getElementById('cart-items-container');
  const subtotalEl = document.getElementById('cart-subtotal');

  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  badge.textContent = totalItems;
  subtotalEl.textContent = formatNaira(subtotal);

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12 px-4">
        <div class="w-14 h-14 rounded-2xl bg-blush/15 text-blush flex items-center justify-center text-xl mb-3">
          <i class="fa-solid fa-bag-shopping"></i>
        </div>
        <h4 class="font-serif text-2xl text-cream mb-1">Your bag is empty</h4>
        <p class="text-xs text-cream/60 max-w-xs">Explore Bambi's Signature collection and add pieces you love.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="liquid-glass rounded-2xl p-3.5 flex items-center gap-3.5">
        <img
          src="${escapeHtml(item.image || DEFAULT_PRODUCTS[0].image)}"
          alt="${escapeHtml(item.name)}"
          class="w-16 h-16 rounded-xl object-cover bg-obsidian shrink-0"
          onerror="this.src='${DEFAULT_PRODUCTS[0].image}'"
        />
        <div class="flex-1 min-w-0">
          <h5 class="font-serif text-lg font-semibold text-cream truncate">${escapeHtml(item.name)}</h5>
          <p class="text-xs text-blush font-medium">${formatNaira(item.price * item.qty)}</p>

          <div class="flex items-center gap-2 mt-2">
            <button
              onclick="updateCartQty('${item.id}', -1)"
              class="w-6 h-6 rounded-lg bg-cream/10 hover:bg-cream/20 text-cream text-xs flex items-center justify-center transition"
              aria-label="Decrease quantity"
            >-</button>
            <span class="text-xs font-semibold px-1">${item.qty}</span>
            <button
              onclick="updateCartQty('${item.id}', 1)"
              class="w-6 h-6 rounded-lg bg-cream/10 hover:bg-cream/20 text-cream text-xs flex items-center justify-center transition"
              aria-label="Increase quantity"
            >+</button>
          </div>
        </div>
        <button
          onclick="removeFromCart('${item.id}')"
          class="text-cream/45 hover:text-roseGlow p-1.5 transition"
          title="Remove item"
        >
          <i class="fa-solid fa-trash-can text-xs"></i>
        </button>
      </div>
    `
    )
    .join('');
}

function toggleCartDrawer(open) {
  const backdrop = document.getElementById('cart-backdrop');
  const drawer = document.getElementById('cart-drawer');

  if (open) {
    backdrop.classList.remove('hidden');
    requestAnimationFrame(() => {
      drawer.classList.remove('translate-x-full');
    });
  } else {
    drawer.classList.add('translate-x-full');
    setTimeout(() => {
      backdrop.classList.add('hidden');
    }, 300);
  }
}

function checkoutOnWhatsApp() {
  if (cart.length === 0) {
    showToast('Your shopping bag is empty', 'error');
    return;
  }

  const name = document.getElementById('checkout-name').value.trim();
  const phone = document.getElementById('checkout-phone').value.trim();
  const address = document.getElementById('checkout-address').value.trim() || 'UNIBEN Ekehuan Campus';

  if (!name || !phone) {
    showToast('Please enter your name and phone number', 'error');
    return;
  }

  const lines = cart.map(
    (item) => `• ${item.name} (x${item.qty}) — ${formatNaira(item.price * item.qty)}`
  );
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const message = [
    `Hello *Bambi's Signature*, I would like to place an order:`,
    ``,
    ...lines,
    ``,
    `*Total:* ${formatNaira(total)}`,
    `*Customer:* ${name}`,
    `*Phone:* ${phone}`,
    `*Delivery/Pickup:* ${address}`,
  ].join('\n');

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function openAdminModal() {
  const modal = document.getElementById('admin-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  syncAdminView();
}

function closeAdminModal() {
  const modal = document.getElementById('admin-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function syncAdminView() {
  const loginView = document.getElementById('admin-login-view');
  const dashView = document.getElementById('admin-dashboard-view');

  if (isAdminUnlocked) {
    loginView.classList.add('hidden');
    dashView.classList.remove('hidden');
    renderAdminInventory();
  } else {
    loginView.classList.remove('hidden');
    dashView.classList.add('hidden');
    const pinInput = document.getElementById('admin-pin-input');
    if (pinInput) pinInput.value = '';
  }
}

function verifyAdminPin(event) {
  event.preventDefault();
  const pin = document.getElementById('admin-pin-input').value.trim();
  if (pin === ADMIN_PIN) {
    isAdminUnlocked = true;
    showToast('Admin Studio unlocked');
    syncAdminView();
  } else {
    showToast('Incorrect PIN. Try 1234', 'error');
  }
}

function handleImageFileUpload(event) {
  const file = event.target.files?.[0];
  const hiddenField = document.getElementById('new-prod-image-data');
  const preview = document.getElementById('new-prod-preview');

  if (!file) {
    hiddenField.value = '';
    preview.innerHTML = '<span>No photo selected (will use default placeholder)</span>';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    hiddenField.value = reader.result;
    preview.innerHTML = `
      <img src="${reader.result}" alt="Preview" class="w-10 h-10 rounded-lg object-cover border border-blush/30" />
      <span class="text-blush">Photo ready: ${escapeHtml(file.name)}</span>
    `;
  };
  reader.readAsDataURL(file);
}

function handleAddProduct(event) {
  event.preventDefault();

  const name = document.getElementById('new-prod-name').value.trim();
  const price = Number(document.getElementById('new-prod-price').value);
  const category = document.getElementById('new-prod-category').value;
  const uploadedData = document.getElementById('new-prod-image-data').value.trim();
  const imageUrl = document.getElementById('new-prod-image-url').value.trim();
  const description = document.getElementById('new-prod-desc').value.trim();

  if (!name || !price || price <= 0) {
    showToast('Please provide a valid product name and price', 'error');
    return;
  }

  const newProduct = {
    id: 'prod-' + Date.now(),
    name,
    price,
    category,
    description: description || 'Signature piece from Bambi’s collection.',
    image: uploadedData || imageUrl || DEFAULT_PRODUCTS[0].image,
  };

  products.unshift(newProduct);
  saveProducts();
  renderProducts();
  renderAdminInventory();

  event.target.reset();
  document.getElementById('new-prod-image-data').value = '';
  document.getElementById('new-prod-preview').innerHTML =
    '<span>No photo selected (will use default placeholder)</span>';

  showToast(`${name} added to catalog`);
}

function updateProductPrice(productId, newPriceValue) {
  const price = Number(newPriceValue);
  if (!price || price <= 0) {
    showToast('Enter a valid price', 'error');
    return;
  }

  const prod = products.find((p) => p.id === productId);
  if (!prod) return;

  prod.price = price;
  saveProducts();
  renderProducts();
  renderAdminInventory();
  showToast(`Updated ${prod.name} price to ${formatNaira(price)}`);
}

function deleteProduct(productId) {
  products = products.filter((p) => p.id !== productId);
  saveProducts();
  renderProducts();
  renderAdminInventory();
  showToast('Product removed');
}

function resetDemoCatalog() {
  products = [...DEFAULT_PRODUCTS];
  saveProducts();
  renderProducts();
  renderAdminInventory();
  showToast('Default items restored');
}

function renderAdminInventory() {
  const list = document.getElementById('admin-product-list');
  const countEl = document.getElementById('admin-prod-count');
  countEl.textContent = products.length;

  list.innerHTML = products
    .map(
      (item) => `
      <div class="liquid-glass rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <img
            src="${escapeHtml(item.image || DEFAULT_PRODUCTS[0].image)}"
            alt="${escapeHtml(item.name)}"
            class="w-12 h-12 rounded-xl object-cover bg-obsidian shrink-0"
            onerror="this.src='${DEFAULT_PRODUCTS[0].image}'"
          />
          <div class="min-w-0">
            <h5 class="font-serif text-lg text-cream truncate">${escapeHtml(item.name)}</h5>
            <p class="text-[11px] text-cream/60">${escapeHtml(item.category)} &bull; ${formatNaira(item.price)}</p>
          </div>
        </div>

        <div class="flex items-center gap-2 self-end sm:self-center">
          <input
            type="number"
            id="price-input-${item.id}"
            value="${item.price}"
            min="100"
            step="50"
            class="liquid-input w-28 px-2.5 py-1.5 rounded-xl text-xs"
          />
          <button
            onclick="updateProductPrice('${item.id}', document.getElementById('price-input-${item.id}').value)"
            class="px-3 py-1.5 rounded-xl bg-blush/20 hover:bg-blush/30 text-blush text-xs font-medium transition"
          >
            Save
          </button>
          <button
            onclick="deleteProduct('${item.id}')"
            class="px-3 py-1.5 rounded-xl bg-roseGlow/15 hover:bg-roseGlow/25 text-roseGlow text-xs transition"
            title="Delete product"
          >
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `
    )
    .join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  renderCart();
});
