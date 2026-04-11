import User from '../../models/user/userModel.ts'
import type { IUser } from '../../models/user/userModel.ts'
import type { HydratedDocument } from 'mongoose'
import { generateTokens } from '../../utils/generateTokens.ts'
import dotenv from 'dotenv'
import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

dotenv.config()

interface AuthRequest extends Request {
  user?: HydratedDocument<IUser>
}


export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body
    const AnotherUser = (await User.findOne({ email })) || (await User.findOne({ username }))

    if (AnotherUser) {
      return res.status(400).json({ message: 'Пользователь с таким email или username уже зарегистрирован' })
    }

    const user = await User.create({ username, email, password })
    const tokens = generateTokens(user._id.toString())

    res.setHeader('refresh-token', tokens.refreshToken)
    res.setHeader('access-token', tokens.accessToken)

    user.refreshToken = tokens.refreshToken
    await user.save()

    return res.status(201).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    })
  } catch (err) {
    if (err instanceof Error) {
      console.log(err)
      return res.status(500).json({ message: `Ошибка регистрации: ${err.message} ` })
    }
  }
}


export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body
    const user = await User.findOne({ username }).select("+password")

    if (!user) {
      return res.status(401).json({ message: 'Пользователь с таким именем не найден' })
    }
    if (!(await user.correctPassword(password))) {
      return res.status(401).json({ message: 'Введён неверный пароль' })
    }

    const tokens = generateTokens(user._id.toString())
    user.refreshToken = tokens.refreshToken
    await user.save()

    res.setHeader('refresh-token', tokens.refreshToken)
    res.setHeader('access-token', tokens.accessToken)

    res.json({
      message: 'Пользователь успешно зашел на аккаунт',
      _id: user._id,
      username: user.username,
      email: user.email,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    })
  } catch (err) {
    if (err instanceof Error) {
      console.log(err)
      return res.status(500).json({ message: `Ошибка при логине: ${err.message}` })
    }
  }
}

export const refresh = async (req: AuthRequest, res: Response) => {
  const token = req.headers.authorization?.split(' ')[1]

  if (!token || Array.isArray(token)) {
    return res.status(401).json({ message: 'Нету refresh token' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_TOKEN_SECRET as string) as { id: string }   

    const { accessToken, refreshToken } = generateTokens(decoded.id)

    res.json({
      accessToken,
      refreshToken
    })
  } catch (err) {
    console.log('Ошибка в refresh', err)
    res.status(401).json({ message: 'Неправильный refresh token' })
  }
}

export const checkAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401)
      throw new Error('Вы не авторизованы')
    }
    res.json({
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email
    })
  } catch (err) {
    next(err)
  }
}
