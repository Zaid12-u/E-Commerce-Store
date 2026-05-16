import express from 'express'
import { getCart, addToCart, removeFromCart, clearCart } from '../controllers/cart.controller.js'
import protect from '../middleware/auth.middleware.js'

const router = express.Router()

// Sab routes protected hain — login zaroori hai
router.get('/', protect, getCart)
router.post('/add', protect, addToCart)
router.delete('/remove/:productId', protect, removeFromCart)
router.delete('/clear', protect, clearCart)

export default router