import { IsNotEmpty } from "class-validator";

export class AdoptionDto {
    @IsNotEmpty()
    petId: string;
}