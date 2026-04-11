import express from 'express'
import { register, login, checkAuth, refresh } from '../../controllers/auth/authController.ts'
import { auth } from '../../middlewares/authMiddleware.ts'
const router = express.Router()

router.get('/check-auth', auth, checkAuth)
router.post('/register', register)
router.post('/login', login)
router.post('/refresh', refresh)


export default router