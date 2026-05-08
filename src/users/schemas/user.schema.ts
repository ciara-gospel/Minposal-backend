import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
    @Prop({ required: true })
    nom!: string;

    @Prop({ required: true })
    prenom!: string;

    @Prop({ required: true, unique: true })
    email!: string;

    @Prop({ required: true, select: false })
    password!: string;

    @Prop({ default: 'MEMBRE', enum: ['VISITEUR', 'MEMBRE', 'ADMIN'] })
    role!: string;

    @Prop()
    telephone!: string;
}

export const UserSchema = SchemaFactory.createForClass(User);