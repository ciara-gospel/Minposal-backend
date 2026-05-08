import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // Logique pour l'inscription
  async register(userData: Record<string, any>) {
    const password = userData.password as string;
    // On hache le mot de passe avant de l'enregistrer
    const hashedPassword = await bcrypt.hash(password, 10);
    
    return this.usersService.create({
      ...userData,
      password: hashedPassword,
    });
  }

  // Logique pour la connexion
  async login(email: string, pass: string) {
    const user = await this.usersService.findByEmail(email);
    
    // On vérifie l'utilisateur ET l'existence du mot de passe (pour TS)
    if (!user || !user.password) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    // Ici, TS sait que user.password est un string grâce au check ci-dessus
    const isMatch = await bcrypt.compare(pass, user.password);
    
    if (!isMatch) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    // On prépare le payload du JWT
    const payload = { 
      sub: (user as any)._id, // Cast temporaire car Mongo renvoie un ObjectId
      email: user.email, 
      role: user.role 
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: (user as any)._id,
        nom: user.nom,
        role: user.role
      }
    };
  }
}