import type { Request, Response, NextFunction } from 'express'
import type { HydratedDocument } from 'mongoose'
import jwt from 'jsonwebtoken'
import User from '../models/user/userModel.ts'
import type { IUser } from '../models/user/userModel.ts'

const SECRET = process.env.JWT_ACCESS_TOKEN_SECRET

if (!SECRET) {
  throw new Error('JWT_ACCESS_TOKEN_SECRET is not defined')
}

interface AuthRequest extends Request {
  user?: HydratedDocument<IUser>
}

export const auth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    return res.status(401).json({
      message: 'Заголовок Authorization отсутствует'
    })
  }
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) {
    return res.status(401).json({ message: 'no token' })
  }
  
  try {
    const decoded = jwt.verify(token, SECRET) as { id: string }
    const user = await User.findById(decoded.id)

    if (!user) {
      return res.status(401).json({ message: 'Пользователь не найден' })
    }
    req.user = user
    next()
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        message: 'Токен истёк',
        expiredAt: err.expiredAt
      })
    }
    return res.status(401).json({
      message: 'Ошибка авторизации на сервере'
    })
  }
}