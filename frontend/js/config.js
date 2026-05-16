const API_URL = 'http://localhost:3000/api'


const getToken = () => localStorage.getItem('token')
const setToken = (token) => localStorage.setItem('token', token)
const removeToken = () => localStorage.removeItem('token')


const getUser = () => JSON.parse(localStorage.getItem('user'))
const setUser = (user) => localStorage.setItem('user', JSON.stringify(user))
const removeUser = () => localStorage.removeItem('user')


const authHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
})


const isLoggedIn = () => !!getToken()


const logout = () => {
    removeToken()
    removeUser()
    window.location.href = 'login.html'
}