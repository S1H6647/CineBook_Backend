import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { parsePhoneNumberWithError } from 'libphonenumber-js';
import { hash } from 'argon2';
import { toUserSummary } from './mappers/user.mapper.js';
import { ApiResponseDto } from '../common/dto/api-response.dto.js';
import { UserRepository, type NumericPhone } from './users.repository.js';

function withNumericPhone<T extends { phoneNumber?: string }>(
  dto: T,
): NumericPhone<T> {
  const { phoneNumber, ...fields } = dto;
  if (phoneNumber == null) return fields;
  const phone = parsePhoneNumberWithError(phoneNumber, 'NP');
  return { ...fields, phoneNumber: Number(phone.nationalNumber) };
}

@Injectable()
export class UsersService {
  constructor(private readonly userRepository: UserRepository) {}

  async create(createUserDto: CreateUserDto) {
    const user = withNumericPhone(createUserDto);
    const { email, password } = user;

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new HttpException('User already exists', HttpStatus.BAD_REQUEST);
    }

    if (user.phoneNumber !== undefined) {
      const existingPhoneUser = await this.userRepository.findByPhone(
        user.phoneNumber,
      );
      if (existingPhoneUser) {
        throw new HttpException(
          'Phone number is already registered',
          HttpStatus.BAD_REQUEST,
        );
      }
    }

    const hashedPassword = await hash(password);

    const newUser = await this.userRepository.create({
      ...user,
      password: hashedPassword,
    });

    return new ApiResponseDto(
      'User created successfully',
      toUserSummary(newUser),
    );
  }

  async findAll() {
    const users = await this.userRepository.findAll();
    return users.map((user) => toUserSummary(user));
  }

  async findOne(id: string) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    return toUserSummary(user);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const updatedUser = await this.userRepository.findByIdAndUpdate(
      id,
      withNumericPhone(updateUserDto),
    );

    if (!updatedUser) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return new ApiResponseDto(
      'User updated successfully',
      toUserSummary(updatedUser),
    );
  }

  async remove(id: string) {
    const deletedUser = await this.userRepository.findByIdAndDelete(id);

    if (!deletedUser) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return;
  }
}
