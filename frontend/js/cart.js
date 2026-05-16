document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html'
        return
    }
    loadCart()
    updateNavbar()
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
    }
}

async function loadCart() {
    try {
        const res = await fetch(`${API_URL}/cart`, {
            headers: authHeaders()
        })
        const data = await res.json()

        if (data.success) {
            if (!data.cart || data.cart.items.length === 0) {
                document.getElementById('cart-items').innerHTML = `
                    <div class="empty-cart">
                        Cart is empty!
                        <br><br>
                        <a href="index.html" style="color: var(--primary); font-weight:600;">
                            Continue Shopping →
                        </a>
                    </div>
                `
                return
            }
            displayCart(data.cart, data.total)
            updateCartCount(data.cart.items.length)
        }
    } catch (error) {
        console.error('Failed to load cart:', error)
    }
}

function displayCart(cart, total) {
    const cartItems = document.getElementById('cart-items')

    cartItems.innerHTML = cart.items.map(item => `
        <div class="cart-item">
            <img
                src="${item.product.image || 'https://via.placeholder.com/100'}"
                alt="${item.product.name}"
                onerror="this.src='https://via.placeholder.com/100'"
            />
            <div class="cart-item-info">
                <div class="cart-item-name">${item.product.name}</div>
                <div class="cart-item-price">Rs. ${item.product.price.toLocaleString()}</div>
                <div class="cart-item-actions">
                    <button class="qty-btn" onclick="updateQuantity('${item.product._id}', ${item.quantity - 1})">-</button>
                    <span class="qty-num">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity('${item.product._id}', ${item.quantity + 1})">+</button>
                    <button class="btn-remove" onclick="removeItem('${item.product._id}')">Remove</button>
                </div>
            </div>
            <div style="font-weight:700; color: var(--primary);">
                Rs. ${(item.product.price * item.quantity).toLocaleString()}
            </div>
        </div>
    `).join('')

    document.getElementById('summary-items').textContent = cart.items.length
    document.getElementById('summary-total').textContent = `Rs. ${total.toLocaleString()}`
    document.getElementById('summary-grand').textContent = `Rs. ${total.toLocaleString()}`
}

async function updateQuantity(productId, newQty) {
    if (newQty < 1) {
        removeItem(productId)
        return
    }

    try {
        await fetch(`${API_URL}/cart/add`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ productId, quantity: newQty })
        })
        loadCart()
    } catch (error) {
        console.error('Failed to update quantity:', error)
    }
}

async function removeItem(productId) {
    try {
        const res = await fetch(`${API_URL}/cart/remove/${productId}`, {
            method: 'DELETE',
            headers: authHeaders()
        })
        const data = await res.json()
        if (data.success) {
            showToast('Item removed from cart.', 'success')
            loadCart()
        }
    } catch (error) {
        console.error('Failed to remove item:', error)
    }
}

async function clearCart() {
    try {
        const res = await fetch(`${API_URL}/cart/clear`, {
            method: 'DELETE',
            headers: authHeaders()
        })
        const data = await res.json()
        if (data.success) {
            showToast('Cart cleared.', 'success')
            loadCart()
        }
    } catch (error) {
        console.error('Failed to clear cart:', error)
    }
}

async function placeOrder() {
    const street = document.getElementById('street').value.trim()
    const city = document.getElementById('city').value.trim()
    const country = document.getElementById('country').value.trim()

    if (!street || !city || !country) {
        showToast('Please fill in all shipping address fields.', 'error')
        return
    }

    const paymentMethod = document.querySelector('input[name="payment"]:checked').value

    try {
        const res = await fetch(`${API_URL}/orders/place`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({
                shippingAddress: { street, city, country },
                paymentMethod
            })
        })
        const data = await res.json()

        if (data.success) {
            showToast('Order placed successfully!', 'success')
            setTimeout(() => {
                window.location.href = 'orders.html'
            }, 1500)
        } else {
            showToast(data.message || 'Failed to place order.', 'error')
        }
    } catch (error) {
        console.error('Failed to place order:', error)
        showToast('Something went wrong. Please try again.', 'error')
    }
}

function updateCartCount(count) {
    const badge = document.getElementById('cart-count')
    if (badge) badge.textContent = count || 0
}

function showToast(message, type = '') {
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = message
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 3000)
}