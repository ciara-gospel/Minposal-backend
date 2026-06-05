// src/programme/programme.controller.ts
import { Controller, Post, Get, Put, Delete, Body, Param, UseGuards } from '@nestjs/common'; // Ajout de Put, Delete, Param
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/roles.enum';
import { ProgrammeService } from './programme.service';

@Controller('programme')
@UseGuards(JwtAuthGuard, RolesGuard) // Double vérification : Token valide + Bon Rôle
export class ProgrammeController {
  constructor(private readonly programmeService: ProgrammeService) {}

  @Get()
  @Roles(Role.MEMBRE, Role.ADMIN)
  // Les membres et admins de Yaoundé peuvent voir les programmes
  findAll() {
    return this.programmeService.findAll(); // Tu peux directement lier ton service ici
  }

  @Post()
  @Roles(Role.ADMIN)
  // SEUL l'Admin peut créer un programme
  create(@Body() body: any) {
    return this.programmeService.create(body); // Idem pour la création
  }

  @Put(':id')
  @Roles(Role.ADMIN) // SEUL l'Admin peut modifier
  update(@Param('id') id: string, @Body() updateProgrammeDto: any) {
    return this.programmeService.update(id, updateProgrammeDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN) // SEUL l'Admin peut supprimer
  remove(@Param('id') id: string) {
    return this.programmeService.remove(id);
  }
}
