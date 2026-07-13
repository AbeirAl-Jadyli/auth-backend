import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { Get, Req, UseGuards } from '@nestjs/common';
import { Roles } from './roles/roles.decorator';
import { RolesGuard } from './roles/roles.guard';
import { JwtGuard } from './jwt/jwt.guard';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterUserDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @Get('profile')
  @UseGuards(JwtGuard)
  profile(@Req() req: any) {
    return req.user;
  }

  @Get('admin')
  @UseGuards(JwtGuard, RolesGuard)
  @Roles('admin')
  adminRoute() {
    return {
      message: 'Welcome Admin',
    };
}

@Post('refresh')
refresh(@Body() dto: RefreshTokenDto) {
  return this.authService.refreshToken(dto.refreshToken);
}


@Post('logout')
@UseGuards(JwtGuard)
logout(@Req() req: any) {
  return this.authService.logout(req.user.id);
}
}