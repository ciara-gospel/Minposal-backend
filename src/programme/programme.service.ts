import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Program } from './schemas/programme.schema';

@Injectable()
export class ProgrammeService {
  constructor(@InjectModel(Program.name) private programModel: Model<Program>) {}
}