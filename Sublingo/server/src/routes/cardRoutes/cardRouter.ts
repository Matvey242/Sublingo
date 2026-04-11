import express from 'express'
import { createCard, getCards, updateCardStatus, deleteCard, generateExamples } from '../../controllers/card/cardController.ts'
import { auth } from '../../middlewares/authMiddleware.ts'

const router = express.Router()

router.post('/', auth, createCard)
router.get('/', auth, getCards)
router.patch('/:id/status', auth, updateCardStatus)
router.delete('/:id', auth, deleteCard)
router.post('/generate', auth, generateExamples)

export default router