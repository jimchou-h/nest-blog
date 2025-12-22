import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';

/**
 * 更新用户数据传输对象
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}
