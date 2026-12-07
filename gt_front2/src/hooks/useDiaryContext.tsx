import { endOfMonth, format, parse, startOfMonth } from "date-fns";
import { useCallback, useContext, useMemo } from "react";
import { type CreateDiaryRequest, DiaryAPI, type UpdateDiaryRequest } from "../apis/DiaryAPI";
import { DiaryContext } from "../contexts/diary-context";
import type { IDiariesForMonth, IDiary } from "../types/diary";
import useGlobalErrorContext from "./useGlobalErrorContext";

const useDiaryContext = () => {
    const diaryContext = useContext(DiaryContext);
    const { handleAPIError, handleAPIErrorThrowing } = useGlobalErrorContext();

    const diariesByMonth = diaryContext.diariesByMonth;

    const clearDiaryCache = useCallback(() => {
        diaryContext.setDiariesByMonth(undefined);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const unreadDiaries = useMemo((): IDiariesForMonth => {
        if (diariesByMonth === undefined) return {};
        const toBe: IDiariesForMonth = {};
        for (const [key, diaries] of Object.entries(diariesByMonth)) {
            toBe[key] = diaries.filter((diary) => diary.status !== "Read");
        }
        return toBe;
    }, [diariesByMonth]);

    const getDiariesByMonth = useCallback(
        async (userRelationId: number, yearMonth: string) => {
            const firstOfMonth = startOfMonth(parse(yearMonth, "yyyyMM", new Date()));
            DiaryAPI.list({ userRelationId, dateGte: firstOfMonth, dateLte: endOfMonth(firstOfMonth) })
                .then(({ data: diaries }) => {
                    diaryContext.setDiariesByMonth((prev) => {
                        const toBe = { ...prev };
                        toBe[yearMonth] = diaries;
                        return toBe;
                    });
                })
                .catch(handleAPIError);
        },
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [diaryContext.setDiariesByMonth],
    );

    const createDiary = async (data: CreateDiaryRequest) => {
        await DiaryAPI.create(data)
            .then(({ data: diary }) => {
                const yearMonth = format(new Date(diary.date), "yyyyMM");
                diaryContext.setDiariesByMonth((prev) => {
                    const toBe = { ...prev };
                    if (toBe[yearMonth] === undefined) {
                        toBe[yearMonth] = [diary];
                    } else {
                        toBe[yearMonth].push(diary);
                        toBe[yearMonth] = toBe[yearMonth].sort((a, b) => (a.date > b.date ? -1 : 1));
                    }
                    return toBe;
                });
            })
            .catch(handleAPIErrorThrowing);
    };

    const updateDiary = async (diary: IDiary, data: UpdateDiaryRequest) => {
        const originalYearMonth = format(new Date(diary.date), "yyyyMM");
        await DiaryAPI.update(diary.id, data)
            .then(({ data: newDiary }) => {
                const yearMonth = format(new Date(newDiary.date), "yyyyMM");
                diaryContext.setDiariesByMonth((prev) => {
                    const toBe = { ...prev };
                    if (toBe[originalYearMonth] !== undefined) {
                        const originalIndex = toBe[originalYearMonth].findIndex((d) => d.id === diary.id);
                        if (originalIndex > -1) toBe[originalYearMonth].splice(originalIndex, 1);
                    }
                    if (toBe[yearMonth] !== undefined) {
                        toBe[yearMonth] = [newDiary, ...toBe[yearMonth]].sort((a, b) => {
                            return a.date > b.date ? -1 : 1;
                        });
                    }
                    return toBe;
                });
            })
            .catch(handleAPIErrorThrowing);
    };

    const readDiary = async (diary: IDiary) => {
        await DiaryAPI.markRead(diary.id)
            .then(() => {
                diaryContext.setDiariesByMonth((prev) => {
                    const yearMonth = format(new Date(diary.date), "yyyyMM");
                    const toBe = { ...prev };
                    const target = toBe[yearMonth].find((d) => d.id === diary.id);
                    if (target !== undefined) target.status = "Read";
                    return toBe;
                });
            })
            .catch(handleAPIErrorThrowing);
    };

    const deleteDiary = async (diary: IDiary) => {
        const originalYearMonth = format(new Date(diary.date), "yyyyMM");
        await DiaryAPI.delete(diary.id)
            .then(() => {
                diaryContext.setDiariesByMonth((prev) => {
                    const toBe = { ...prev };
                    toBe[originalYearMonth] = toBe[originalYearMonth].filter((d) => d.id !== diary.id);
                    return toBe;
                });
            })
            .catch(handleAPIErrorThrowing);
    };

    return {
        diariesByMonth,
        unreadDiaries,
        getDiariesByMonth,
        createDiary,
        updateDiary,
        readDiary,
        deleteDiary,
        clearDiaryCache,
    };
};

export default useDiaryContext;
