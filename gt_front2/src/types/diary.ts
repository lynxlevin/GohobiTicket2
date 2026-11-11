export type DiaryStatus = "Unread" | "Edited" | "Read";

export interface IDiary {
    id: string;
    entry: string;
    date: string;
    tags: IDiaryTag[];
    status: DiaryStatus;
}

export interface IDiariesForMonth {
    [yearMonth: string]: IDiary[];
}

export interface IDiaryTag {
    id: string;
    text: string;
    sort_no: number;
}
