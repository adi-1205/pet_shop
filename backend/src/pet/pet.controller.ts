import {
  Controller,
  Get,
  Param,
  Post,
  Delete,
  Body,
  UseGuards,
  Patch,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { PetService } from './pet.service';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { ROLE } from 'generated/prisma/client';
import { CreateSpeciesDto } from './dto/create-species.dto';
import { CreateBreedDto } from './dto/create-breed.dto';
import { CreatePetDto } from './dto/create-pet.dto';
import { UpdatePetDto } from './dto/update-pet.dto';
import { UpdatePetStatusDto } from './dto/update-pet-status.dto';
import { PetListDto } from './dto/pet-list.dto';
import { PetListResponse } from './dto/pet-list.response';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

const multerOptions = {
  storage: diskStorage({
    destination: './uploads',
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(
        null,
        `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`,
      );
    },
  }),
  fileFilter: (req, file, cb) => {
    if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
      return cb(
        new BadRequestException('Only image files are allowed!'),
        false,
      );
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
};

@Controller('pet')
export class PetController {
  constructor(private readonly petService: PetService) {}

  // Species CRUD
  @Post('species')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  async createSpecies(@Body() dto: CreateSpeciesDto) {
    return this.petService.createSpecies(dto);
  }

  @Get('species')
  async getSpeciesList() {
    console.log('\n\n\nHeli\n\n\n\n');
    return this.petService.getSpeciesList();
  }

  @Delete('species/:id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteSpecies(@Param('id') id: string) {
    return this.petService.deleteSpecies(id);
  }

  //Breed CRUD
  @Post('breed')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  async createBreed(@Body() dto: CreateBreedDto) {
    return this.petService.createBreed(dto);
  }

  @Get('breed')
  async getBreedList() {
    return this.petService.getBreedList();
  }

  @Delete('breed/:id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deleteBreed(@Param('id') id: string) {
    return this.petService.deleteBreed(id);
  }

  @Post()
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(FileInterceptor('image', multerOptions))
  async createPet(
    @Body() dto: CreatePetDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      dto.imageUrl = `/uploads/${file.filename}`;
    }
    return this.petService.createPet(dto);
  }

  @Get()
  async getPets(@Query() query: PetListDto): Promise<PetListResponse> {
    return this.petService.getPets(query);
  }

  @Get(':id')
  async getPetById(@Param('id') id: string) {
    return this.petService.getPetById(id);
  }

  @Patch(':id/status')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  async updatePetStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePetStatusDto,
  ) {
    return this.petService.updatePetStatus(id, dto);
  }

  @Patch(':id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @UseInterceptors(FileInterceptor('image', multerOptions))
  async updatePet(
    @Param('id') id: string,
    @Body() dto: UpdatePetDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (file) {
      dto.imageUrl = `/uploads/${file.filename}`;
    }
    return this.petService.updatePet(id, dto);
  }

  @Delete(':id')
  @Roles(ROLE.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  async deletePet(@Param('id') id: string) {
    return this.petService.deletePet(id);
  }
}
