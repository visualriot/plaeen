import React from "react";
import { startOfWeek, format, addDays } from "date-fns";

const DesktopCalendarSkeleton: React.FC = () => {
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
    <div className={`my-5 w-full flex hidden lg:flex`}>
      {/* Days Names Column */}
      <div className="flex flex-col">
        <div className="h-[30px]"></div>

        {daysOfWeek.map(({ dayKey, dayDate, dayName }) => (
          <div key={dayKey} className="h-10 flex items-center relative">
            <div className="flex items-center gap-x-3 text-lightPurple font-robotoMono font-regular uppercase text-nowrap">
              <span className="text-base">{dayName}</span>
              <span className="text-sm opacity-50">{`${dayDate}`}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Hours columns */}
      <div className="flex flex-col w-full">
        <div className="flex flex-row">
          <div className="w-5 md:w-10 h-10"></div>
          <div className="flex flex-row justify-between w-full">
            {hoursOfDay.map((hour) => (
              <div
                key={hour}
                className="text-center justify-center items-center"
              >
                <div className="h-10 flex items-center relative">
                  <button className="text-lightPurple font-robotoMono font-regular uppercase text-center w-full h-10 pb-2">
                    {hour}
                  </button>
                </div>
                <div className="flex flex-col animate-pulsing">
                  {daysOfWeek.map(({ dayKey }) => (
                    <div key={`${dayKey}-${hour}`} className="h-10 flex">
                      <div
                        className={`grow lg:grow-0 w-12 h-12 lg:w-5 lg:h-5 font-semibold transition-all ease-in-out duration-300 rounded border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite hover:scale-90`}
                      ></div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesktopCalendarSkeleton;
