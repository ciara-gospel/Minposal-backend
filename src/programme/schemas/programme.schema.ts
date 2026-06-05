import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Programme extends Document {
  @Prop({ required: true })
  titre!: string;

  @Prop()
  description!: string;

  @Prop({ required: true })
  dateDebut!: Date;

  @Prop({ required: true })
  dateFin!: Date;

  @Prop({
    required: true,
    enum: ['CULTE', 'REPETITION', 'EVANGELISATION', 'CONCERT', 'AUTRE'],
    default: 'CULTE',
  })
  type!: string;

  @Prop({ default: false })
  isLive!: boolean; // Si vrai, un bouton "Rejoindre le direct" apparaîtra sur le dashboard

  @Prop()
  videoUrl!: string; // Lien vers le stream (YouTube/Facebook) si isLive est vrai
}

export const ProgrammeSchema = SchemaFactory.createForClass(Programme);
