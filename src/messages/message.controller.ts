// src/message/message.controller.ts
import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { MessageService } from './message.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import * as multer from 'multer';

@Controller('message')
@UseGuards(JwtAuthGuard) // 🔒 Sécurité maximale : bloque TOUTES les routes du contrôleur si l'utilisateur n'est pas connecté
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  // 1. ENVOYER : Seul un utilisateur connecté (Membre ou Admin) peut poster
  // Supporte à la fois les messages texte (JSON) et les messages audio (multipart/form-data avec fichier audio)
  @Post()
  @UseInterceptors(
    FileInterceptor('audio', {
      dest: './uploads/audio', // Les fichiers audio seront enregistrés dans ce dossier
    }),
  )
  async create(
    @UploadedFile() audio: multer.File,
    @Body() body: { contenu?: string; type?: string; duration?: number },
    @Req() req: any,
  ) {
    // Déterminer si c'est un message audio
    const isAudio = audio !== undefined || body.type === 'AUDIO';

    if (isAudio) {
      // Si aucun fichier n'est fourni mais le type est AUDIO, c'est une erreur
      if (!audio) {
        throw new BadRequestException('Fichier audio requis pour les messages audio');
      }

      // Vérifier que la durée est fournie et valide (max 9 minutes = 540 secondes)
      if (body.duration === undefined) {
        throw new BadRequestException('La durée du message audio est requise');
      }
      if (body.duration > 540) {
        throw new BadRequestException("La durée maximale d'un message audio est de 9 minutes");
      }
      if (body.duration <= 0) {
        throw new BadRequestException('La durée doit être positive');
      }

      // Construire l'URL d'accès au fichier audio
      // On supposera que les fichiers sont servis statiquement sous /audio
      body.contenu = `/audio/${audio.filename}`;
      body.type = 'AUDIO';
    } else {
      // Pour les messages texte, le contenu est requis
      if (!body.contenu || body.contenu.trim() === '') {
        throw new BadRequestException('Le contenu du message ne peut pas être vide');
      }
      // Si aucun type n'est spécifié, on utilise TEXTE par défaut
      if (!body.type) {
        body.type = 'TEXTE';
      }
    }

    // Appeler le service pour créer le message
    const message = await this.messageService.create(
      {
        contenu: body.contenu.trim(),
        type: body.type,
        duration: body.duration,
      },
      req.user.userId,
      req.user.role,
    );

    return {
      message: 'Message envoyé avec succès',
      data: message,
    };
  }

  // 2. RECEVOIR : Seuls les utilisateurs connectés peuvent récupérer la liste des messages
  @Get()
  async findAll() {
    const messages = await this.messageService.findAll();
    return {
      message: 'Liste des messages récupérée avec succès',
      data: messages,
    };
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: { contenu: string; type?: string; duration?: number },
    @Req() req: any,
  ) {
    // On passe l'ID de l'user pour vérifier qu'il est bien le propriétaire
    const result = await this.messageService.update(id, body, req.user.userId);
    return result;
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    // On passe l'ID de l'user et son Rôle pour appliquer tes règles de suppression
    const result = await this.messageService.remove(id, req.user.userId, req.user.role);
    return {
      message: result.message,
      data: null,
    };
  }
}
