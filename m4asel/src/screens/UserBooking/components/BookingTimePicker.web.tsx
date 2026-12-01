import { useEffect } from "react";
import { useTimeSlots } from "../hooks/useTimeSlots";
import { formatSlotTime } from "../utils";

export default function BookingTimePicker({washerId, serviceId, date, selectedTime, onSelectTime}: {
    washerId:string; serviceId:number; date:string;
    selectedTime:string | null; onSelectTime:(time:string | null) => void;
}) {
    const {data, isLoading, isError, refetch} = useTimeSlots(washerId, serviceId, date);
    const value = !isError && selectedTime && data?.includes(selectedTime) ? selectedTime : "";
    useEffect(() => {
        const next = !isError && data?.length ? value || data[0] : null;
        if (next !== selectedTime) onSelectTime(next);
    }, [data,isError,onSelectTime,selectedTime,value]);
    if (isLoading) return <p className="booking-message" role="status">جارٍ تحميل الأوقات…</p>;
    if (isError) return <div className="booking-message" role="alert">تعذر تحميل الأوقات. <button onClick={() => refetch()}>إعادة المحاولة</button></div>;
    if (!data?.length) return <p className="booking-message" role="status">لا توجد أوقات متاحة في هذا اليوم</p>;
    return <select className="booking-slot" dir="rtl" aria-label="اختر الساعة" value={value || data[0]}
        onChange={event => onSelectTime(event.target.value)}>
        {data.map(slot => <option key={slot} value={slot}>{formatSlotTime(date,slot)}</option>)}
    </select>;
}
