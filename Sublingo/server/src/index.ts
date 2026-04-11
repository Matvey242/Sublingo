import express from 'express'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import morgan from 'morgan'
import cors from 'cors'
import authRouter from './routes/authRoutes/authRouter.ts'
import cardRouter from './routes/cardRoutes/cardRouter.ts'
import { apiLimiter, authLimiter } from './utils/limiter.ts'


dotenv.config()
const mongoUri = process.env.MONGO_URI
if (!mongoUri) {
  throw new Error('MONGO_URI is not defined')
}

const port = process.env.PORT || 3000

mongoose
	.connect(mongoUri)
	.then(async() => {
		app.listen(port, () => {
	    console.log(`server is running on port ${port}`)
    })
		console.log('Connected to MongoDB')
	})
	.catch(err => {
		console.log(err)
	})


const app = express()
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(morgan('dev'))
app.use(express.json())
app.use('/auth', authLimiter, authRouter)
app.use('/cards', apiLimiter, cardRouter)