import User from '../models/user.model.js'
import jwt from 'jsonwebtoken'


const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
        expiresIn: '7d'
    })
}


export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body

        
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email already registered hai!' })
        }

        const user = await User.create({ name, email, password })

        const token = generateToken(user._id)

        res.status(201).json({
            success: true,
            message: 'user registered',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    }  catch (error) {
    console.log('REGISTER ERROR:', error)  
    res.status(500).json({ success: false, message: error.message })
}
}


export const login = async (req, res) => {
    try {
        const { email, password } = req.body

        
        const user = await User.findOne({ email })
        if (!user) {
            return res.status(404).json({ success: false, message: 'Email ya password galat hai!' })
        }


        const isMatch = await user.comparePassword(password)
        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Email ya password galat hai!' })
        }

        const token = generateToken(user._id)

        res.status(200).json({
            success: true,
            message: 'Login ho gaye!',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}


export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')
        res.status(200).json({ success: true, user })
    } catch (error) {
        res.status(500).json({ success: false, message: error.message })
    }
}