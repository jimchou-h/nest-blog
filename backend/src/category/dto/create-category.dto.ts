import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 创建分类数据传输对象
 */
export class CreateCategoryDto {
  @ApiProperty({ description: '分类名称', example: '技术文章' })
  @IsString()
  @IsNotEmpty({ message: '分类名称不能为空' })
  name: string;

  @ApiProperty({ description: '分类描述', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '排序值', default: 0 })
  @IsNumber()
  @IsOptional()
  sort?: number;

  @ApiProperty({ description: '父级分类ID', required: false })
  @IsNumber()
  @IsOptional()
  parentId?: number;
}
