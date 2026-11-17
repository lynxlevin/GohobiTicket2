import { css } from "@emotion/react";
import styled from "@emotion/styled";
import EditIcon from "@mui/icons-material/Edit";
import { Badge, Button, Card, CardActions, CardContent, Grid, IconButton, Typography } from "@mui/material";
import { format } from "date-fns";
import { memo, useEffect, useRef, useState } from "react";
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
    const [prevStatus, setPrevStatus] = useState<TicketStatus | null>(null);

    return (
        <StyledGrid size={{ xs: 12, sm: 6, md: 4 }} status={ticket.status}>
            {relationKind === "Giving" && ticket.status === "Draft" && <Badge className="badge" color="primary" badgeContent="Draft" />}
            {relationKind === "Receiving" && ["Unread", "Edited"].includes(prevStatus ?? ticket.status) && (
                <ReceivingTicketStatusBadge
                    text={(prevStatus ?? ticket.status) === "Unread" ? "NEW!!" : "Edited!!"}
                    isPrevStatus={prevStatus !== null}
                    isVisible={isVisible}
                    readTicket={async () => {
                        setPrevStatus(ticket.status);
                        await readTicket(ticket).catch((_) => {});
                    }}
                />
            )}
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

const ReceivingTicketStatusBadge = ({
    text,
    isPrevStatus,
    isVisible,
    readTicket,
}: {
    text: string;
    isPrevStatus: boolean;
    isVisible: boolean;
    readTicket: () => Promise<void>;
}) => {
    const [timer, setTimer] = useState<number | null>(null);

    // biome-ignore lint/correctness/useExhaustiveDependencies: <timer => infinite loop; readTicket => one loop after readTicket execution>
    useEffect(() => {
        if (isVisible) {
            setTimer(setTimeout(readTicket, 3000));
        }
        if (!isVisible && timer !== null) {
            clearTimeout(timer);
        }
        return () => {
            if (timer !== null) clearTimeout(timer);
        };
    }, [isVisible]);

    return <Badge className="badge" color="primary" sx={isPrevStatus ? { opacity: 0.45, transition: "0.5s", zIndex: 100 } : {}} badgeContent={text} />;
};

export default memo(Ticket);
