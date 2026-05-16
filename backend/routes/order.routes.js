import express from 'express'
import {
    placeOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    getAllOrders,
    updateOrderStatus
} from '../controllers/order.controller.js'
import protect from '../middleware/auth.middleware.js'
import isAdmin from '../middleware/admin.middleware.js'

const router = express.Router()

// User routes
router.post('/place', protect, placeOrder)
router.get('/my-orders', protect, getMyOrders)
router.get('/:id', protect, getOrderById)
router.put('/cancel/:id', protect, cancelOrder)

// Admin routes
router.get('/', protect, isAdmin, getAllOrders)
router.put('/status/:id', protect, isAdmin, updateOrderStatus)

export default router