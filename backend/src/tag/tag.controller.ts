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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { TagService, TagQueryOptions } from './tag.service';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';

@ApiTags('标签管理')
@Controller('tags')
export class TagController {
  constructor(private readonly tagService: TagService) {}

  @Post()
  @ApiOperation({ summary: '创建标签' })
  create(@Body() createTagDto: CreateTagDto) {
    return this.tagService.create(createTagDto);
  }

  @Get()
  @ApiOperation({
    summary: '获取标签列表',
    description: '支持分页和关键词搜索',
  })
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
    name: 'keyword',
    required: false,
    type: String,
    description: '搜索关键词',
  })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('keyword') keyword?: string,
  ) {
    const options: TagQueryOptions = {
      page: page ? +page : undefined,
      limit: limit ? +limit : undefined,
      keyword,
    };

    return this.tagService.findAll(options);
  }

  @Get('popular')
  @ApiOperation({ summary: '获取热门标签' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: '返回数量限制',
  })
  getPopularTags(@Query('limit') limit?: number) {
    return this.tagService.getPopularTags(limit ? +limit : 10);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取标签详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tagService.findOne(id);
  }

  @Get('name/:name')
  @ApiOperation({ summary: '根据名称查找标签' })
  findByName(@Param('name') name: string) {
    return this.tagService.findByName(name);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新标签' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateTagDto: UpdateTagDto,
  ) {
    return this.tagService.update(id, updateTagDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除标签' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tagService.remove(id);
  }

  @Post('batch')
  @ApiOperation({ summary: '批量创建标签' })
  batchCreate(@Body() body: { names: string[] }) {
    return this.tagService.batchCreate(body.names);
  }

  @Get('statistics/overview')
  @ApiOperation({ summary: '获取标签统计概览' })
  getStatistics() {
    return this.tagService.getStatistics();
  }
}
