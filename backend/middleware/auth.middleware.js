import jwt from 'jsonwebtoken'
import User from '../models/user.model.js'

const protect = async (req, res, next) => {
    try {
        let token

        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1]
        }

        if (!token) {
            return res.status(401).json({ success: false, message: 'Pehle login karo!' })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = await User.findById(decoded.id).select('-password')

        next()
    } catch (error) {
        return res.status(401).json({ success: false, message: 'Token invalid hai!' })
    }
}

export default protect