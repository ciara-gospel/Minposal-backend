import { Injectable, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  // Trouver un utilisateur par email (utilisé pour le login)
  async findByEmail(email: string): Promise<User | null> {
    // .select('+password') est nécessaire car on l'a caché dans le schéma
    return this.userModel.findOne({ email }).select('+password').exec();
  }

  // Créer un utilisateur (utilisé pour l'inscription)
  async create(userData: any): Promise<User> {
    const existingUser = await this.userModel.findOne({ email: userData.email });
    if (existingUser) {
      throw new ConflictException('Cet email est déjà utilisé');
    }
    const newUser = new this.userModel(userData);
    return newUser.save();
  }

  // Trouver un utilisateur par ID
  async findById(id: string): Promise<User | null> {
    return this.userModel.findById(id).exec();
  }
}
