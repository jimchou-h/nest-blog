import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { Tag } from './entities/tag.entity';

export interface TagQueryOptions {
  page?: number;
  limit?: number;
  keyword?: string;
}

@Injectable()
export class TagService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  async create(createTagDto: CreateTagDto): Promise<Tag> {
    // 检查标签名称是否已存在
    const existingTag = await this.findByName(createTagDto.name);
    if (existingTag) {
      throw new NotFoundException(`标签名称 "${createTagDto.name}" 已存在`);
    }

    const tag = this.tagRepository.create(createTagDto);
    return await this.tagRepository.save(tag);
  }

  async findAll(
    options: TagQueryOptions = {},
  ): Promise<{ data: Tag[]; total: number }> {
    const { page = 1, limit = 10, keyword } = options;

    const queryBuilder = this.tagRepository
      .createQueryBuilder('tag')
      .orderBy('tag.usageCount', 'DESC')
      .addOrderBy('tag.createdAt', 'DESC');

    if (keyword) {
      queryBuilder.where('tag.name LIKE :keyword', { keyword: `%${keyword}%` });
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total };
  }

  async findOne(id: number): Promise<Tag> {
    const tag = await this.tagRepository.findOne({
      where: { id },
      relations: ['articles'],
    });

    if (!tag) {
      throw new NotFoundException(`标签 #${id} 不存在`);
    }

    return tag;
  }

  async findByName(name: string): Promise<Tag | null> {
    return await this.tagRepository.findOne({ where: { name } });
  }

  async update(id: number, updateTagDto: UpdateTagDto): Promise<Tag> {
    const tag = await this.findOne(id);

    // 如果更新了标签名称，检查新名称是否已存在（排除当前标签）
    if (updateTagDto.name && updateTagDto.name !== tag.name) {
      const existingTag = await this.findByName(updateTagDto.name);
      if (existingTag && existingTag.id !== id) {
        throw new NotFoundException(`标签名称 "${updateTagDto.name}" 已存在`);
      }
    }

    Object.assign(tag, updateTagDto);
    return await this.tagRepository.save(tag);
  }

  async remove(id: number): Promise<void> {
    const tag = await this.findOne(id);
    await this.tagRepository.remove(tag);
  }

  async getPopularTags(limit: number = 10): Promise<Tag[]> {
    return await this.tagRepository.find({
      order: { usageCount: 'DESC' },
      take: limit,
    });
  }

  async incrementUsageCount(id: number): Promise<void> {
    await this.tagRepository.increment({ id }, 'usageCount', 1);
  }

  async getStatistics(): Promise<{ total: number; mostUsed: Tag[] }> {
    const total = await this.tagRepository.count();
    const mostUsed = await this.getPopularTags(5);

    return { total, mostUsed };
  }

  async batchCreate(names: string[]): Promise<Tag[]> {
    const tags: Tag[] = [];

    for (const name of names) {
      const trimmedName = name.trim();
      if (!trimmedName) continue;

      // 检查是否已存在
      let tag = await this.findByName(trimmedName);
      if (!tag) {
        tag = this.tagRepository.create({ name: trimmedName });
        tag = await this.tagRepository.save(tag);
      }
      tags.push(tag);
    }

    return tags;
  }
}
