import { IsEnum } from 'class-validator';
import { AdoptionStatus } from 'generated/prisma/client';

export class UpdateAdoptionStatusDto {
    @IsEnum(AdoptionStatus)
    status: AdoptionStatus;
}
