import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Category } from '../../category/entities/category.entity';
import { Tag } from '../../tag/entities/tag.entity';
/**
 * 文章状态枚举
 */
export enum ArticleStatus {
  /** 草稿状态 */
  DRAFT = 'draft',
  /** 已发布状态 */
  PUBLISHED = 'published',
  /** 已归档状态 */
  ARCHIVED = 'archived',
}

/**
 * 文章实体类
 * 用于存储博客文章信息
 */
@Entity('articles')
export class Article {
  /** 文章ID，主键，自增 */
  @PrimaryGeneratedColumn()
  id: number;

  /** 文章标题，最大长度200字符 */
  @Column({ length: 200 })
  title: string;

  /** 文章内容，长文本格式 */
  @Column({ type: 'text' })
  content: string;

  /** 文章摘要，可为空，长文本格式 */
  @Column({ type: 'text', nullable: true })
  summary: string;

  /** 封面图片URL，可为空，最大长度500字符 */
  @Column({ length: 500, nullable: true })
  coverImage: string;

  /** 浏览量统计，默认0 */
  @Column({ default: 0 })
  viewCount: number;

  /** 点赞数统计，默认0 */
  @Column({ default: 0 })
  likeCount: number;

  /** 文章状态，枚举类型，默认草稿 */
  @Column({
    type: 'enum',
    enum: ArticleStatus,
    default: ArticleStatus.DRAFT,
  })
  status: ArticleStatus;

  /** 是否置顶，默认false */
  @Column({ default: false })
  isTop: boolean;

  /** 发布时间，可为空（草稿状态下为空） */
  @Column({ nullable: true })
  publishedAt: Date;

  /** 创建时间，自动生成 */
  @CreateDateColumn()
  createdAt: Date;

  /** 最后更新时间，自动更新 */
  @UpdateDateColumn()
  updatedAt: Date;

  /** 文章作者，多对一关系 */
  @ManyToOne(() => User, (user) => user.articles)
  author: User;

  /** 文章分类，可为空，多对一关系 */
  @ManyToOne(() => Category, (category) => category.articles, {
    nullable: true,
  })
  category: Category | null;

  /** 文章标签，多对多关系 */
  @ManyToMany(() => Tag, (tag) => tag.articles)
  @JoinTable({
    name: 'article_tags',
    joinColumn: { name: 'article_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' },
  })
  tags: Tag[];
}
