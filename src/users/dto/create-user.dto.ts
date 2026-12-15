import { Transform } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value
          .trim()
          .toLowerCase()
          .replace(/(^|[\s'-])\p{L}/gu, (char) => char.toUpperCase())
      : value,
  )
  @IsNotEmpty({ message: 'fullName is required' })
  @IsString()
  @Matches(/^\p{L}[\p{L}\p{M}]*(?:[ '-]\p{L}[\p{L}\p{M}]*)*$/u, {
    message:
      'Full name must contain only letters, spaces, hyphens, and apostrophes',
  })
  @MinLength(3)
  @MaxLength(50)
  fullName: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsNotEmpty({ message: 'Email is required' })
  @IsString({ message: 'Invalid email address' })
  email: string;

  phoneNumber?: number;

  @IsNotEmpty({ message: 'Password is required' })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @MaxLength(20, { message: 'Password must be at most 20 characters' })
  password: string;
}
