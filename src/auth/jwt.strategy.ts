// src/auth/jwt.strategy.ts
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    const jwtSecret = configService.get<string>('JWT_SECRET');

    // On vérifie manuellement pour rassurer TypeScript
    if (!jwtSecret) {
      throw new Error("JWT_SECRET n'est pas défini dans le fichier .env");
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret, // Maintenant c'est garanti d'être un string
    });
  }

  async validate(payload: any) {
    // Le payload est ce qui a été encodé dans le token lors du login
    return { userId: payload.sub, email: payload.email, role: payload.role };
  }
}
