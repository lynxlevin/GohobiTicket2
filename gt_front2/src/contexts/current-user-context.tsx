import { createContext } from "react";
import type { IUser } from "../types/user";
import type { IUserRelation } from "../types/user_relation";

interface CurrentUserContextType {
    me: IUser;
    userRelations: IUserRelation[];
}

export const CurrentUserContext = createContext({
    me: undefined,
    userRelations: undefined,
} as unknown as CurrentUserContextType);
