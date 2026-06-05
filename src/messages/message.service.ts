// src/message/message.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message } from './schemas/message.schema';

@Injectable()
export class MessageService {
  constructor(@InjectModel(Message.name) private readonly messageModel: Model<Message>) {}

  // Création du message lié à l'utilisateur connecté
  async create(
    data: {
      contenu: string;
      type?: string;
      duration?: number;
    },
    userId: string,
    userRole?: string,
  ) {
    // Validation du contenu du message
    if (!data.contenu || data.contenu.trim() === '') {
      throw new BadRequestException('Le contenu du message ne peut pas être vide');
    }

    // Si le type est audio, validation spécifique
    if (data.type === 'AUDIO') {
      // Validation de la durée (maximum 9 minutes = 540 secondes)
      if (data.duration === undefined) {
        throw new BadRequestException('La durée du message audio est requise');
      }
      if (data.duration > 540) {
        throw new BadRequestException("La durée maximale d'un message audio est de 9 minutes");
      }
      if (data.duration <= 0) {
        throw new BadRequestException('La durée doit être positive');
      }
    }

    const newMessage = new this.messageModel({
      contenu: data.contenu.trim(),
      type: data.type || 'TEXTE', // Prend 'TEXTE' par défaut si non spécifié
      senderId: new Types.ObjectId(userId),
      ...(data.duration !== undefined && { duration: data.duration }), // Ajoute la durée seulement si fournie
    });
    return newMessage.save();
  }

  // Récupération de tous les messages avec jointure sur l'utilisateur
  async findAll() {
    return this.messageModel
      .find()
      .populate('senderId', 'nom prenom email role') // Récupère les infos de l'expéditeur
      .sort({ createdAt: -1 }) // Trie du plus récent au plus ancien
      .exec();
  }

  // 1. MODIFICATION : Seul l'auteur peut modifier
  async update(id: string, updateData: any, userId: string) {
    // Validation du contenu du message
    if (updateData.contenu !== undefined && updateData.contenu.trim() === '') {
      throw new BadRequestException('Le contenu du message ne peut pas être vide');
    }

    const message = await this.messageModel.findById(id).exec();
    if (!message) throw new NotFoundException('Message introuvable.');

    // Sécurité : On compare l'auteur du message avec l'utilisateur connecté
    if (message.senderId.toString() !== userId) {
      throw new ForbiddenException(
        'Vous ne pouvez pas modifier un message qui ne vous appartient pas.',
      );
    }

    if (updateData.contenu !== undefined) {
      message.contenu = updateData.contenu.trim();
    }
    if (updateData.type !== undefined) {
      message.type = updateData.type;
    }
    if (updateData.duration !== undefined) {
      message.duration = updateData.duration;
    }
    const updated = await message.save();

    return { message: 'Message mis à jour avec succès', data: updated };
  }

  // 2. SUPPRESSION : L'auteur OU l'Admin peut supprimer
  async remove(id: string, userId: string, userRole: string) {
    const message = await this.messageModel.findById(id).exec();
    if (!message) throw new NotFoundException('Message introuvable.');

    const isAdmin = userRole?.toUpperCase() === 'ADMIN';
    const isOwner = message.senderId.toString() === userId;

    // Si l'utilisateur n'est NI l'admin NI le propriétaire du message, on bloque !
    if (!isAdmin && !isOwner) {
      throw new ForbiddenException("Vous n'avez pas les droits pour supprimer ce message.");
    }

    await this.messageModel.findByIdAndDelete(id).exec();
    return {
      message: isAdmin
        ? "Message supprimé par l'administrateur"
        : 'Votre message a été supprimé avec succès',
    };
  }
}
