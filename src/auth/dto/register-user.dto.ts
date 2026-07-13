import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MinLength,
  Matches,
} from 'class-validator';

export class RegisterUserDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @Matches(/^01[0125][0-9]{8}$/, {
    message: 'Invalid phone number',
  })
  phone: string;

  @MinLength(6)
  password: string;
}