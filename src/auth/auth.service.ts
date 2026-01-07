import { BadRequestException, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { UsuarioService } from "src/usuario/usuario.service";
import * as bcrypt from "bcrypt";
import {GoogleUserResponseDto} from 'src/auth/dto/handleGoogleUser.dto'
import { InjectRepository } from "@nestjs/typeorm";
import { Users } from "src/entity/user.entity";
import { Repository } from "typeorm";



@Injectable()
export class AuthService {
    

    constructor(
        private userService: UsuarioService,
        private jwtService: JwtService,
        @InjectRepository(Users)
        private readonly userRepository: Repository<Users>,
        

    ){}

private async generateLoginResponse(user: Users) {
  const payload = {
    sub: user.id,
    email: user.email,
    rol: user.rol
  };

  return {
    message: 'Ingreso exitoso',
    id: user.id,
    name: user.name || 'Anonimo',
    token: this.jwtService.sign(payload)
  };
}

private async validateUserByPassword(
  email: string,
  password: string,
) {
  const user = await this.userService.findUserEmail(email);

  if (!user) {
    throw new UnauthorizedException('Credenciales inválidas');
  }

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    throw new UnauthorizedException('Credenciales inválidas');
  }

  return user;
}


private async validateUserByGoogle(
  googleUser: GoogleUserResponseDto,
) {
  if (!googleUser?.email) {
    throw new BadRequestException('Email no proporcionado por Google');
  }

  const user = await this.userService.findUserEmail(googleUser.email);

  if (!user) {
    throw new UnauthorizedException(
      'Usuario no registrado. Por favor, regístrate.',
    );
  }

  return user;
}


async loginWithPassword(
  email: string,
  password: string,
  allowedRoles: string[],
) {
  const user = await this.validateUserByPassword(email, password);

  if (!allowedRoles.includes(user.rol)) {
    throw new ForbiddenException('Rol no autorizado');
  }

  return this.generateLoginResponse(user);
}

async loginWithGoogle(
  googleUser: GoogleUserResponseDto,
  allowedRoles: string[],
) {
  const user = await this.validateUserByGoogle(googleUser);

  if (!allowedRoles.includes(user.rol)) {
    throw new ForbiddenException('Rol no autorizado');
  }

  return this.generateLoginResponse(user);
}

}