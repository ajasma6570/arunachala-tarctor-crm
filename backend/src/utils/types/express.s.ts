/* eslint-disable @typescript-eslint/no-namespace */
import { Role } from "./domainTypes";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        role: Role;
      };
    }
  }
}

export { };
