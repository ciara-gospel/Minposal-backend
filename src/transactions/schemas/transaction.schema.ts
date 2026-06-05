import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Transaction extends Document {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({ required: true })
  montant!: number;

  @Prop({ enum: ['OFFRANDE', 'DIME', 'DON_SPECIAL'], required: true })
  type!: string;

  @Prop({ enum: ['ORANGE', 'MTN'], required: true })
  methode!: string;

  @Prop({ default: 'EN_ATTENTE', enum: ['EN_ATTENTE', 'SUCCES', 'ECHEC'] })
  statut!: string;

  @Prop()
  referenceExterne!: string; // ID fourni par l'agrégateur de paiement
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);
