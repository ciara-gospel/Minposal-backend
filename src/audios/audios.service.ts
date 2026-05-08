import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Audio } from './schemas/audio.schema';

@Injectable()
export class AudiosService {
  constructor(
    @InjectModel(Audio.name) private audioModel: Model<Audio>,
  ) {}
}