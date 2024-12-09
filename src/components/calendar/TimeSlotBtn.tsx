import React, { useState, useEffect, useRef } from "react";
import { format, startOfWeek, parseISO } from "date-fns";
import { updateHourStateInLocalStorage } from "@/lib/utils/localStorageUtils";
import { TimeSlotState } from "@/types/TimeSlotState";

interface TimeSlotBtnProps {
  day: string;
  hour: number;
  state: TimeSlotState;
  displayedHour?: { hour: number; ampm: string };
  onStateChange: (day: string, hour: number, newState: TimeSlotState) => void;
  openModal?: () => void;
  isDragging?: boolean;
  className?: string;
}

const TimeSlotBtn: React.FC<TimeSlotBtnProps> = ({
  hour,
  day,
  displayedHour,
  state: initialState,
  onStateChange,
  openModal,
  className = "",
  isDragging,
}) => {
  const [state, setState] = useState(
    initialState || TimeSlotState.AvailableNever
  );
  const buttonRef = useRef<HTMLButtonElement>(null);

  const weekKey = format(
    startOfWeek(parseISO(day), { weekStartsOn: 1 }),
    "yyy-MM-dd"
  );

  useEffect(() => {
    setState(initialState);
  }, [initialState]);

  // handle click on the button
  const handleClick = (e: React.MouseEvent) => {
    if (isDragging) return;

    // If the state is not 1, 2, or 3, prevent further state changes
    if (state === TimeSlotState.TeamNotAvailable) return;

    if (
      state === TimeSlotState.TeamAllAvailable ||
      state === TimeSlotState.TeamPartAvailable
    ) {
      console.log("Open new invitation modal");
      isDragging = false;
    } else if (state === TimeSlotState.InvitationReceived) {
      console.log("Open received invitation details modal");
      isDragging = false;
    } else if (state === TimeSlotState.InvitationSent) {
      console.log("Open sent invitation details modal");
      isDragging = false;
    }

    // Update state for valid state values (1, 2, or 3)
    setState((prevState) => {
      let newState;
      if (prevState === TimeSlotState.AvailableNever) {
        newState = TimeSlotState.AvailableOnce;
      } else if (prevState === TimeSlotState.AvailableOnce) {
        newState = TimeSlotState.AvailableAlways;
      } else if (prevState === TimeSlotState.AvailableAlways) {
        newState = TimeSlotState.AvailableNever;
      } else {
        newState = prevState;
      }

      // Use a timeout to defer the state update in the parent component
      setTimeout(() => {
        onStateChange(day, hour, newState);
        updateHourStateInLocalStorage(weekKey, day, hour.toString(), newState);
      }, 0);

      console.log("newState", newState);
      return newState;
    });
  };

  const getButtonColor = () => {
    switch (state) {
      case TimeSlotState.AvailableNever: // not available
        return "border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite hover:scale-90";
      case TimeSlotState.AvailableOnce: // available this week
        return "bg-lightPurple border-solid border-darkGrey border-opacity-20 border-2 text-black hover:scale-90";
      case TimeSlotState.AvailableAlways: // always available
        return "bg-green border-solid border-darkGrey border-opacity-20 border-2 text-black hover:scale-90";
      case TimeSlotState.TeamNotAvailable: // not available and not active (for team calendar)
        return "border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite hover:scale-90 pointer-events-none cursor-not-allowed";
      case TimeSlotState.TeamAllAvailable: // All team members available
        return "bg-green border-solid border-darkGrey border-opacity-20 border-2 text-black hover:scale-90";
      case TimeSlotState.TeamPartAvailable: // part of the team available
        return "bg-green bg-opacity-10 border-solid border-green border-opacity-60 border-2 text-black hover:scale-90";
      case TimeSlotState.InvitationSent: // game session invitation sent
        return "bg-darkPurple border-solid border-darkGrey border-2 rounded text-offWhite hover:scale-90";
      case TimeSlotState.InvitationReceived: // game session invitation received
        return "bg-lightPurple border-solid border-darkGrey border-2 rounded text-offWhite hover:scale-90";
      default:
        return "border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite hover:scale-90";
    }
  };

  const defaultClasses =
    "grow lg:grow-0 w-12 h-12 lg:w-5 lg:h-5 font-semibold transition-all ease-in-out duration-300 rounded";

  return (
    <button
      className={`${defaultClasses} ${className} ${getButtonColor()} player-time-slot`}
      onClick={handleClick}
      title={`${day}-${hour}`}
      ref={buttonRef}
      data-day={day}
      data-hour={hour}
    >
      {displayedHour ? (
        <p className="pointer-events-none">
          <span className="font-bold text-base pointer-events-none">
            {displayedHour.hour}
          </span>{" "}
          <span className="opacity-60 text-xs pointer-events-none">
            {displayedHour.ampm}
          </span>
        </p>
      ) : (
        displayedHour
      )}
    </button>
  );
};

export default TimeSlotBtn;


// import React, { useState, useEffect, useRef } from "react";
// import { format, startOfWeek, parseISO } from "date-fns";
// import { updateHourStateInLocalStorage } from "@/lib/utils/localStorageUtils";
// import { TimeSlotState } from "@/types/TimeSlotState";

// /*
// STATES EXPLANATION: use TimeSlotState.StateName to access the states 

// 0 - not available and not active (for team calendar)

// ----STATES FOR PLAYER CALENDAR----
// AvailableNever            1         player not available
// AvailableOnce             2         player available this week
// AvailableAlways           3         player always available

// ----STATES FOR TEAM CALENDAR----
// TeamAllAvailable          4         All team members available
// TeamPartAvailable         5         Part of the team available

// ----STATES FOR INVITATION----
// InvitationSent            6         game session invitation sent
// InvitationReceived        7         game session invitation received
// */

// interface TimeSlotBtnProps {
//   day: string;
//   hour: number;
//   state: TimeSlotState;
//   displayedHour?: { hour: number; ampm: string };
//   onStateChange: (day: string, hour: number, newState: TimeSlotState) => void;
//   openModal?: () => void;
//   isDragging?: boolean;
//   className?: string;
// }

// const TimeSlotBtn: React.FC<TimeSlotBtnProps> = ({
//   hour,
//   day,
//   displayedHour,
//   state: initialState,
//   onStateChange,
//   openModal,
//   className = "",
//   isDragging,
// }) => {
//   const [state, setState] = useState(
//     initialState || TimeSlotState.AvailableNever
//   );
//   const buttonRef = useRef<HTMLButtonElement>(null);

//   const weekKey = format(
//     startOfWeek(parseISO(day), { weekStartsOn: 1 }),
//     "yyy-MM-dd"
//   );

//   useEffect(() => {
//     setState(initialState);
//   }, [initialState]);

//   // handle click on the button
//   const handleClick = (e: React.MouseEvent) => {
//     if (isDragging) return;

//     // If the state is not 1, 2, or 3, prevent further state changes
//     if (state === TimeSlotState.TeamNotAvailable) return;

//     if (
//       state === TimeSlotState.TeamAllAvailable ||
//       state === TimeSlotState.TeamPartAvailable
//     ) {
//       console.log("Open new invitation modal");
//       isDragging = false;
//     } else if (state === TimeSlotState.InvitationReceived) {
//       console.log("Open received invitation details modal");
//       isDragging = false;
//     } else if (state === TimeSlotState.InvitationSent) {
//       console.log("Open sent invitation details modal");
//       isDragging = false;
//     }

//     // Update state for valid state values (1, 2, or 3)
//     if (state === TimeSlotState.AvailableNever) {
//       setState(TimeSlotState.AvailableOnce);
//       onStateChange(day, hour, TimeSlotState.AvailableOnce);
//     } else if (state === TimeSlotState.AvailableOnce) {
//       setState(TimeSlotState.AvailableAlways);
//       onStateChange(day, hour, TimeSlotState.AvailableAlways);
//     } else if (state === TimeSlotState.AvailableAlways) {
//       setState(TimeSlotState.AvailableNever);
//       onStateChange(day, hour, TimeSlotState.AvailableNever);
//     }

//     updateHourStateInLocalStorage(weekKey, day, hour.toString(), state);
//     console.log("state", state);
//   };

//   const getButtonColor = () => {
//     switch (state) {
//       case TimeSlotState.AvailableNever: // not available
//         return "border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite hover:scale-90";
//       case TimeSlotState.AvailableOnce: // available this week
//         return "bg-lightPurple border-solid border-darkGrey border-opacity-20 border-2 text-black hover:scale-90";
//       case TimeSlotState.AvailableAlways: // always available
//         return "bg-green border-solid border-darkGrey border-opacity-20 border-2 text-black hover:scale-90";
//       case TimeSlotState.TeamNotAvailable: // not available and not active (for team calendar)
//         return "border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite hover:scale-90 pointer-events-none cursor-not-allowed";
//       case TimeSlotState.TeamAllAvailable: // All team members available
//         return "bg-green border-solid border-darkGrey border-opacity-20 border-2 text-black hover:scale-90";
//       case TimeSlotState.TeamPartAvailable: // part of the team available
//         return "bg-green bg-opacity-10 border-solid border-green border-opacity-60 border-2 text-black hover:scale-90";
//       case TimeSlotState.InvitationSent: // game session invitation sent
//         return "bg-darkPurple border-solid border-darkGrey border-2 rounded text-offWhite hover:scale-90";
//       case TimeSlotState.InvitationReceived: // game session invitation received
//         return "bg-lightPurple border-solid border-darkGrey border-2 rounded text-offWhite hover:scale-90";
//       default:
//         return "border-2 border-solid bg-black border-darkGrey border-opacity-80 bg-opacity-30 rounded text-offWhite hover:scale-90";
//     }
//   };

//   const defaultClasses =
//     "grow lg:grow-0 w-12 h-12 lg:w-5 lg:h-5 font-semibold transition-all ease-in-out duration-300 rounded";

//   return (
//     <button
//       className={`${defaultClasses} ${className} ${getButtonColor()} player-time-slot`}
//       onClick={handleClick}
//       title={`${day}-${hour}`}
//       ref={buttonRef}
//       data-day={day}
//       data-hour={hour}
//     >
//       <p>{state}</p>
//       {displayedHour ? (
//         <p className="pointer-events-none">
//           <span className="font-bold text-base pointer-events-none">
//             {displayedHour.hour}
//           </span>{" "}
//           <span className="opacity-60 text-xs pointer-events-none">
//             {displayedHour.ampm}
//           </span>
//         </p>
//       ) : (
//         displayedHour
//       )}
//     </button>
//   );
// };

// export default TimeSlotBtn;
