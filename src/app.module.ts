import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AudiosModule } from './audios/audios.module';
import { ProgrammeModule } from './programme/programme.module';
import { TransactionsModule } from './transactions/transactions.module';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/minposal_db'),
    AuthModule,
    UsersModule,
    AudiosModule,
    ProgrammeModule,
    TransactionsModule,
    MessagesModule,
  ],
})
export class AppModule {}