import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { checkIdValidity } from 'src/utils/validate';

@ApiTags('用户管理模块')
@ApiBearerAuth('JWT-auth')
@Controller('user')
@UseGuards(AuthGuard('jwt'))
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @ApiOperation({
    summary: '创建用户',
    description: '创建新的用户账户（需要认证）',
  })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 201, description: '用户创建成功', type: Object })
  @ApiResponse({ status: 409, description: '用户名或邮箱已存在' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @ApiOperation({
    summary: '获取所有用户',
    description: '获取系统中的所有用户列表（需要认证）',
  })
  @ApiResponse({ status: 200, description: '用户列表获取成功', type: [Object] })
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  @ApiOperation({
    summary: '根据ID获取用户',
    description: '通过用户ID获取特定用户信息（需要认证）',
  })
  @ApiParam({ name: 'id', description: '用户ID', example: 1 })
  @ApiResponse({ status: 200, description: '用户信息获取成功', type: Object })
  @ApiResponse({ status: 404, description: '用户不存在' })
  findOne(@Param('id') id: string) {
    checkIdValidity(id);
    return this.userService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({
    summary: '更新用户信息',
    description: '更新指定用户的个人信息（需要认证）',
  })
  @ApiParam({ name: 'id', description: '用户ID', example: 1 })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ status: 200, description: '用户信息更新成功', type: Object })
  @ApiResponse({ status: 404, description: '用户不存在' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    checkIdValidity(id);
    return this.userService.update(+id, updateUserDto);
  }

  @Delete(':id')
  @ApiOperation({
    summary: '删除用户',
    description: '删除指定的用户账户（需要认证）',
  })
  @ApiParam({ name: 'id', description: '用户ID', example: 1 })
  @ApiResponse({ status: 200, description: '用户删除成功' })
  @ApiResponse({ status: 404, description: '用户不存在' })
  remove(@Param('id') id: string) {
    checkIdValidity(id);
    return this.userService.remove(+id);
  }
}
