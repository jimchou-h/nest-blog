import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Tree,
  TreeParent,
  TreeChildren,
} from 'typeorm';
import { Article } from '../../article/entities/article.entity';

/**
 * 分类实体类
 * 用于存储文章分类信息，支持树形结构
 */
@Entity('categories')
@Tree('closure-table')
export class Category {
  /** 分类ID，主键，自增 */
  @PrimaryGeneratedColumn()
  id: number;

  /** 分类名称，最大长度100字符 */
  @Column({ length: 100 })
  name: string;

  /** 分类描述，可为空，最大长度500字符 */
  @Column({ length: 500, nullable: true })
  description: string;

  /** 排序权重，默认0，数值越大越靠前 */
  @Column({ default: 0 })
  sort: number;

  /** 是否激活，默认true */
  @Column({ default: true })
  isActive: boolean;

  /** 创建时间，自动生成 */
  @CreateDateColumn()
  createdAt: Date;

  /** 最后更新时间，自动更新 */
  @UpdateDateColumn()
  updatedAt: Date;

  /** 父级分类，可为空（顶级分类） */
  @TreeParent()
  parent: Category | null;

  /** 子分类列表 */
  @TreeChildren()
  children: Category[];

  /** 该分类下的文章列表，一对多关系 */
  @OneToMany(() => Article, (article) => article.category)
  articles: Article[];
}
