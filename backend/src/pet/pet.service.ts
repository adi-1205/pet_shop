import { Injectable, BadRequestException } from '@nestjs/common';
import { PetStatus } from 'generated/prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { PetListResponse } from './dto/pet-list.response';
import { MESSAGE } from '../common/constants/message.constants';
import { PetListDto } from './dto/pet-list.dto';
import { PetResponse } from './dto/pet.response';
import { CreatePetDto } from './dto/create-pet.dto';
import { CreateSpeciesDto } from './dto/create-species.dto';
import { SpeciesListResponse } from './dto/species-list.response';
import { CreateBreedDto } from './dto/create-breed.dto';
import { BreedListResponse } from './dto/breed-list.response';
import { UpdatePetDto } from './dto/update-pet.dto';
import { UpdatePetStatusDto } from './dto/update-pet-status.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PetService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  private formatPet(pet: any) {
    if (pet && pet.imageUrl && !pet.imageUrl.startsWith('http')) {
      const serverUrl = this.configService.getOrThrow('SERVER_URL');
      pet.imageUrl = `${serverUrl}${pet.imageUrl}`;
    }
    return pet;
  }

  async createPet(dto: CreatePetDto): Promise<PetResponse> {
    const species = await this.prisma.species.findUnique({
      where: { id: dto.speciesId },
    });
    if (!species)
      throw new BadRequestException(MESSAGE.ERROR.SPECIES.NOT_FOUND);

    const breed = await this.prisma.breed.findUnique({
      where: { id: dto.breedId },
    });
    if (!breed) throw new BadRequestException(MESSAGE.ERROR.BREED.NOT_FOUND);

    if (breed.speciesId !== dto.speciesId) {
      throw new BadRequestException(
        'Breed does not belong to the selected species',
      );
    }

    const pet = await this.prisma.pet.create({
      data: dto,
    });

    return {
      success: true,
      message: MESSAGE.SUCCESS.PET.CREATED,
      data: this.formatPet(pet),
    };
  }

  async getPets(query: PetListDto): Promise<PetListResponse> {
    const where: any = {};

    if (query.speciesId) {
      where.speciesId = query.speciesId;
    }

    if (query.breedId) {
      where.breedId = query.breedId;
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { breed: { name: { contains: query.search } } },
      ];
    }

    if (query.ageRange) {
      switch (query.ageRange) {
        case '0-1':
          where.age = { gte: 0, lte: 12 };
          break;
        case '1-2':
          where.age = { gte: 13, lte: 24 };
          break;
        case '2-3':
          where.age = { gte: 25, lte: 36 };
          break;
        case '>3':
          where.age = { gt: 36 };
          break;
      }
    }

    const [pets, total] = await Promise.all([
      this.prisma.pet.findMany({
        where,
        skip: query.offset,
        take: query.limit,
        orderBy: { createdAt: 'desc' },
        include: {
          species: {
            select: { id: true, name: true },
          },
          breed: {
            select: { id: true, name: true },
          },
        },
      }),
      this.prisma.pet.count({ where }),
    ]);

    return {
      success: true,
      message: MESSAGE.SUCCESS.PET.GET_PETS,
      data: {
        items: pets.map((p) => this.formatPet(p)),
        meta: {
          total,
          limit: query.limit,
          page: query.page,
        },
      },
    };
  }

  async getPetById(id: string): Promise<PetResponse> {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      include: {
        species: true,
        breed: true,
      },
    });

    if (!pet) {
      throw new BadRequestException(MESSAGE.ERROR.PET.NOT_FOUND);
    }

    return {
      success: true,
      message: MESSAGE.SUCCESS.PET.GET_PET,
      data: this.formatPet(pet),
    };
  }

  async createSpecies(dto: CreateSpeciesDto) {
    const existing = await this.prisma.species.findUnique({
      where: { name: dto.name },
    });
    if (existing) {
      throw new BadRequestException(MESSAGE.ERROR.SPECIES.ALREADY_EXISTS);
    }
    await this.prisma.species.create({ data: { name: dto.name } });
    return {
      success: true,
      message: MESSAGE.SUCCESS.SPECIES.CREATED,
      data: null,
    };
  }

  async getSpeciesList(): Promise<SpeciesListResponse> {
    const species = await this.prisma.species.findMany();
    return {
      success: true,
      message: MESSAGE.SUCCESS.SPECIES.GET_ALL,
      data: species,
    };
  }

  async deleteSpecies(id: string) {
    const species = await this.prisma.species.findUnique({ where: { id } });
    if (!species) {
      throw new BadRequestException(MESSAGE.ERROR.SPECIES.NOT_FOUND);
    }
    await this.prisma.species.delete({ where: { id } });
    return {
      success: true,
      message: MESSAGE.SUCCESS.SPECIES.DELETED,
      data: null,
    };
  }

  async createBreed(dto: CreateBreedDto) {
    const species = await this.prisma.species.findUnique({
      where: { id: dto.speciesId },
    });
    if (!species) {
      throw new BadRequestException(MESSAGE.ERROR.SPECIES.NOT_FOUND);
    }

    const existing = await this.prisma.breed.findUnique({
      where: {
        name_speciesId: { name: dto.name, speciesId: dto.speciesId },
      },
    });
    if (existing) {
      throw new BadRequestException(MESSAGE.ERROR.BREED.ALREADY_EXISTS);
    }

    await this.prisma.breed.create({
      data: { name: dto.name, speciesId: dto.speciesId },
    });
    return {
      success: true,
      message: MESSAGE.SUCCESS.BREED.CREATED,
      data: null,
    };
  }

  async getBreedList(): Promise<BreedListResponse> {
    const breeds = await this.prisma.breed.findMany({
      include: { species: true },
    });
    return {
      success: true,
      message: MESSAGE.SUCCESS.BREED.GET_ALL,
      data: breeds,
    };
  }

  async deleteBreed(id: string) {
    const breed = await this.prisma.breed.findUnique({ where: { id } });
    if (!breed) {
      throw new BadRequestException(MESSAGE.ERROR.BREED.NOT_FOUND);
    }
    await this.prisma.breed.delete({ where: { id } });
    return {
      success: true,
      message: MESSAGE.SUCCESS.BREED.DELETED,
      data: null,
    };
  }

  async updatePet(id: string, dto: UpdatePetDto): Promise<PetResponse> {
    const pet = await this.prisma.pet.findUnique({ where: { id } });
    if (!pet) {
      throw new BadRequestException(MESSAGE.ERROR.PET.NOT_FOUND);
    }
    const updatedPet = await this.prisma.pet.update({
      where: { id },
      data: dto,
    });
    return {
      success: true,
      message: MESSAGE.SUCCESS.PET.UPDATED,
      data: this.formatPet(updatedPet),
    };
  }

  async deletePet(id: string) {
    const pet = await this.prisma.pet.findUnique({ where: { id } });
    if (!pet) {
      throw new BadRequestException(MESSAGE.ERROR.PET.NOT_FOUND);
    }
    await this.prisma.pet.delete({ where: { id } });
    return {
      success: true,
      message: MESSAGE.SUCCESS.PET.DELETED,
      data: null,
    };
  }

  async updatePetStatus(
    id: string,
    dto: UpdatePetStatusDto,
  ): Promise<PetResponse> {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      include: { adoption: true },
    });

    if (!pet) {
      throw new BadRequestException(MESSAGE.ERROR.PET.NOT_FOUND);
    }

    const updates: any[] = [
      this.prisma.pet.update({
        where: { id },
        data: { status: dto.status },
      }),
    ];

    if (
      pet.status === PetStatus.ADOPTED &&
      dto.status === PetStatus.AVAILABLE
    ) {
      if (pet.adoption) {
        updates.push(
          this.prisma.adoption.update({
            where: { petId: id },
            data: { deletedAt: new Date() },
          }),
        );
      }
    }

    const [updatedPet] = await this.prisma.$transaction(updates);

    return {
      success: true,
      message: MESSAGE.SUCCESS.PET.STATUS_UPDATED,
      data: this.formatPet(updatedPet),
    };
  }
}
