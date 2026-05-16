let quantity = 1
let product = null

document.addEventListener('DOMContentLoaded', () => {
    loadProduct()
    updateNavbar()
    updateCartCount()
})

function updateNavbar() {
    const authLinks = document.getElementById('auth-links')
    if (isLoggedIn()) {
        const user = getUser()
        authLinks.innerHTML = `
            <span style="font-weight:600;">👤 ${user.name}</span>
            <a href="orders.html">My Orders</a>
            <button class="btn-logout" onclick="logout()">Logout</button>
        `
    } else {
        authLinks.innerHTML = `
            <a href="login.html" class="btn-login-nav">Login</a>
            <a href="register.html">Register</a>
        `
    }
}


function getProductId() {
    const params = new URLSearchParams(window.location.search)
    return params.get('id')
}


async function loadProduct() {
    const productId = getProductId()

    if (!productId) {
        window.location.href = 'index.html'
        return
    }

    try {
        const res = await fetch(`${API_URL}/products/${productId}`)
        const data = await res.json()

        if (data.success) {
            product = data.product
            displayProduct(product)
        } else {
            window.location.href = 'index.html'
        }
    } catch (error) {
        console.log('Product error:', error)
    }
}


function displayProduct(product) {
    const detail = document.getElementById('product-detail')

    detail.innerHTML = `
        <div class="detail-layout">
            <img 
                class="detail-image"
                src="${product.image || 'https://via.placeholder.com/450'}"
                alt="${product.name}"
                onerror="this.src='https://via.placeholder.com/450'"
            />
            <div class="detail-info">
                <div class="detail-category">${product.category}</div>
                <div class="detail-name">${product.name}</div>
                <div class="detail-price">Rs. ${product.price.toLocaleString()}</div>
                <div class="detail-stock ${product.stock === 0 ? 'out' : ''}">
                    ${product.stock > 0 ? `✅ In Stock (${product.stock} available)` : '❌ Out of Stock'}
                </div>
                <div class="detail-description">${product.description}</div>

                <div class="quantity-selector">
                    <label>Quantity:</label>
                    <div class="qty-controls">
                        <button onclick="changeQty(-1)">-</button>
                        <span id="qty-display">1</span>
                        <button onclick="changeQty(1)">+</button>
                    </div>
                </div>

                <button 
                    class="btn-add-cart-detail"
                    onclick="addToCart()"
                    ${product.stock === 0 ? 'disabled' : ''}
                >
                    🛒 Add to Cart
                </button>
            </div>
        </div>
    `
}


function changeQty(change) {
    quantity += change
    if (quantity < 1) quantity = 1
    if (product && quantity > product.stock) quantity = product.stock
    document.getElementById('qty-display').textContent = quantity
}


async function addToCart() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html'
        return
    }

    try {
        const res = await fetch(`${API_URL}/cart/add`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ productId: product._id, quantity })
        })

        const data = await res.json()

        if (data.success) {
            showToast('add to the cart', 'success')
            updateCartCount()
        } else {
            showToast('❌ ' + data.message, 'error')
        }
    } catch (error) {
        showToast('Kuch ghalat ho gaya!', 'error')
    }
}

// Cart count update
async function updateCartCount() {
    if (!isLoggedIn()) return

    try {
        const res = await fetch(`${API_URL}/cart`, {
            headers: authHeaders()
        })
        const data = await res.json()

        if (data.success && data.cart) {
            document.getElementById('cart-count').textContent = data.cart.items.length
        }
    } catch (error) {
        console.log('Cart count error:', error)
    }
}

function showToast(message, type = '') {
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = message
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 3000)
}