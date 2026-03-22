import { IsEnum } from 'class-validator';
import { PetStatus } from 'generated/prisma/client';

export class UpdatePetStatusDto {
    @IsEnum(PetStatus)
    status: PetStatus;
}
