import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
} from 'typeorm';
import { Article } from '../../article/entities/article.entity';

/**
 * 标签实体类
 * 用于存储文章标签信息
 */
@Entity('tags')
export class Tag {
  /** 标签ID，主键，自增 */
  @PrimaryGeneratedColumn()
  id: number;

  /** 标签名称，唯一，最大长度50字符 */
  @Column({ length: 50, unique: true })
  name: string;

  /** 标签颜色，十六进制格式，默认灰色 */
  @Column({ length: 7, default: '#666666' })
  color: string;

  /** 标签描述，最大长度255字符 */
  @Column({ length: 255, default: '' })
  description: string;

  /** 使用次数统计，默认0 */
  @Column({ default: 0 })
  usageCount: number;

  /** 创建时间，自动生成 */
  @CreateDateColumn()
  createdAt: Date;

  /** 最后更新时间，自动更新 */
  @UpdateDateColumn()
  updatedAt: Date;

  /** 使用该标签的文章列表，多对多关系 */
  @ManyToMany(() => Article, (article) => article.tags)
  articles: Article[];
}
