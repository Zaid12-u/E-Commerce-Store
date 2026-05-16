import Product from '../models/product.model.js'


export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find()
        res.status(200).json({ success: true, products })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}


export const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product nahi mila!' })
        }
        res.status(200).json({ success: true, product })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}


export const createProduct = async (req, res) => {
    try {
        const product = await Product.create(req.body)
        res.status(201).json({ success: true, product })
    } catch (error) {
        res.status(400).json({ success: false, message: error.message })
    }
}

// Product update karo
export const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true })
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product nahi mila!' })
        }
        res.status(200).json({ success: true, product })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}


export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id)
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product nahi mila!' })
        }
        res.status(200).json({ success: true, message: 'Product delete ho gaya!' })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}