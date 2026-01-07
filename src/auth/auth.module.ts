import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Users } from "src/entity/user.entity";
import { UsuarioService } from "src/usuario/usuario.service";
import { GoogleStrategy } from "../strategies/google.strategy";
import { SharedModule } from "src/shared/shared.module";
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    TypeOrmModule.forFeature([Users]),
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '1d' },
    }),
    SharedModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, UsuarioService, GoogleStrategy],
})
export class AuthModule {}
