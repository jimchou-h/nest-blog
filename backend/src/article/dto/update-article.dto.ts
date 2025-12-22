import { PartialType } from '@nestjs/swagger';
import { CreateArticleDto } from './create-article.dto';

/**
 * 更新文章数据传输对象
 */
export class UpdateArticleDto extends PartialType(CreateArticleDto) {}
