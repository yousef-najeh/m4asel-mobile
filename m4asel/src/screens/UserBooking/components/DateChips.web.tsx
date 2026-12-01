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
    const selected = dates.find(date => calendarDate(date) === selectedDate);
    return <div className="booking-calendar" dir="rtl">
        <div className="booking-date-heading" aria-live="polite">
            {selected?.toLocaleDateString("ar-PS", {weekday:"long", day:"numeric", month:"long", year:"numeric"})}
        </div>
        <div className="booking-days" role="group" aria-label="اختر التاريخ">
        {dates.map((date, index) => {
            const iso = calendarDate(date);
            return <button type="button" key={iso} aria-pressed={iso === selectedDate}
                aria-label={date.toLocaleDateString("ar-PS", {dateStyle:"full"})}
                onClick={() => onSelectDate(iso)}>
                <span>{index === 0 ? "اليوم" : date.toLocaleDateString("ar-PS", {weekday:"short"})}</span>
                <b>{date.getDate()}</b>
            </button>;
        })}
        </div>
    </div>;
}
