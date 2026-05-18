// src/programme/programme.controller.ts
import { Controller, Post, Get, UseGuards, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator'; // On importe ton vrai décorateur global
import { Role } from '../auth/roles.enum';

@Controller('programme')
@UseGuards(JwtAuthGuard, RolesGuard) // Double vérification : Token valide + Bon Rôle
export class ProgrammeController {

  @Get()
  @Roles(Role.MEMBRE, Role.ADMIN) 
  // Les membres et admins de Yaoundé peuvent voir les programmes
  findAll() {
    return {
      message: "Liste des ressources internes de l'église",
      data: [] // Plus tard, tu mettras ton this.programmeService.findAll()
    };
  }

  @Post()
  @Roles(Role.ADMIN) 
  // SEUL l'Admin peut créer ou modifier un programme
  create(@Body() body: any) { // Ajout de @Body() pour récupérer les données de Postman
    return {
      message: "Nouveau programme ajouté avec succès par l'Admin !",
      receivedData: body
    };
  }
}