import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Article } from '../../article/entities/article.entity';

/**
 * 用户实体类
 * 用于存储系统用户信息
 */
@Entity('users')
export class User {
  /** 用户ID，主键，自增 */
  @PrimaryGeneratedColumn()
  id: number;

  /** 用户名，唯一标识，最大长度50字符 */
  @Column({ unique: true, length: 50 })
  username: string;

  /** 邮箱地址，最大长度100字符 */
  @Column({ length: 100 })
  email: string;

  /** 密码哈希值，最大长度100字符 */
  @Column({ length: 100 })
  password: string;

  /** 账户是否激活，默认true */
  @Column({ default: true })
  isActive: boolean;

  /** 创建时间，自动生成 */
  @CreateDateColumn()
  createdAt: Date;

  /** 最后更新时间，自动更新 */
  @UpdateDateColumn()
  updatedAt: Date;

  /** 用户发表的文章列表，一对多关系 */
  @OneToMany(() => Article, article => article.author)
  articles: Article[];
}
