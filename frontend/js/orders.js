document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) {
        window.location.href = 'login.html'
        return
    }
    loadOrders()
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

// Orders load karo
async function loadOrders() {
    try {
        const res = await fetch(`${API_URL}/orders/my-orders`, {
            headers: authHeaders()
        })
        const data = await res.json()

        if (data.success) {
            if (data.orders.length === 0) {
                document.getElementById('orders-list').innerHTML = `
                    <div class="no-orders">
                        <h3>📦 Koi order nahi!</h3>
                        <p>Abhi tak koi order place nahi kiya</p>
                        <br>
                        <a href="index.html">Shopping karo →</a>
                    </div>
                `
                return
            }
            displayOrders(data.orders)
        }
    } catch (error) {
        console.log('Orders error:', error)
    }
}

// Orders display karo
function displayOrders(orders) {
    const ordersList = document.getElementById('orders-list')

    ordersList.innerHTML = orders.map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <div class="order-id">Order ID: ${order._id}</div>
                    <div class="order-date">
                        📅 ${new Date(order.createdAt).toLocaleDateString('en-PK', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </div>
                </div>
                <span class="order-status status-${order.status}">
                    ${getStatusEmoji(order.status)} ${order.status}
                </span>
            </div>

            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <img 
                            src="${item.product?.image || 'https://via.placeholder.com/70'}"
                            alt="${item.product?.name}"
                            onerror="this.src='https://via.placeholder.com/70'"
                        />
                        <div class="order-item-info">
                            <div class="order-item-name">${item.product?.name}</div>
                            <div class="order-item-qty">Quantity: ${item.quantity}</div>
                        </div>
                        <div class="order-item-price">
                            Rs. ${(item.price * item.quantity).toLocaleString()}
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="order-footer">
                <div class="order-address">
                    📍 ${order.shippingAddress.street}, 
                    ${order.shippingAddress.city}, 
                    ${order.shippingAddress.country}
                </div>
                <div style="display:flex; align-items:center; gap:16px;">
                    ${order.status === 'pending' ? `
                        <button class="btn-cancel" onclick="cancelOrder('${order._id}')">
                            Cancel Order
                        </button>
                    ` : ''}
                    <div class="order-total">
                        Total: Rs. ${order.totalAmount.toLocaleString()}
                    </div>
                </div>
            </div>
        </div>
    `).join('')
}

// Status emoji
function getStatusEmoji(status) {
    const emojis = {
        pending: '⏳',
        processing: '⚙️',
        shipped: '🚚',
        delivered: '✅',
        cancelled: '❌'
    }
    return emojis[status] || '📦'
}

// Order cancel karo
async function cancelOrder(orderId) {
    if (!confirm('Order cancel karna chahte ho?')) return

    try {
        const res = await fetch(`${API_URL}/orders/cancel/${orderId}`, {
            method: 'PUT',
            headers: authHeaders()
        })
        const data = await res.json()

        if (data.success) {
            showToast('Order cancel ho gaya!', 'success')
            loadOrders()
        } else {
            showToast('❌ ' + data.message, 'error')
        }
    } catch (error) {
        showToast('Kuch ghalat ho gaya!', 'error')
    }
}

function showToast(message, type = '') {
    const toast = document.createElement('div')
    toast.className = `toast ${type}`
    toast.textContent = message
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 3000)
}