import { CreateUserDto } from "./create-user.dto";
import { PartialType } from "@nestjs/mapped-types" //not installed by default

export class UpdateUserDTO extends PartialType(CreateUserDto){};