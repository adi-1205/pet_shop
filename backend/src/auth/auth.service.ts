import { BadRequestException, Injectable } from '@nestjs/common';
import { RegisterUserDto } from './dto/register-user.dto';
import { RegisterResponse } from './dto/register.response';
import { MESSAGE } from 'src/common/constants/message.constants';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { SALT_ROUNDS } from 'src/common/constants/config.constants';
import { LoginDto } from './dto/login.dto';
import { LoginResponse } from './dto/login.response';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(registerUserDto: RegisterUserDto): Promise<RegisterResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: registerUserDto.email },
    });

    if (existingUser) {
      throw new BadRequestException(MESSAGE.ERROR.AUTH.EMAIL_ALREADY_EXISTS);
    }

    const hash = await bcrypt.hash(registerUserDto.password, SALT_ROUNDS);

    await this.prisma.user.create({
      data: {
        email: registerUserDto.email,
        name: registerUserDto.name,
        password: hash,
      },
    });
    return {
      success: true,
      message: MESSAGE.SUCCESS.AUTH.REGISTER,
      data: {
        email: registerUserDto.email,
        name: registerUserDto.name,
      },
    };
  }

  async login(loginDto: LoginDto): Promise<LoginResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: loginDto.email },
    });

    if (!existingUser) {
      throw new BadRequestException(MESSAGE.ERROR.AUTH.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      throw new BadRequestException(MESSAGE.ERROR.AUTH.INVALID_CREDENTIALS);
    }

    const payload = { sub: existingUser.id, email: existingUser.email };
    const token = this.jwtService.sign(payload);

    return {
      success: true,
      message: MESSAGE.SUCCESS.AUTH.LOGIN,
      data: {
        token,
        user: {
          id: existingUser.id,
          email: existingUser.email,
          name: existingUser.name,
          role: existingUser.role,
        },
      },
    };
  }
}
