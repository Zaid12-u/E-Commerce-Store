import Cart from '../models/cart.model.js'
import Product from '../models/product.model.js'

// Cart dekho
export const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id })
            .populate('items.product', 'name price image')

        if (!cart) {
            return res.status(200).json({ success: true, items: [], total: 0 })
        }

        // Total calculate karo
        const total = cart.items.reduce((acc, item) => {
            return acc + (item.product.price * item.quantity)
        }, 0)

        res.status(200).json({ success: true, cart, total })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// Cart mein product add karo
export const addToCart = async (req, res) => {
    try {
        const { productId, quantity } = req.body

        // Product exist karta hai?
        const product = await Product.findById(productId)
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product nahi mila!' })
        }

        // Stock check karo
        if (product.stock < quantity) {
            return res.status(400).json({ success: false, message: 'Stock kam hai!' })
        }

        let cart = await Cart.findOne({ user: req.user.id })

        if (!cart) {
            // Naya cart banao
            cart = await Cart.create({
                user: req.user.id,
                items: [{ product: productId, quantity }]
            })
        } else {
            // Product already cart mein hai?
            const itemIndex = cart.items.findIndex(
                item => item.product.toString() === productId
            )

            if (itemIndex > -1) {
                // Quantity update karo
                cart.items[itemIndex].quantity += quantity
            } else {
                // Naya item add karo
                cart.items.push({ product: productId, quantity })
            }

            await cart.save()
        }

        res.status(200).json({ success: true, message: 'Cart mein add ho gaya!', cart })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// Cart se product remove karo
export const removeFromCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user.id })

        if (!cart) {
            return res.status(404).json({ success: false, message: 'Cart khali hai!' })
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== req.params.productId
        )

        await cart.save()

        res.status(200).json({ success: true, message: 'Item remove ho gaya!', cart })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}

// Cart clear karo
export const clearCart = async (req, res) => {
    try {
        await Cart.findOneAndDelete({ user: req.user.id })
        res.status(200).json({ success: true, message: 'Cart clear ho gaya!' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}