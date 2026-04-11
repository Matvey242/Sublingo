import mongoose, { Model, Schema } from 'mongoose'
import bcrypt from 'bcrypt'

export interface IUser {
  username: string
  email: string
  password: string
  refreshToken?: string
  isVerified: boolean     
  verifyToken?: string       
  verifyTokenExpires?: Date 
  correctPassword: (candidatePassword: string) => Promise<boolean>
}

const userSchema = new Schema<IUser>(
  {
    username: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true, select: false },
    refreshToken: { type: String },
    isVerified: { type: Boolean, default: false },
    verifyToken: { type: String },
    verifyTokenExpires: { type: Date }
  },
  { timestamps: true }
)

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return
  const salt = await bcrypt.genSalt(10)
  this.password = await bcrypt.hash(this.password, salt)
})

userSchema.methods.correctPassword = async function (candidatePassword: string) {
  return await bcrypt.compare(candidatePassword, this.password)
}

const User: Model<IUser> = mongoose.model<IUser>('User', userSchema)
export default User