import dotenv from 'dotenv'
dotenv.config()
import connectDB from './db/connectdb.js'
import app from './app.js'

connectDB()

app.listen(process.env.PORT, () => {
    console.log('Server running at port 3000')
})