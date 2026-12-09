import { z } from "zod";
import { sessionUser } from "../../../entities/authenticated-account";

export { sessionUser, type SessionUser, type AuthUser } from "../../../entities/authenticated-account";
export const sessionResponse = z.object({ me: sessionUser.nullable() });
