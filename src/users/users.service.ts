// src/users/users.service.ts
import { Inject, Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientProxy } from '@nestjs/microservices';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @Inject('RMQ_SERVICE') private readonly rmqClient: ClientProxy,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const existing = await this.userRepository.findOne({
      where: { accountname: createUserDto.accountname },
    });
    if (existing) {
      throw new ConflictException('Account already exists');
    }

    const user = this.userRepository.create(createUserDto);
    const saved = await this.userRepository.save(user);

    const { password: _, ...result } = saved;

    // Emit event to RabbitMQ
    this.rmqClient.emit('user_created', result);

    return result;
  }

  async findAll(): Promise<Omit<User, 'password'>[]> {
    const users = await this.userRepository.find();
    return users.map(({ password: _, ...rest }) => rest);
  }

  async findOne(id: number): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }
    const { password: _, ...result } = user;
    return result;
  }

  async findByAccountname(accountname: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { accountname } });
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    const updated = await this.userRepository.save({ ...user, ...updateUserDto });
    const { password: _, ...result } = updated;
    return result;
  }

  async remove(id: number): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User #${id} not found`);
    }

    await this.userRepository.remove(user);
    return { message: `User #${id} removed successfully` };
  }
}
