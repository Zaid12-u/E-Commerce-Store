let allProducts = []

document.addEventListener('DOMContentLoaded', () => {
    loadProducts()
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

async function loadProducts() {
    try {
        const res = await fetch(`${API_URL}/products`)
        const data = await res.json()

        if (data.success) {
            allProducts = data.products
            displayProducts(allProducts)
        }
    } catch (error) {
        console.error('Failed to load products:', error)
        document.getElementById('products-grid').innerHTML =
            '<div class="loading">Failed to load products. Please try again.</div>'
    }
}

function displayProducts(products) {
    const grid = document.getElementById('products-grid')

    if (products.length === 0) {
        grid.innerHTML = '<div class="loading">No products found.</div>'
        return
    }

    grid.innerHTML = products.map(product => `
        <div class="product-card" onclick="window.location.href='product-detail.html?id=${product._id}'">
            <img
                src="${product.image || 'https://via.placeholder.com/400x220?text=No+Image'}"
                alt="${product.name}"
                onerror="this.src='https://via.placeholder.com/400x220?text=No+Image'"
            />
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-price">Rs. ${product.price.toLocaleString()}</div>
                <div class="product-stock ${product.stock === 0 ? 'out' : ''}">
                    ${product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                </div>
                <button
                    class="btn-add-cart"
                    onclick="event.stopPropagation(); addToCart('${product._id}')"
                    ${product.stock === 0 ? 'disabled' : ''}
                >
                    Add to Cart
                </button>
            </div>
        </div>
    `).join('')
}

function filterProducts(category) {
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'))
    event.target.classList.add('active')

    if (category === 'all') {
        displayProducts(allProducts)
    } else {
        const filtered = allProducts.filter(p => p.category === category)
        displayProducts(filtered)
    }
}

async function addToCart(productId) {
    if (!isLoggedIn()) {
        window.location.href = 'login.html'
        return
    }

    try {
        const res = await fetch(`${API_URL}/cart/add`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ productId, quantity: 1 })
        })

        const data = await res.json()

        if (data.success) {
            showToast('Item added to cart successfully!', 'success')
            updateCartCount()
        } else {
            showToast(data.message || 'Failed to add item.', 'error')
        }
    } catch (error) {
        console.error('Add to cart error:', error)
        showToast('Something went wrong. Please try again.', 'error')
    }
}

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
        console.error('Cart count error:', error)
    }
}

function showToast(message, type = '') {
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = message
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 3000)
}