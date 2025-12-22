import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ArticleService, ArticleQueryOptions } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { ArticleStatus } from './entities/article.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthGuard } from '@nestjs/passport';

interface AuthenticatedRequest {
  user: {
    id: number;
    username: string;
  };
}

@ApiTags('文章管理')
@Controller('articles')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Post()
  @ApiOperation({ summary: '创建文章', description: '需要登录权限' })
  create(
    @Body() createArticleDto: CreateArticleDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.articleService.create(createArticleDto, req.user.id);
  }
  @Get()
  @ApiOperation({ summary: '获取文章列表', description: '支持分页和条件查询' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '页码',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '每页数量',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: ArticleStatus,
    description: '文章状态',
  })
  @ApiQuery({
    name: 'categoryId',
    required: false,
    type: Number,
    description: '分类ID',
  })
  @ApiQuery({
    name: 'tagIds',
    required: false,
    type: [Number],
    description: '标签ID数组',
  })
  @ApiQuery({
    name: 'keyword',
    required: false,
    type: String,
    description: '搜索关键词',
  })
  @ApiQuery({
    name: 'authorId',
    required: false,
    type: Number,
    description: '作者ID',
  })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('status') status?: ArticleStatus,
    @Query('categoryId') categoryId?: number,
    @Query('tagIds') tagIds?: string,
    @Query('keyword') keyword?: string,
    @Query('authorId') authorId?: number,
  ) {
    const options: ArticleQueryOptions = {
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      status,
      categoryId: categoryId ? +categoryId : undefined,
      tagIds: tagIds ? tagIds.split(',').map((id) => +id) : undefined,
      keyword,
      authorId: authorId ? +authorId : undefined,
    };

    return this.articleService.findAll(options);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取文章详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '更新文章', description: '需要登录权限' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateArticleDto: UpdateArticleDto,
  ) {
    return this.articleService.update(id, updateArticleDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '删除文章', description: '需要登录权限' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.remove(id);
  }

  @Post(':id/view')
  @ApiOperation({ summary: '增加文章浏览量' })
  incrementViewCount(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.incrementViewCount(id);
  }

  @Post(':id/like')
  @ApiOperation({ summary: '点赞文章' })
  toggleLike(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.toggleLike(id);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '发布文章', description: '需要登录权限' })
  publish(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.publish(id);
  }

  @Post(':id/unpublish')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '取消发布文章', description: '需要登录权限' })
  unpublish(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.unpublish(id);
  }

  @Post(':id/top')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: '切换置顶状态', description: '需要登录权限' })
  toggleTop(@Param('id', ParseIntPipe) id: number) {
    return this.articleService.toggleTop(id);
  }

  @Get('search/suggestions')
  @ApiOperation({ summary: '获取搜索建议' })
  @ApiQuery({
    name: 'keyword',
    required: true,
    type: String,
    description: '搜索关键词',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '返回数量限制',
  })
  getSearchSuggestions(
    @Query('keyword') keyword: string,
    @Query('limit') limit?: number,
  ) {
    return this.articleService.getSearchSuggestions(
      keyword,
      limit ? +limit : 5,
    );
  }

  @Get('popular/list')
  @ApiOperation({ summary: '获取热门文章列表' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '返回数量限制',
  })
  getPopularArticles(@Query('limit') limit?: number) {
    return this.articleService.getPopularArticles(limit ? +limit : 10);
  }

  @Get('recent/list')
  @ApiOperation({ summary: '获取最新文章列表' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '返回数量限制',
  })
  getRecentArticles(@Query('limit') limit?: number) {
    return this.articleService.getRecentArticles(limit ? +limit : 10);
  }

  @Get(':id/related')
  @ApiOperation({ summary: '获取相关文章' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '返回数量限制',
  })
  getRelatedArticles(
    @Param('id', ParseIntPipe) id: number,
    @Query('limit') limit?: number,
  ) {
    return this.articleService.getRelatedArticles(id, limit ? +limit : 5);
  }
}
