import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import usePagePath from "../hooks/usePagePath";
import useWishContext from "../hooks/useWishContext";
import type { IUserRelation } from "../types/user_relation";
import BaseBottomNav, { type NavItem } from "./BaseBottomNav";

interface BottomNavProps {
    userRelations: IUserRelation[];
}

const BottomNav = ({ userRelations }: BottomNavProps) => {
    const { userRelationId: pathUserRelationId, pagePath } = usePagePath();
    const { clearCurrentWish } = useWishContext();

    const [selected, setSelected] = useState<NavItem>();
    const handleSelect = (_: React.SyntheticEvent, newValue: NavItem) => {
        setSelected(newValue);
    };

    const navigate = useNavigate();
    const userRelationId = pathUserRelationId === null ? (userRelations === undefined ? undefined : userRelations[0].id) : pathUserRelationId;

    const navActions = {
        giving_tickets: () => {
            const url =
                userRelationId !== undefined ? `/user_relations/${pathUserRelationId ?? userRelations![0].id}/giving_tickets` : "/login?to=giving_tickets";
            navigate(url);
            window.scroll({ top: 0 });
        },
        receiving_tickets: () => {
            const url =
                userRelationId !== undefined
                    ? `/user_relations/${pathUserRelationId ?? userRelations![0].id}/receiving_tickets`
                    : "/login?to=receiving_tickets";
            navigate(url);
            window.scroll({ top: 0 });
        },
        wishes: () => {
            clearCurrentWish();
            const url = userRelationId !== undefined ? `/user_relations/${pathUserRelationId ?? userRelations![0].id}/wishes` : "/login?to=wishes";
            navigate(url);
            window.scroll({ top: 0 });
        },
        diaries: () => {
            const url = userRelationId !== undefined ? `/user_relations/${pathUserRelationId ?? userRelations![0].id}/diaries` : "/login?to=diaries";
            navigate(url);
            window.scroll({ top: 0 });
        },
    };

    useEffect(() => {
        setSelected(pagePath === "search" ? undefined : pagePath);
    }, [pagePath]);
    return <BaseBottomNav selectedNavItem={selected} handleSelect={handleSelect} navActions={navActions} />;
};
export default BottomNav;
