import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

dotenv.config()

const SECRET_ACCESS = process.env.JWT_ACCESS_TOKEN_SECRET
const SECRET_REFRESH = process.env.JWT_REFRESH_TOKEN_SECRET
const ACCESS = process.env.JWT_ACCESS_TOKEN_EXPIRES_IN
const REFRESH = process.env.JWT_REFRESH_TOKEN_EXPIRES_IN

if (!SECRET_ACCESS) {
  throw new Error('JWT_ACCESS_TOKEN_SECRET is not defined')
}
if (!SECRET_REFRESH) {
  throw new Error('JWT_REFRESH_TOKEN_SECRET is not defined')
}
if (!ACCESS) {
  throw new Error('JWT_ACCESS_TOKEN_EXPIRES_IN is not defined')
}
if (!REFRESH) {
  throw new Error('JWT_REFRESH_TOKEN_EXPIRES_IN is not defined')
}

export const generateTokens = (id: string) => { 
    const accessToken = jwt.sign({ id }, SECRET_ACCESS, { expiresIn: ACCESS as jwt.SignOptions['expiresIn'] }) 
    const refreshToken = jwt.sign({ id }, SECRET_REFRESH, { expiresIn: REFRESH as jwt.SignOptions['expiresIn'] }) 
    return { accessToken, refreshToken } 
}