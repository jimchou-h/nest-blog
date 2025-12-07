import { BadRequestException } from '@nestjs/common';

export function checkIdValidity(id: string): void {
  if (!/^\d+$/.test(id)) {
    throw new BadRequestException(`无效的用户ID: ${id}`);
  }
}
