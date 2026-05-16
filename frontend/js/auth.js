
async function loginUser() {
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    const btn = document.getElementById('login-btn')

    if (!email || !password) {
        showError('Sab fields fill karo!')
        return
    }

    btn.disabled = true
    btn.textContent = 'Loading...'

    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })

        const data = await res.json()

        if (data.success) {
            setToken(data.token)
            setUser(data.user)
            window.location.href = 'index.html'
        } else {
            showError(data.message)
            btn.disabled = false
            btn.textContent = 'Login'
        }
    } catch (error) {
        showError('Kuch ghalat ho gaya!')
        btn.disabled = false
        btn.textContent = 'Login'
    }
}


async function registerUser() {
    const name = document.getElementById('name').value
    const email = document.getElementById('email').value
    const password = document.getElementById('password').value
    const btn = document.getElementById('register-btn')

    if (!name || !email || !password) {
        showError('Sab fields fill karo!')
        return
    }

    if (password.length < 6) {
        showError('Password kam az kam 6 characters ka hona chahiye!')
        return
    }

    btn.disabled = true
    btn.textContent = 'Loading...'

    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        })

        const data = await res.json()

        if (data.success) {
            setToken(data.token)
            setUser(data.user)
            window.location.href = 'index.html'
        } else {
            showError(data.message)
            btn.disabled = false
            btn.textContent = 'Register'
        }
    } catch (error) {
        showError('Kuch ghalat ho gaya!')
        btn.disabled = false
        btn.textContent = 'Register'
    }
}


function showError(message) {
    const errorMsg = document.getElementById('error-msg')
    errorMsg.textContent = message
    errorMsg.style.display = 'block'
}


if (isLoggedIn()) {
    window.location.href = 'index.html'
}