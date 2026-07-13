import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from '../users/entities/user';
import { RegisterUserDto } from './dto/register-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterUserDto) {
    const { name, email, phone, password } = dto;

    const userExist = await this.userRepository.findOne({
      where: [{ email }, { phone }],
    });

    if (userExist) {
      throw new BadRequestException('Email or Phone already exists');
    }

    const hash = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      name,
      email,
      phone,
      password: hash,
    });

    await this.userRepository.save(user);

    return {
      message: 'Register Success',
    };
  }

 async login(email: string, password: string) {
  const user = await this.userRepository.findOne({
    where: { email },
  });

  if (!user) {
    throw new UnauthorizedException('Invalid Email or Password');
  }

  const checkPassword = await bcrypt.compare(password, user.password);

  if (!checkPassword) {
    throw new UnauthorizedException('Invalid Email or Password');
  }

  const accessToken = this.jwtService.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    {
      expiresIn: '15m',
    },
  );

  const refreshToken = this.jwtService.sign(
    {
      id: user.id,
    },
    {
      expiresIn: '7d',
    },
  );

  const hashRefreshToken = await bcrypt.hash(refreshToken, 10);

  user.refreshToken = hashRefreshToken;

  await this.userRepository.save(user);

const {
  password: hashedPassword,
  refreshToken: storedRefreshToken,
  ...userData
} = user;
  return {
    accessToken,
    refreshToken,
    user: userData,
  };
}


async refreshToken(token: string) {
  try {
    const payload = this.jwtService.verify(token);

    const user = await this.userRepository.findOne({
      where: { id: payload.id },
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException();
    }

    const isMatch = await bcrypt.compare(
      token,
      user.refreshToken,
    );

    if (!isMatch) {
      throw new UnauthorizedException();
    }

    const accessToken = this.jwtService.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      {
        expiresIn: '15m',
      },
    );

    return {
      accessToken,
    };
  } catch {
    throw new UnauthorizedException('Invalid Refresh Token');
  }
}


async logout(userId: number) {
  const user = await this.userRepository.findOne({
    where: { id: userId },
  });

  if (!user) {
    throw new UnauthorizedException();
  }

  user.refreshToken = null;

  await this.userRepository.save(user);

  return {
    message: 'Logout Successfully',
  };
}
}