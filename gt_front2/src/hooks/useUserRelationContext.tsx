import { useCallback, useContext } from "react";
import { UserRelationAPI } from "../apis/UserRelationAPI";
import { UserRelationContext } from "../contexts/user-relation-context";
import useGlobalErrorContext from "./useGlobalErrorContext";

const useUserRelationContext = () => {
    const userRelationContext = useContext(UserRelationContext);
    const { handleAPIError } = useGlobalErrorContext();

    const userRelations = userRelationContext.userRelations;

    const getUserRelations = () => {
        UserRelationAPI.list()
            .then((res) => {
                userRelationContext.setUserRelations(res.data.user_relations);
            })
            .catch(handleAPIError);
    };

    const clearUserRelations = useCallback(() => {
        userRelationContext.setUserRelations(undefined);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return {
        userRelations,
        getUserRelations,
        clearUserRelations,
    };
};

export default useUserRelationContext;
