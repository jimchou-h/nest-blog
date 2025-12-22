import { IsString, IsNotEmpty, IsOptional, IsHexColor } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建标签数据传输对象
 */
export class CreateTagDto {
  @ApiProperty({ description: '标签名称', example: 'JavaScript' })
  @IsString()
  @IsNotEmpty({ message: '标签名称不能为空' })
  name: string;

  @ApiProperty({
    description: '标签描述',
    default: '',
    example: '这是一个示例标签',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({
    description: '标签颜色',
    default: '#666666',
    example: '#007bff',
  })
  @IsHexColor()
  @IsOptional()
  color?: string;
}
