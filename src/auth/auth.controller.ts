import { Body, Controller, Get, Post, Req, Res, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthDto } from "./dto/auth.dto";
import { ConfigService } from "@nestjs/config";
import { ApiTags } from "@nestjs/swagger";
import { GoogleAuthGuard } from "src/Guardianes/google-auth.guard";



@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dto: AuthDto) {
    return this.authService.loginWithPassword(
      dto.email,
      dto.password,
      dto.rol ? [dto.rol] : ['cliente', 'admin', 'emprendedor'],
    );
  }

  @UseGuards(GoogleAuthGuard)
  @Get('google/login')
  googleLogin() {}

  @Get('google/callback')
  async googleCallback(@Req() req, @Res() res) {
    const result = await this.authService.loginWithGoogle(
      req.user,
      ['cliente', 'admin', 'emprendedor'],
    );

    const { token, name, id } = result;

    return res.redirect(
      `${process.env.GOOGLE_RETURN}/oauth?token=${encodeURIComponent(
        token,
      )}&name=${encodeURIComponent(name)}&id=${encodeURIComponent(id)}`,
    );
  }
}

