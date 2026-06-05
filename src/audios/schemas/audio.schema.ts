import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Audio extends Document {
  @Prop({ required: true })
  titre!: string;

  @Prop({ required: true })
  predicateur!: string;

  @Prop({ required: true })
  urlFichier!: string; // Lien Cloudinary ou AWS S3

  @Prop({ enum: ['PREDICATION', 'LOUANGE', 'ENSEIGNEMENT'] })
  categorie!: string;

  @Prop()
  duree!: string;
}

export const AudioSchema = SchemaFactory.createForClass(Audio);
