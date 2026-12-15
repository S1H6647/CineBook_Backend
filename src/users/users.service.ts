import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { InjectModel } from '@nestjs/mongoose';
import { USER_MODEL_NAME, UserDocument } from './entities/user.entity.js';
import { Model } from 'mongoose';
import { hash } from 'argon2';
import { toUserSummary } from './mappers/user.mapper.js';
import { ApiResponseDto } from '../common/dto/api-response.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(USER_MODEL_NAME)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const { email, password } = createUserDto;

    const existingUser = await this.userModel.findOne({ email });
    if (existingUser) {
      throw new HttpException('User already exists', HttpStatus.BAD_REQUEST);
    }

    const hashedPassword = await hash(password);

    const newUser = await this.userModel.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return new ApiResponseDto(
      'User created successfully',
      toUserSummary(newUser),
    );
  }

  async findAll() {
    const users = await this.userModel.find();
    return users.map((user) => toUserSummary(user));
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }
    return toUserSummary(user);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const updatedUser = await this.userModel.findByIdAndUpdate(
      id,
      { $set: updateUserDto },
      {
        returnDocument: 'after',
        runValidators: true,
      },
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
    const deletedUser = await this.userModel.findByIdAndDelete(id);

    if (!deletedUser) {
      throw new HttpException('User not found', HttpStatus.NOT_FOUND);
    }

    return;
  }
}
