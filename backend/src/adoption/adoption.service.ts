import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AdoptionDto } from './dto/adoption.dto';
import { User, AdoptionStatus, PetStatus, ROLE } from 'generated/prisma/client';
import { AdoptionResponse } from './dto/adoption.request';
import { AdoptionRequestListDto } from './dto/adoption-request-list.dto';
import { AdoptionRequestListResponse } from './dto/adoption-request-list.response';
import { AdoptionListDto } from './dto/adoption-list.dto';
import { AdoptionListResponse } from './dto/adoption-list.response';
import { MESSAGE } from 'src/common/constants/message.constants';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto';

@Injectable()
export class AdoptionService {
    constructor(
        private readonly prisma: PrismaService,
    ) {}

    async applyAdoption(currentUser: User, adoptionDto: AdoptionDto): Promise<AdoptionResponse> {
        const { petId } = adoptionDto;

        const pet = await this.prisma.pet.findUnique({
            where: {
                id: petId,
            },
            include: {
                adoption: true,
            },
        });

        if (!pet) {
            throw new BadRequestException(MESSAGE.ERROR.PET.NOT_FOUND);
        }
        
        if (pet.adoption) {
            throw new BadRequestException(MESSAGE.ERROR.PET.ALREADY_ADOPTED);
        }

        const existingRequest = await this.prisma.adoptionRequest.findFirst({
            where: {
                userId: currentUser.id,
                petId,
            }
        });

        if (existingRequest) {
            throw new BadRequestException(MESSAGE.ERROR.ADOPTION.ALREADY_REQUESTED);
        }
    
        await this.prisma.adoptionRequest.create({
            data: {
                petId,
                userId: currentUser.id,
            },
        });

        return {
            success: true,
            message: MESSAGE.SUCCESS.ADOPTION.CREATE_REQUEST,
            data: null,
        };
    }

    async getAdoptionRequests(currentUser: User, query: AdoptionRequestListDto): Promise<AdoptionRequestListResponse> {
        const where = currentUser.role === ROLE.USER ? { userId: currentUser.id } : {};

        const [requests, total] = await Promise.all([
            this.prisma.adoptionRequest.findMany({
                where,
                skip: query.offset,
                take: query.limit,
                include: {
                    pet: {
                        include: {
                            species: true,
                            breed: true,
                        }
                    }
                }
            }),
            this.prisma.adoptionRequest.count({ where }),
        ]);

        return {
            success: true,
            message: MESSAGE.SUCCESS.ADOPTION.GET_REQUESTS,
            data: {
                items: requests,
                meta: {
                    total,
                    limit: query.limit,
                    page: query.page,
                },
            },
        };
    }

    async getAdoptions(currentUser: User, query: AdoptionListDto): Promise<AdoptionListResponse> {
        const where = currentUser.role === ROLE.USER ? { userId: currentUser.id } : {};

        const [adoptions, total] = await Promise.all([
            this.prisma.adoption.findMany({
                where,
                skip: query.offset,
                take: query.limit,
                include: {
                    pet: {
                        include: {
                            species: true,
                            breed: true,
                        }
                    }
                }
            }),
            this.prisma.adoption.count({ where }),
        ]);

        return {
            success: true,
            message: 'Adoptions retrieved successfully',
            data: {
                items: adoptions,
                meta: {
                    total,
                    limit: query.limit,
                    page: query.page,
                },
            },
        };
    }

    async updateAdoptionStatus(requestId: string, dto: UpdateAdoptionStatusDto) {
        const request = await this.prisma.adoptionRequest.findUnique({
            where: { id: requestId },
            include: { pet: { include: { adoption: true } } },
        });

        if (!request) {
            throw new BadRequestException(MESSAGE.ERROR.ADOPTION.REQUEST_NOT_FOUND);
        }

        if (request.status !== AdoptionStatus.PENDING) {
            throw new BadRequestException(MESSAGE.ERROR.ADOPTION.ALREADY_PROCESSED);
        }

        if (dto.status === AdoptionStatus.APPROVED) {
            if (request.pet.adoption) {
                throw new BadRequestException(MESSAGE.ERROR.PET.ALREADY_ADOPTED);
            }

            await this.prisma.$transaction([
                this.prisma.adoptionRequest.update({
                    where: { id: requestId },
                    data: { status: AdoptionStatus.APPROVED },
                }),
                this.prisma.adoption.create({
                    data: {
                        userId: request.userId,
                        petId: request.petId,
                    },
                }),
                this.prisma.pet.update({
                    where: { id: request.petId },
                    data: { status: PetStatus.ADOPTED },
                }),
                this.prisma.adoptionRequest.updateMany({
                    where: {
                        petId: request.petId,
                        id: { not: requestId },
                        status: AdoptionStatus.PENDING,
                    },
                    data: { status: AdoptionStatus.REJECTED },
                }),
            ]);
        } else if (dto.status === AdoptionStatus.REJECTED) {
            await this.prisma.adoptionRequest.update({
                where: { id: requestId },
                data: { status: AdoptionStatus.REJECTED },
            });
        }

        return {
            success: true,
            message: MESSAGE.SUCCESS.ADOPTION.UPDATE_STATUS,
            data: null,
        };
    }
}

