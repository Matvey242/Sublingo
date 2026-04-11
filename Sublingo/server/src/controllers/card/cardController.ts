import type { Request, Response } from 'express'
import type { HydratedDocument } from 'mongoose'
import type { IUser } from '../../models/user/userModel.ts'
import Card from '../../models/card/cardModel.ts'
import { generateSentence } from '../../ml/generate.ts'

interface AuthRequest extends Request {
  user?: HydratedDocument<IUser>
}

export const createCard = async (req: AuthRequest, res: Response) => {
  try {
    const { word, translation } = req.body
    const userId = req.user?._id

    if (!word || !translation) {
      return res.status(400).json({
        message: 'Поля word и translation обязательны'
      })
    }

    const existing = await Card.findOne({ userId, word })
    if (existing) {
      return res.status(400).json({
        message: `Карточка со словом "${word}" уже существует`
      })
    }


    const card = await Card.create({ userId, word, translation })

    return res.status(201).json(card)

  } catch (err) {
    if (err instanceof Error) {
      console.log(err)
      return res.status(500).json({ message: `Ошибка создания карточки: ${err.message}` })
    }
  }
}

export const getCards = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?._id
    const { status } = req.query

    const filter: Record<string, unknown> = { userId }
    if (status) filter.status = status
    const cards = await Card.find(filter).sort({ createdAt: -1 })

    return res.status(200).json({ cards })
  } catch (err) {
    if (err instanceof Error) {
      return res.status(500).json({ message: `Ошибка получения карточек: ${err.message}` })
    }
  }
}

export const updateCardStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const { status } = req.body
    const userId = req.user?._id

    const card = await Card.findOneAndUpdate(
      { _id: id, userId },
      { status },
      { new: true }
    )

    if (!card) {
      return res.status(404).json({ message: 'Карточка не найдена' })
    }

    return res.status(200).json(card)

  } catch (err) {
    if (err instanceof Error) {
      return res.status(500).json({ message: `Ошибка обновления статуса: ${err.message}` })
    }
  }
}

export const deleteCard = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const userId = req.user?._id

    const card = await Card.findOneAndDelete({ _id: id, userId })

    if (!card) {
      return res.status(404).json({ message: 'Карточка не найдена' })
    }

    return res.status(200).json({ message: 'Карточка удалена' })

  } catch (err) {
    if (err instanceof Error) {
      return res.status(500).json({ message: `Ошибка удаления карточки: ${err.message}` })
    }
  }
}

export const generateExamples = async (req: Request, res: Response) => {
  try {
    const { word } = req.body

    if (!word) {
      return res.status(400).json({ message: 'Поле word обязательно' })
    }

    const [sentence1, sentence2] = await Promise.all([
      generateSentence(word),
      generateSentence(word)
    ])

    return res.status(200).json({
      word,
      sentences: [sentence1, sentence2] 
    })

  } catch (err) {
    if (err instanceof Error) {
      return res.status(500).json({ message: err.message })
    }
  }
}