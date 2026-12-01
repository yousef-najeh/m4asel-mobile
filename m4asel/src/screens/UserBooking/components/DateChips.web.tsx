import { calendarDate } from "../utils";
import "./booking-time.web.css";

export default function DateChips({selectedDate, onSelectDate}: {
    selectedDate: string;
    onSelectDate: (date: string) => void;
}) {
    const dates = Array.from({length:7}, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() + index);
        return date;
    });
    return <div className="booking-days" dir="rtl" role="group" aria-label="اختر التاريخ">
        {dates.map(date => {
            const iso = calendarDate(date);
            return <button type="button" key={iso} aria-pressed={iso === selectedDate}
                aria-label={date.toLocaleDateString("ar-PS", {dateStyle:"full"})}
                onClick={() => onSelectDate(iso)}>
                <span>{date.toLocaleDateString("ar", {weekday:"long"})}</span>
                <b>{date.toLocaleDateString("ar-u-nu-arab", {day:"numeric"})}</b>
                <span>{date.toLocaleDateString("ar", {month:"long"})}</span>
            </button>;
        })}
    </div>;
}
