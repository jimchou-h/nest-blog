import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TreeRepository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { Category } from './entities/category.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: TreeRepository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    // 检查分类名称是否已存在
    const existingCategory = await this.categoryRepository.findOne({
      where: { name: createCategoryDto.name },
    });
    if (existingCategory) {
      throw new NotFoundException(
        `分类名称 "${createCategoryDto.name}" 已存在`,
      );
    }

    const category = this.categoryRepository.create(createCategoryDto);
    // 处理父级分类
    if (createCategoryDto.parentId) {
      const parent = await this.categoryRepository.findOne({
        where: { id: createCategoryDto.parentId },
      });
      if (parent) {
        category.parent = parent;
      }
    }

    return await this.categoryRepository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return await this.categoryRepository.findTrees();
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });

    if (!category) {
      throw new NotFoundException(`分类 #${id} 不存在`);
    }

    return category;
  }

  async update(
    id: number,
    updateCategoryDto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.findOne(id);

    // 如果更新了分类名称，检查新名称是否已存在（排除当前分类）
    if (updateCategoryDto.name && updateCategoryDto.name !== category.name) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { name: updateCategoryDto.name },
      });
      if (existingCategory && existingCategory.id !== id) {
        throw new NotFoundException(
          `分类名称 "${updateCategoryDto.name}" 已存在`,
        );
      }
    }

    // 更新基础字段
    Object.assign(category, updateCategoryDto);

    // 处理父级分类更新
    if (updateCategoryDto.parentId !== undefined) {
      if (updateCategoryDto.parentId) {
        const parent = await this.categoryRepository.findOne({
          where: { id: updateCategoryDto.parentId },
        });
        if (parent) {
          category.parent = parent;
        }
      } else {
        category.parent = null;
      }
    }

    return await this.categoryRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);

    // 检查是否有子分类
    const children = await this.categoryRepository.findDescendants(category);
    if (children.length > 1) {
      // 包含自身
      throw new NotFoundException('无法删除包含子分类的分类');
    }

    await this.categoryRepository.remove(category);
  }

  async getTree(): Promise<Category[]> {
    return await this.categoryRepository.findTrees();
  }

  async getDescendants(id: number): Promise<Category> {
    const category = await this.findOne(id);
    return await this.categoryRepository.findDescendantsTree(category);
  }

  async getArticleCount(id: number): Promise<number> {
    const category = await this.findOne(id);
    const descendants = await this.categoryRepository.findDescendants(category);
    const categoryIds = descendants.map((cat) => cat.id);

    // 使用查询构建器统计文章数量
    const result: { count: string } | undefined =
      await this.categoryRepository.manager
        .createQueryBuilder()
        .select('COUNT(article.id)', 'count')
        .from('articles', 'article')
        .where('article.categoryId IN (:...categoryIds)', { categoryIds })
        .andWhere('article.status = :status', { status: 'published' })
        .getRawOne();

    return parseInt(result?.count || '0');
  }

  async getStatistics(): Promise<{
    total: number;
    published: number;
    draft: number;
  }> {
    const categories = await this.categoryRepository.find();
    const categoryIds = categories.map((cat) => cat.id);

    const stats:
      | { total: string; published: string; draft: string }
      | undefined = await this.categoryRepository.manager
      .createQueryBuilder()
      .select([
        'COUNT(article.id) as total',
        "SUM(CASE WHEN article.status = 'published' THEN 1 ELSE 0 END) as published",
        "SUM(CASE WHEN article.status = 'draft' THEN 1 ELSE 0 END) as draft",
      ])
      .from('articles', 'article')
      .where('article.categoryId IN (:...categoryIds)', { categoryIds })
      .getRawOne();

    return {
      total: parseInt(stats?.total || '0'),
      published: parseInt(stats?.published || '0'),
      draft: parseInt(stats?.draft || '0'),
    };
  }
}
