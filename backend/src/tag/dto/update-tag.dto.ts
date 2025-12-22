import { PartialType } from '@nestjs/swagger';
import { CreateTagDto } from './create-tag.dto';

/**
 * 更新标签数据传输对象
 */
export class UpdateTagDto extends PartialType(CreateTagDto) {}
