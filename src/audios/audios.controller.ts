import { Controller } from '@nestjs/common';
import { AudiosService } from './audios.service';

@Controller('audios')
export class AudiosController {
  constructor(private readonly audiosService: AudiosService) {}
}
