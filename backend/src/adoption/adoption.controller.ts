import { Body, Controller, Post, UseGuards, Get, Query, Patch, Param } from '@nestjs/common';
import { AdoptionService } from './adoption.service';
import { AdoptionDto } from './dto/adoption.dto';
import { AdoptionRequestListDto } from './dto/adoption-request-list.dto';
import { AdoptionListDto } from './dto/adoption-list.dto';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto';
import type { User } from 'generated/prisma/client';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { ROLE } from 'generated/prisma/enums';

@Controller('adoption')
@UseGuards(JwtAuthGuard)
export class AdoptionController {

    constructor(
        private readonly adoptionService: AdoptionService,
    ) {}

    @Post()
    @Roles(ROLE.USER)
    @UseGuards(RolesGuard)
    async applyAdoption(@CurrentUser() currentUser: User, @Body() adoptionDto: AdoptionDto) {
        return this.adoptionService.applyAdoption(currentUser, adoptionDto);
    }

    @Get()
    @Roles(ROLE.ADMIN, ROLE.USER)
    @UseGuards(RolesGuard)
    async getAdoptionRequests(
        @CurrentUser() currentUser: User,
        @Query() query: AdoptionRequestListDto
    ) {
        return this.adoptionService.getAdoptionRequests(currentUser, query);
    }

    @Get('records')
    @Roles(ROLE.ADMIN, ROLE.USER)
    @UseGuards(RolesGuard)
    async getAdoptions(
        @CurrentUser() currentUser: User,
        @Query() query: AdoptionListDto
    ) {
        return this.adoptionService.getAdoptions(currentUser, query);
    }

    @Patch(':id/status')
    @Roles(ROLE.ADMIN)
    @UseGuards(RolesGuard)
    async updateAdoptionStatus(
        @Param('id') id: string,
        @Body() dto: UpdateAdoptionStatusDto,
    ) {
        return this.adoptionService.updateAdoptionStatus(id, dto);
    }
}
