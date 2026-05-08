import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Message extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  senderId!: Types.ObjectId;

  @Prop({ required: true })
  contenu!: string;

  @Prop({ default: 'TEXTE', enum: ['TEXTE', 'PRIERE', 'ANNONCE'] })
  type!: string;
}

export const MessageSchema = SchemaFactory.createForClass(Message);