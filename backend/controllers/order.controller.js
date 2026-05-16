import Order from '../models/order.model.js'
import Cart from '../models/cart.model.js'
import Product from '../models/product.model.js'

export const placeOrder = async (req, res) => {
    try {
        const { shippingAddress, paymentMethod } = req.body

        const cart = await Cart.findOne({ user: req.user.id })
            .populate('items.product', 'name price stock')

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ success: false, message: 'Cart is empty!' })
        }

        let totalAmount = 0
        const orderItems = []

        for (const item of cart.items) {
            if (item.product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `${item.product.name} is out of stock!`
                })
            }

            totalAmount += item.product.price * item.quantity
            orderItems.push({
                product: item.product._id,
                quantity: item.quantity,
                price: item.product.price
            })

            await Product.findByIdAndUpdate(item.product._id, {
                $inc: { stock: -item.quantity }
            })
        }

        const order = await Order.create({
            user: req.user.id,
            items: orderItems,
            shippingAddress,
            paymentMethod: paymentMethod || 'cash_on_delivery',
            totalAmount
        })

        await Cart.findOneAndDelete({ user: req.user.id })

        res.status(201).json({
            success: true,
            message: 'Order placed successfully!',
            order
        })
    } catch (error) {
        console.error('Place order error:', error)
        res.status(500).json({ success: false, message: error.message })
    }
}

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id })
            .populate('items.product', 'name price image')
            .sort({ createdAt: -1 })

        res.status(200).json({ success: true, orders })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('items.product', 'name price image')

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found!' })
        }

        if (order.user.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied!' })
        }

        res.status(200).json({ success: true, order })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const cancelOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found!' })
        }

        if (order.user.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied!' })
        }

        if (order.status !== 'pending') {
            return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled!' })
        }

        for (const item of order.items) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stock: item.quantity }
            })
        }

        order.status = 'cancelled'
        await order.save()

        res.status(200).json({ success: true, message: 'Order cancelled successfully!', order })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .populate('items.product', 'name price')
            .sort({ createdAt: -1 })

        res.status(200).json({ success: true, orders })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        )

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found!' })
        }

        res.status(200).json({ success: true, message: 'Order status updated!', order })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}