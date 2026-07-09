import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm"; 
import { Repository, In } from "typeorm"; 
import { Roles } from "./roles.entity";
import { UpdateRoleDto } from "./dto/update-role.dto";


@Injectable()
export class RolesService {
  logger:Logger;

  constructor(
    @InjectRepository(Roles)
    private roleRepository: Repository<Roles>
  ) {
    this.logger = new Logger(RolesService.name);
  } 
  
  // Find roles 
  // if specific return asked roles
  // else return all roles
  findRoles(roles:string[]=[]):Promise<Roles[]>{
    this.logger.log(`findRoles()`, roles);
    if (roles.length === 0){
      return this.roleRepository.find();
    }
    return this.roleRepository.find({where:{rl_name:In(roles)}});
  }

  createRoles(role:string, description?:string):Promise<any>{ //todo: change types
    const newRole = this.roleRepository.create({rl_name:role, rl_description:description});
    return this.roleRepository.save(newRole);
  }

  updateRole(id:number, role:UpdateRoleDto):Promise<any>{ //todo: change types
    return this.roleRepository.update(id, {rl_name:role.name, rl_description:role?.description});
  }

  deleteRole(id:number):Promise<any>{ //todo: change types
    return this.roleRepository.delete(id);
  }
}                  