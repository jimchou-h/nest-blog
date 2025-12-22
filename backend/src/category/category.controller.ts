import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('分类管理')
@Controller('categories')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @ApiOperation({ summary: '创建分类' })
  create(@Body() createCategoryDto: CreateCategoryDto) {
    return this.categoryService.create(createCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: '获取分类树' })
  findAll() {
    return this.categoryService.findAll();
  }

  @Get('tree')
  @ApiOperation({ summary: '获取完整分类树' })
  getTree() {
    return this.categoryService.getTree();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取分类详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.findOne(id);
  }

  @Get(':id/descendants')
  @ApiOperation({ summary: '获取分类及其所有子分类' })
  getDescendants(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.getDescendants(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新分类' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.categoryService.update(id, updateCategoryDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除分类' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.remove(id);
  }

  @Get(':id/article-count')
  @ApiOperation({ summary: '获取分类下的文章数量统计' })
  getArticleCount(@Param('id', ParseIntPipe) id: number) {
    return this.categoryService.getArticleCount(id);
  }

  @Get('statistics/overview')
  @ApiOperation({ summary: '获取分类统计概览' })
  getStatistics() {
    return this.categoryService.getStatistics();
  }
}
