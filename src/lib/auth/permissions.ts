export const ROLES=["owner","admin","faculty","operator","auditor"]as const;export type Role=(typeof ROLES)[number];
export const PERMISSIONS=["overview:read","students:read","students:lookup","students:write","classes:write","rfid:manage","attendance:read","attendance:write","attendance:request-correction","attendance:approve-correction","reports:read","attendance:export","devices:read","devices:manage","members:manage","roles:manage","institution:manage","audit:read","profile:manage"]as const;export type Permission=(typeof PERMISSIONS)[number];
const owner:readonly Permission[]=PERMISSIONS,admin:readonly Permission[]=PERMISSIONS.filter(p=>p!=="institution:manage");
const faculty:readonly Permission[]=["overview:read","students:read","attendance:read","attendance:write","attendance:request-correction","reports:read","attendance:export","devices:read","profile:manage"];
const operator:readonly Permission[]=["overview:read","students:lookup","attendance:read","devices:read","profile:manage"];
const auditor:readonly Permission[]=["overview:read","students:read","attendance:read","reports:read","attendance:export","devices:read","audit:read","profile:manage"];
const matrix:Record<Role,readonly Permission[]>={owner,admin,faculty,operator,auditor};
/** UI affordance only; database RLS and server-side authorization are authoritative. */
export function can(role:Role|null|undefined,p:Permission):boolean{return role?matrix[role].includes(p):false;}
export function canAssignRole(actor:Role,target:Role):boolean{if(target==="owner")return false;if(actor==="owner")return true;return actor==="admin"&&["faculty","operator","auditor"].includes(target);}
