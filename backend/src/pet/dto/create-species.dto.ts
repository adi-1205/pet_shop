import { IsString, IsNotEmpty } from 'class-validator';

export class CreateSpeciesDto {
    @IsString()
    @IsNotEmpty()
    name: string;
}
