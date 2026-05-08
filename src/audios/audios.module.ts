// src/audios/audios.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Audio, AudioSchema } from './schemas/audio.schema';
import { AudiosService } from './audios.service';
import { AudiosController } from './audios.controller';

@Module({
  imports: [
    // Connexion du schéma Audio pour permettre l'accès à la collection MongoDB
    MongooseModule.forFeature([
      { name: Audio.name, schema: AudioSchema }
    ]),
  ],
  controllers: [AudiosController],
  providers: [AudiosService],
  exports: [AudiosService], // Permet de partager la logique audio avec d'autres modules
})
export class AudiosModule {}