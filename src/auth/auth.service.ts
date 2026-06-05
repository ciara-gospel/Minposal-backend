import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // Logique pour l'inscription (Restriction : Une seule fois par email)
  async register(userData: Record<string, any>) {
    // 1. Vérifier si l'utilisateur existe déjà avant toute opération
    const existingUser = await this.usersService.findByEmail(userData.email);

    if (existingUser) {
      // On renvoie une erreur 409 (Conflict) si l'email est déjà pris
      throw new ConflictException('Cet utilisateur est déjà enregistré.');
    }

    const password = userData.password as string;
    // 2. On hache le mot de passe seulement si l'utilisateur est nouveau
    const hashedPassword = await bcrypt.hash(password, 10);

    return this.usersService.create({
      ...userData,
      password: hashedPassword,
      role: userData.role || 'MEMBRE',
    });
  }

  // Logique pour la connexion (Peut login autant de fois qu'il veut)
  async login(email: string, pass: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user || !user.password) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    const isMatch = await bcrypt.compare(pass, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Identifiants invalides');
    }

    const payload = {
      sub: (user as any)._id,
      email: user.email,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: (user as any)._id,
        prenom: user.prenom,
        nom: user.nom,
        email: user.email,
        telephone: user.telephone,
        role: user.role,
        branch: (user as any).branch,
      },
    };
  }
}
