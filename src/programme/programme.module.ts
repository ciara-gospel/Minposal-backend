// src/programme/programme.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Programme, ProgrammeSchema } from './schemas/programme.schema';
import { ProgrammeService } from './programme.service';
import { ProgrammeController } from './programme.controller';

@Module({
  imports: [
    // Connexion du schéma Program à la collection MongoDB
    MongooseModule.forFeature([{ name: Programme.name, schema: ProgrammeSchema }]),
  ],
  controllers: [ProgrammeController],
  providers: [ProgrammeService],
  exports: [ProgrammeService], // Permet à d'autres modules (ex: Dashboard) d'accéder aux programmes
})
export class ProgrammeModule {}
