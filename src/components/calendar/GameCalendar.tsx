"use client";
import React, { useState, useEffect, use } from "react";
import { useTeamAvailability } from "@/lib/hooks/useTeamAvailability";
// import buttons and icons
import GreenButton from "@/components/buttons/GreenButton";
import TertiaryButton from "@/components/buttons/TertiaryButton";
import OutlineButton from "@/components/buttons/OutlineButton";
import EditIcon from "@/components/icons/EditIcon";
import Calendar from "./Calendar";
import Link from "next/link";
import { TimeSlotState } from "@/types/TimeSlotState";
import { useDisclosure } from "@nextui-org/react";
import GamingSessionModal from "./GamingSessionModal";

interface Availability {
  day: string;
  hours: { hour: number; state: TimeSlotState }[];
}

interface GameCalendarProps {
  gameSessionId: number;
}

const GameCalendar: React.FC<GameCalendarProps> = ({ gameSessionId }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [sessionType, setSessionType] = useState<"Admin" | "Member" | "New">(
    "New"
  );
  const [id, setId] = useState<number>(gameSessionId);
  const [currentDayHours, setCurrentDayHours] = useState<{
    [key: string]: { [key: number]: string };
  }>({});

  const { dayHours, isLoading, error } = useTeamAvailability(gameSessionId);

  useEffect(() => {
    if (dayHours) {
      setCurrentDayHours(dayHours);
    }

    if (gameSessionId) {
      setId(gameSessionId);
    }
  }, [gameSessionId, dayHours]);

  const handleOpenModal = (type: string) => {
    setSessionType(type as "Admin" | "Member" | "New");
    onOpen();
  };

  //   SKELETON LOADING
  if (isLoading) {
    return (
      <div className="my-5 w-full flex">
        {/* Days Names Column */}
        <div className="flex flex-col">
          <div className="h-[30px]"></div>
          {[
            "MONDAY",
            "TUESDAY",
            "WEDNESDAY",
            "THURSDAY",
            "FRIDAY",
            "SATURDAY",
            "SUNDAY",
          ].map((dayName) => (
            <div key={dayName} className="h-10 flex items-center relative">
              <div className="text-lightPurple font-robotoMono font-regular uppercase text-nowrap">
                <div className="flex items-center gap-x-3">
                  <span className="text-base">{dayName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Hours columns */}
        <div className="flex flex-col w-full">
          <div className="flex flex-row">
            <div className="w-5 md:w-10 h-10"></div>
            <div className="flex flex-row justify-between w-full">
              {Array.from({ length: 24 }, (_, hour) => (
                <div
                  key={hour}
                  className="text-center justify-center items-center"
                >
                  <div className="h-10 flex items-center relative">
                    {/* Display Hours */}
                    <div className="text-lightPurple font-robotoMono font-regular uppercase text-center w-full h-10 pb-2">
                      {hour + 1}
                    </div>
                  </div>
                  <div className="flex flex-col">
                    {[
                      "MONDAY",
                      "TUESDAY",
                      "WEDNESDAY",
                      "THURSDAY",
                      "FRIDAY",
                      "SATURDAY",
                      "SUNDAY",
                    ].map((dayName) => (
                      <div key={`${dayName}-${hour}`} className="h-10 flex">
                        <div className="animate-pulse border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded grow lg:grow-0 w-12 h-12 lg:w-5 lg:h-5"></div>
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
  }

  //   RETURNING THE LOADED COMPONENT
  return (
    <>
      <Calendar
        dayHours={currentDayHours}
        setDayHours={() => {}}
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
        desktopWidgetTop="top-[100px]"
        isLoading={isLoading}
        isActive={false} // should player buttons be active from default?
      />

      {/* Bottom Row with legend and submit button */}
      <div className="flex items-start md:items-center w-full justify-between md:mt-8 px-2 md:px-0">
        <div className="flex flex-col lg:flex-row text-lightGrey font-light text-sm">
          <div className="flex flex-row pr-8 ">
            <div className="w-5 h-5 bg-green border-solid border-darkGrey border-2 rounded mb-4 lg:mb-0  mr-2"></div>{" "}
            <p>All team available</p>
          </div>
          <div className="flex flex-row pr-8 ">
            <div className="w-5 h-5 bg-green border-solid bg-opacity-30 border-opacity-30 border-darkGrey border-2 rounded mb-4 lg:mb-0  mr-2"></div>{" "}
            <p>Some are available</p>
          </div>
          <div className="flex flex-row pr-8">
            <div className="w-5 h-5 bg-lightPurple border-solid border-darkGrey border-2 rounded mb-4 lg:mb-0  mr-2"></div>{" "}
            <p className="text-nowrap">Your session</p>
          </div>
          <div className="flex flex-row pr-8">
            <div className="w-5 h-5 bg-darkPurple border-solid border-darkGrey border-2 rounded mb-4 lg:mb-0  mr-2"></div>{" "}
            <p className="text-nowrap">Invitation</p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex-col items-end lg:items-center flex lg:flex-row">
          {/* save button on mobile */}
          <GreenButton className="text-sm flex lg:hidden" onClick={() => {}}>
            Save and continue
          </GreenButton>

          <TertiaryButton className="mr-0 mt-4 lg:mt-0 lg:mr-5 align-middle">
            <EditIcon className="mr-2 h-4 w-4 fill-current align-middle" />
            <Link href="/calendar">Edit availability</Link>
          </TertiaryButton>
          {/* save button on desktop */}
          <OutlineButton
            className="align-middle hidden items-center lg:flex"
            onPress={() => handleOpenModal("New")}
          >
            Create new session
          </OutlineButton>
        </div>
      </div>
      {/* MODAL */}
      <GamingSessionModal
        isOpen={isOpen}
        onClose={onClose}
        sessionType={sessionType}
      />
    </>
  );
};

export default GameCalendar;
