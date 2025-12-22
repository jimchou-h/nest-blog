import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Article, ArticleStatus } from './entities/article.entity';
import { Category } from '../category/entities/category.entity';
import { Tag } from '../tag/entities/tag.entity';
import { User } from '../user/entities/user.entity';

export interface ArticleQueryOptions {
  page?: number;
  limit?: number;
  status?: ArticleStatus;
  categoryId?: number;
  tagIds?: number[];
  keyword?: string;
  authorId?: number;
}

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(
    createArticleDto: CreateArticleDto,
    authorId: number,
  ): Promise<Article> {
    const article = this.articleRepository.create({
      ...createArticleDto,
      author: { id: authorId },
    });

    // 处理分类
    if (createArticleDto.categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: createArticleDto.categoryId },
      });
      if (category) {
        article.category = category;
      }
    }

    // 处理标签
    if (createArticleDto.tagIds && createArticleDto.tagIds.length > 0) {
      const tags = await this.tagRepository.find({
        where: { id: In(createArticleDto.tagIds) },
      });
      article.tags = tags;
    }

    // 如果是发布状态，设置发布时间
    if (createArticleDto.status === ArticleStatus.PUBLISHED) {
      article.publishedAt = new Date();
    }

    return await this.articleRepository.save(article);
  }

  async findAll(
    options: ArticleQueryOptions = {},
  ): Promise<{ articles: Article[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      status,
      categoryId,
      tagIds,
      keyword,
      authorId,
    } = options;

    const queryBuilder = this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('article.isTop', 'DESC')
      .addOrderBy('article.publishedAt', 'DESC');

    // 条件筛选
    if (status) {
      queryBuilder.andWhere('article.status = :status', { status });
    }

    if (categoryId) {
      queryBuilder.andWhere('article.categoryId = :categoryId', { categoryId });
    }

    if (tagIds && tagIds.length > 0) {
      queryBuilder
        .innerJoin('article.tags', 'tag')
        .andWhere('tag.id IN (:...tagIds)', { tagIds });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(article.title LIKE :keyword OR article.content LIKE :keyword OR article.summary LIKE :keyword)',
        { keyword: `%${keyword}%` },
      );
    }

    if (authorId) {
      queryBuilder.andWhere('article.authorId = :authorId', { authorId });
    }

    const [articles, total] = await queryBuilder.getManyAndCount();
    return { articles, total };
  }

  async findOne(id: number): Promise<Article> {
    const article = await this.articleRepository.findOne({
      where: { id },
      relations: ['author', 'category', 'tags'],
    });

    if (!article) {
      throw new NotFoundException(`文章 #${id} 不存在`);
    }

    return article;
  }

  async update(
    id: number,
    updateArticleDto: UpdateArticleDto,
  ): Promise<Article> {
    const article = await this.findOne(id);

    // 更新基础字段
    Object.assign(article, updateArticleDto);

    // 处理分类
    if (updateArticleDto.categoryId !== undefined) {
      if (updateArticleDto.categoryId) {
        const category = await this.categoryRepository.findOne({
          where: { id: updateArticleDto.categoryId },
        });
        if (category) {
          article.category = category;
        }
      } else {
        article.category = null;
      }
    }

    // 处理标签更新
    if (updateArticleDto.tagIds !== undefined) {
      if (updateArticleDto.tagIds && updateArticleDto.tagIds.length > 0) {
        const tags = await this.tagRepository.find({
          where: { id: In(updateArticleDto.tagIds) },
        });
        article.tags = tags;
      } else {
        article.tags = [];
      }
    }

    // 如果从草稿变为发布状态，设置发布时间
    if (
      article.status === ArticleStatus.DRAFT &&
      updateArticleDto.status === ArticleStatus.PUBLISHED
    ) {
      article.publishedAt = new Date();
    }

    return await this.articleRepository.save(article);
  }

  async remove(id: number): Promise<void> {
    const article = await this.findOne(id);
    await this.articleRepository.remove(article);
  }

  async incrementViewCount(id: number): Promise<void> {
    await this.articleRepository.increment({ id }, 'viewCount', 1);
  }

  async toggleLike(
    id: number,
  ): Promise<{ likeCount: number; isLiked: boolean }> {
    const article = await this.findOne(id);
    // 简单的点赞实现，实际项目中可能需要记录用户点赞状态
    article.likeCount += 1;
    await this.articleRepository.save(article);

    return { likeCount: article.likeCount, isLiked: true };
  }

  async publish(id: number): Promise<Article> {
    const article = await this.findOne(id);
    article.status = ArticleStatus.PUBLISHED;
    article.publishedAt = new Date();
    return await this.articleRepository.save(article);
  }

  async unpublish(id: number): Promise<Article> {
    const article = await this.findOne(id);
    article.status = ArticleStatus.DRAFT;
    return await this.articleRepository.save(article);
  }

  async toggleTop(id: number): Promise<Article> {
    const article = await this.findOne(id);
    article.isTop = !article.isTop;
    return await this.articleRepository.save(article);
  }

  async getSearchSuggestions(
    keyword: string,
    limit: number = 5,
  ): Promise<string[]> {
    if (!keyword || keyword.length < 2) {
      return [];
    }

    const articles = await this.articleRepository
      .createQueryBuilder('article')
      .select(['article.title', 'article.summary'])
      .where('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .andWhere(
        '(article.title LIKE :keyword OR article.summary LIKE :keyword)',
        { keyword: `%${keyword}%` },
      )
      .orderBy('article.viewCount', 'DESC')
      .addOrderBy('article.likeCount', 'DESC')
      .take(limit * 2) // 多取一些用于去重
      .getMany();

    // 从标题和摘要中提取关键词建议
    const suggestions = new Set<string>();

    articles.forEach((article) => {
      // 从标题提取关键词
      const titleWords = article.title
        .split(/[\s\-_,.;!?]+/)
        .filter(
          (word) =>
            word.toLowerCase().includes(keyword.toLowerCase()) &&
            word.length >= 2,
        );

      // 从摘要提取关键词
      let summaryWords: string[] = [];
      if (article.summary) {
        summaryWords = article.summary
          .split(/[\s\-_,.;!?]+/)
          .filter(
            (word) =>
              word.toLowerCase().includes(keyword.toLowerCase()) &&
              word.length >= 2,
          );
      }

      [...titleWords, ...summaryWords].forEach((word) => {
        if (suggestions.size < limit) {
          suggestions.add(word.toLowerCase());
        }
      });
    });

    return Array.from(suggestions).slice(0, limit);
  }

  async getPopularArticles(limit: number = 10): Promise<Article[]> {
    return await this.articleRepository.find({
      where: { status: ArticleStatus.PUBLISHED },
      relations: ['author', 'category', 'tags'],
      order: {
        viewCount: 'DESC',
        likeCount: 'DESC',
        publishedAt: 'DESC',
      },
      take: limit,
    });
  }

  async getRecentArticles(limit: number = 10): Promise<Article[]> {
    return await this.articleRepository.find({
      where: { status: ArticleStatus.PUBLISHED },
      relations: ['author', 'category', 'tags'],
      order: { publishedAt: 'DESC' },
      take: limit,
    });
  }

  async getRelatedArticles(
    articleId: number,
    limit: number = 5,
  ): Promise<Article[]> {
    const article = await this.findOne(articleId);

    if (!article.category && (!article.tags || article.tags.length === 0)) {
      return [];
    }

    const queryBuilder = this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.category', 'category')
      .leftJoinAndSelect('article.tags', 'tags')
      .where('article.id != :articleId', { articleId })
      .andWhere('article.status = :status', { status: ArticleStatus.PUBLISHED })
      .orderBy('article.publishedAt', 'DESC')
      .take(limit);

    // 按分类匹配
    if (article.category) {
      queryBuilder.orWhere('article.categoryId = :categoryId', {
        categoryId: article.category.id,
      });
    }

    // 按标签匹配
    if (article.tags && article.tags.length > 0) {
      const tagIds = article.tags.map((tag) => tag.id);
      queryBuilder
        .innerJoin('article.tags', 'tag')
        .orWhere('tag.id IN (:...tagIds)', { tagIds });
    }

    return await queryBuilder.getMany();
  }
}
