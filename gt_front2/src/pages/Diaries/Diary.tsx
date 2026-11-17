import styled from "@emotion/styled";
import EditIcon from "@mui/icons-material/Edit";
import { Badge, Box, Card, CardContent, Chip, Grid, IconButton, Typography } from "@mui/material";
import { format } from "date-fns";
import { memo, useEffect, useRef, useState } from "react";
import useDiaryContext from "../../hooks/useDiaryContext";
import useOnScreen from "../../hooks/useOnScreen";
import type { DiaryStatus, IDiary } from "../../types/diary";
import EditDiaryDialog from "./EditDiaryDialog";
import MoonPhase from "./MoonPhase";

interface DiaryProps {
    diary: IDiary;
    firstUnreadDiaryRef?: React.MutableRefObject<HTMLDivElement | null>;
}

const Diary = ({ diary, firstUnreadDiaryRef }: DiaryProps) => {
    const [isEditDiaryDialogOpen, setIsEditDiaryDialogOpen] = useState(false);

    const { readDiary } = useDiaryContext();

    const ref = useRef(null);
    const observeVisibility = diary.status !== "Read";
    const { isVisible } = useOnScreen(ref, observeVisibility);
    const [prevStatus, setPrevStatus] = useState<DiaryStatus | null>(null);
    const date = new Date(diary.date);

    return (
        <StyledGrid size={{ xs: 12, sm: 6, md: 4 }} ref={firstUnreadDiaryRef}>
            {["Unread", "Edited"].includes(prevStatus ?? diary.status) && (
                <StatusBadge
                    text={(prevStatus ?? diary.status) === "Unread" ? "NEW!!" : "Edited!!"}
                    isPrevStatus={prevStatus !== null}
                    isVisible={isVisible}
                    readDiary={async () => {
                        setPrevStatus(diary.status);
                        readDiary(diary).catch((_) => {});
                    }}
                />
            )}
            <Card className="card">
                <CardContent>
                    <MoonPhase date={date} />
                    <div className="relative-div">
                        <Typography className="diary-date">{format(date, "yyyy-MM-dd E")}</Typography>
                        <IconButton className="edit-button" onClick={() => setIsEditDiaryDialogOpen(true)}>
                            <EditIcon />
                        </IconButton>
                    </div>
                    <Box className="tags-div">
                        {diary.tags.map((tag) => (
                            <Chip key={tag.id} label={tag.text} />
                        ))}
                    </Box>
                    <Typography className="diary-description">{diary.entry}</Typography>
                    <span ref={ref} />
                </CardContent>
            </Card>
            {isEditDiaryDialogOpen && (
                <EditDiaryDialog
                    onClose={() => {
                        setIsEditDiaryDialogOpen(false);
                    }}
                    diary={diary}
                />
            )}
        </StyledGrid>
    );
};

const StyledGrid = styled(Grid)`
    .badge {
        display: block;
        margin-right: 28px;
    }
    .card {
        height: 100%;
        display: flex;
        flex-direction: column;
        position: relative;
    }

    .relative-div {
        position: relative;
    }

    .diary-date {
        padding-top: 8px;
        padding-bottom: 16px;
    }

    .edit-button {
        position: absolute;
        top: -8px;
        right: -7px;
    }

    .tags-div {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-bottom: 16px;
    }

    .diary-description {
        text-align: start;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }
`;

const StatusBadge = ({
    text,
    isPrevStatus,
    isVisible,
    readDiary,
}: {
    text: string;
    isPrevStatus: boolean;
    isVisible: boolean;
    readDiary: () => Promise<void>;
}) => {
    const [timer, setTimer] = useState<number | null>(null);

    // biome-ignore lint/correctness/useExhaustiveDependencies: <timer => infinite loop; readDiary => one loop after readDiary execution>
    useEffect(() => {
        if (isVisible) {
            setTimer(setTimeout(readDiary, 3000));
        }
        if (!isVisible && timer !== null) {
            clearTimeout(timer);
        }
    }, [isVisible]);

    return <Badge className="badge" color="primary" sx={isPrevStatus ? { opacity: 0.45, transition: "0.5s", zIndex: 100 } : {}} badgeContent={text} />;
};

export default memo(Diary);
