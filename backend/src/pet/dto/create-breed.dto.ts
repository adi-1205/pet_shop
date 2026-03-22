import { IsString, IsNotEmpty } from 'class-validator';

export class CreateBreedDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    speciesId: string;
}
