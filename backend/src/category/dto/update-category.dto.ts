import { PartialType } from '@nestjs/swagger';
import { CreateCategoryDto } from './create-category.dto';

/**
 * 更新分类数据传输对象
 */
export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
