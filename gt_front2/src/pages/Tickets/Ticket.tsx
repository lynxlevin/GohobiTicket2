import { css } from "@emotion/react";
import styled from "@emotion/styled";
import EditIcon from "@mui/icons-material/Edit";
import { Badge, Button, Card, CardActions, CardContent, Grid, IconButton, Typography } from "@mui/material";
import { format } from "date-fns";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import useOnScreen from "../../hooks/useOnScreen";
import useTicketContext from "../../hooks/useTicketContext";
import type { ITicket, TicketStatus } from "../../types/ticket";
import type { IUserRelation, RelationKind } from "../../types/user_relation";
import EditDialog from "./EditDialog";
import SpecialStamp from "./SpecialStamp";
import UseDetailDialog from "./UseDetailDialog";
import UseDialog from "./UseDialog";

interface TicketProps {
    ticket: ITicket;
    relationKind: RelationKind;
    currentUserRelation: IUserRelation;
}

const Ticket = ({ ticket, relationKind, currentUserRelation }: TicketProps) => {
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isUseDialogOpen, setIsUseDialogOpen] = useState(false);
    const [isUseDetailDialogOpen, setIsUseDetailDialogOpen] = useState(false);
    const { readTicket } = useTicketContext();

    const ref = useRef(null);
    const observeVisibility = relationKind === "Receiving" && ticket.status !== "Read";
    const { isVisible } = useOnScreen(ref, observeVisibility);
    const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
    const [prevStatus, setPrevStatus] = useState<TicketStatus | null>(null);

    useEffect(() => {
        if (relationKind === "Giving") return;
        if (isVisible) {
            setTimer(
                setTimeout(async () => {
                    setPrevStatus(ticket.status);
                    await readTicket(ticket).catch((_) => {});
                }, 3000),
            );
        }
        if (!isVisible && timer !== null) {
            clearTimeout(timer);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isVisible, relationKind]);

    const getStatusBadge = useMemo(() => {
        const status = prevStatus ? prevStatus : ticket.status;
        if (status === "Read") return <></>;

        let text;
        if (status === "Unread") {
            text = "NEW!!";
        } else if (status === "Edited") {
            text = "Edited!!";
        } else if (status === "Draft") {
            text = "Draft";
        }
        return <Badge className="badge" color="primary" sx={prevStatus ? { opacity: 0.45, transition: "0.5s", zIndex: 100 } : {}} badgeContent={text} />;
    }, [prevStatus, ticket.status]);

    return (
            {relationKind === "Giving" && ticket.status === "Draft" && getStatusBadge}
            {relationKind === "Receiving" && ticket.status !== "Draft" && getStatusBadge}
        <StyledGrid size={{ xs: 12, sm: 6, md: 4 }} status={ticket.status}>
            <Card className="card">
                <CardContent>
                    <div className="relative-div">
                        <Typography className="ticket-date">{format(new Date(ticket.gift_date), "yyyy-MM-dd E")}</Typography>
                        {relationKind === "Giving" && ticket.wish === null && (
                            <IconButton className="edit-button" onClick={() => setIsEditDialogOpen(true)}>
                                <EditIcon />
                            </IconButton>
                        )}
                    </div>
                    <Typography className="ticket-description">{ticket.description}</Typography>
                </CardContent>
                {relationKind === "Receiving" && ticket.wish === null && (
                    <CardActions ref={ref} className="use-button">
                        <Button variant="contained" onClick={() => setIsUseDialogOpen(true)}>
                            このチケットを使う
                        </Button>
                    </CardActions>
                )}
                {ticket.wish !== null && (
                    <CardActions className="use-button">
                        <Button variant="outlined" onClick={() => setIsUseDetailDialogOpen(true)}>
                            おねがいの内容を見る
                        </Button>
                    </CardActions>
                )}
                {ticket.is_special && <SpecialStamp randKey={ticket.id} />}
            </Card>
            {isEditDialogOpen && (
                <EditDialog
                    onClose={() => {
                        setIsEditDialogOpen(false);
                    }}
                    ticket={ticket}
                />
            )}
            {isUseDialogOpen && (
                <UseDialog
                    onClose={() => {
                        setIsUseDialogOpen(false);
                    }}
                    currentUserRelation={currentUserRelation}
                    ticket={ticket}
                />
            )}
            {isUseDetailDialogOpen && (
                <UseDetailDialog
                    onClose={() => {
                        setIsUseDetailDialogOpen(false);
                    }}
                    ticket={ticket}
                />
            )}
        </StyledGrid>
    );
};

const StyledGrid = styled(Grid)((props: { status: string }) => {
    const draftCardBGC =
        props.status === "Draft"
            ? css`
                  background-color: rgb(245, 245, 245);
              `
            : css``;
    return css`
        .badge {
            display: block;
            margin-right: 28px;
        }
        .card {
            height: 100%;
            display: flex;
            flex-direction: column;
            position: relative;
            ${draftCardBGC};
        }

        .relative-div {
            position: relative;
        }

        .ticket-date {
            padding-top: 8px;
            padding-bottom: 16px;
        }

        .edit-button {
            position: absolute;
            top: -8px;
            right: -7px;
        }

        .ticket-description {
            text-align: start;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
        }

        .use-button {
            justify-content: center;
            margin-bottom: 8px;
        }
    `;
});

export default memo(Ticket);
