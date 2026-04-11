import mongoose, { Model, Schema } from 'mongoose'

export interface ICard {
  userId: mongoose.Types.ObjectId
  word: string
  translation: string       
  status: 'new' | 'learning' | 'done'
}

const cardSchema = new Schema<ICard>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    word: { type: String, required: true },
    translation: { type: String, required: true },
    status: { type: String, enum: ['new', 'learning', 'done'], default: 'new' }
  },
  { timestamps: true }
)

const Card: Model<ICard> = mongoose.model<ICard>('Card', cardSchema)
export default Card