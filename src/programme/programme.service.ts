// src/programme/programme.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Programme } from './schemas/programme.schema'; // Assure-toi que le chemin vers ton schéma est correct

@Injectable()
export class ProgrammeService {
  constructor(@InjectModel(Programme.name) private readonly programmeModel: Model<Programme>) {}

  // 1. CRÉER un programme
  async create(body: any) {
    const newProgramme = new this.programmeModel(body);
    const saved = await newProgramme.save();
    return {
      message: "Nouveau programme ajouté avec succès par l'Admin !",
      receivedData: saved,
    };
  }

  // 2. LIRE tous les programmes
  async findAll() {
    const programmes = await this.programmeModel.find().sort({ date: 1 }).exec();
    return {
      message: "Liste des ressources internes de l'église",
      data: programmes,
    };
  }

  // 3. MODIFIER un programme
  async update(id: string, updateData: any) {
    const updated = await this.programmeModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .exec();

    if (!updated) {
      throw new NotFoundException("Ce programme n'existe pas.");
    }

    return {
      message: 'Programme mis à jour avec succès !',
      data: updated,
    };
  }

  // 4. SUPPRIMER un programme
  async remove(id: string) {
    const deleted = await this.programmeModel.findByIdAndDelete(id).exec();

    if (!deleted) {
      throw new NotFoundException("Ce programme n'existe pas.");
    }

    return {
      message: 'Programme supprimé avec succès !',
    };
  }
}
