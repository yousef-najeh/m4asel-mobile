import { useEffect, useMemo } from "react";
import { useTimeSlots } from "../hooks/useTimeSlots";
import HourMinutePicker, { type HoursMap } from "@/src/shared/components/HourMinutePicker";
import { toHHMM } from "@/src/utils/helpers";

export default function BookingTimePicker({washerId, serviceId, date, selectedTime, onSelectTime}: {
    washerId:string; serviceId:number; date:string;
    selectedTime:string | null; onSelectTime:(time:string | null) => void;
}) {
    const {data, isLoading, isError, refetch} = useTimeSlots(washerId, serviceId, date);
    const {hours, slots} = useMemo(() => {
        const hours: HoursMap = {};
        const slots = new Map<string, string>();
        for (const slot of data ?? []) {
            const time = toHHMM(slot);
            if (!time || slots.has(time)) continue;
            const [hour, minute] = time.split(":");
            (hours[hour] ??= []).push(minute);
            slots.set(time, slot);
        }
        for (const minutes of Object.values(hours)) minutes.sort();
        return {hours, slots};
    }, [data]);
    const value = !isError && selectedTime && data?.includes(selectedTime) ? selectedTime : "";
    useEffect(() => {
        const next = !isError && data?.length ? value || data[0] : null;
        if (next !== selectedTime) onSelectTime(next);
    }, [data,isError,onSelectTime,selectedTime,value]);
    if (isLoading) return <p className="booking-message" role="status">جارٍ تحميل الأوقات…</p>;
    if (isError) return <div className="booking-message" role="alert">تعذر تحميل الأوقات. <button onClick={() => refetch()}>إعادة المحاولة</button></div>;
    if (!data?.length) return <p className="booking-message" role="status">لا توجد أوقات متاحة في هذا اليوم</p>;
    return <div className="booking-clock" dir="ltr">
        <HourMinutePicker hours={hours} value={toHHMM(value || data[0])}
            onChange={time => onSelectTime(slots.get(time) ?? null)} />
    </div>;
}
