import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Document } from 'mongoose';

@Schema({ timestamps: true })
export class User {
  declare _id: Types.ObjectId;
  declare createdAt: Date;
  declare updatedAt: Date;

  @Prop({
    required: [true, 'Full name is required'],
    trim: true,
    lowercase: true,
  })
  fullName: string;

  @Prop({
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    unique: true,
  })
  email: string;

  @Prop({
    required: false,
    trim: true,
  })
  phoneNumber?: number;

  @Prop({
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    maxLength: [100, 'Password must be at most 100 characters'],
  })
  password: string;
}

export type UserDocument = User & Document;
export const UserSchema = SchemaFactory.createForClass(User);
export const USER_MODEL_NAME = User.name;
