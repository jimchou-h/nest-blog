import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ArticleStatus } from '../entities/article.entity';

/**
 * 创建文章数据传输对象
 */
export class CreateArticleDto {
  @ApiProperty({ description: '文章标题', example: 'Nest.js入门教程' })
  @IsString()
  @IsNotEmpty({ message: '标题不能为空' })
  title: string;

  @ApiProperty({ description: '文章内容', example: '这是文章的内容...' })
  @IsString()
  @IsNotEmpty({ message: '内容不能为空' })
  content: string;

  @ApiProperty({
    description: '文章摘要',
    required: false,
    example: '本文介绍Nest.js的基础知识',
  })
  @IsString()
  @IsOptional()
  summary?: string;

  @ApiProperty({ description: '封面图片URL', required: false })
  @IsString()
  @IsOptional()
  coverImage?: string;

  @ApiProperty({
    description: '文章状态',
    enum: ArticleStatus,
    default: ArticleStatus.DRAFT,
    example: ArticleStatus.DRAFT,
  })
  @IsEnum(ArticleStatus)
  @IsOptional()
  status?: ArticleStatus;

  @ApiProperty({ description: '是否置顶', default: false })
  @IsBoolean()
  @IsOptional()
  isTop?: boolean;

  @ApiProperty({ description: '分类ID', required: false })
  @IsNumber()
  @IsOptional()
  categoryId?: number;

  @ApiProperty({ description: '标签ID数组', required: false, type: [Number] })
  @IsNumber({}, { each: true })
  @IsOptional()
  tagIds?: number[];
}
