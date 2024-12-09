import React from "react";
import { startOfWeek, format, addDays } from "date-fns";

const MobileCalendarSkeleton: React.FC = () => {
  const currentDate = new Date();
  const start = startOfWeek(currentDate, { weekStartsOn: 1 });
  const hoursOfDay = Array.from({ length: 24 }, (_, i) => i + 1);

  const daysOfWeek = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(start, i);
    return {
      dayName: format(date, "EEEE"),
      shortDayName: format(date, "EEE"),
      dayDate: format(date, "dd"),
      dayKey: format(date, "yyyy-MM-dd"),
    };
  });

  return (
    <div className={`mt-2 mb-10 flex lg:hidden`}>
      <div className="w-full">
        {/* Days Names Column */}
        <div className="grid grid-cols-7 gap-1 md:gap-1 px-2 mt-4">
          {daysOfWeek.map(({ shortDayName, dayDate }) => (
            <div key={dayDate} className="flex justify-center items-center">
              {/* day button */}
              <div
                className={`h-[5rem] bg-lightPurple bg-opacity-30 text-lightPurple grow btn rounded-sm w-11 h-12 ease-in-out duration-300  flex flex-col justify-center items-center`}
              >
                <div className="flex flex-col items-center">
                  <p className="text-sm">{shortDayName}</p>
                  <p className="text-xl font-bold">{dayDate}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Render time slots for the selected day */}
        <div className="grid grid-cols-6 gap-2 md:gap-4 px-2 mt-4 animate-pulsing">
          {hoursOfDay.map((hour) => {
            return (
              <div key={hour} className={`flex justify-center`}>
                <div
                  className={`grow lg:grow-0 w-12 h-12 lg:w-5 lg:h-5 font-semibold rounded border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite`}
                ></div>
              </div>
            );
          })}
        </div>
        {/* end of render time slots */}
      </div>
    </div>
  );
};

export default MobileCalendarSkeleton;
