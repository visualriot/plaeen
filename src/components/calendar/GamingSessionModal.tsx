// import React, { useState } from "react";
// import {
//   Modal,
//   ModalContent,
//   ModalHeader,
//   ModalBody,
//   ModalFooter,
// } from "@nextui-org/react";
// import OutlineButton from "../buttons/OutlineButton";
// import AcceptIcon from "../icons/AcceptIcon";
// import RejectIcon from "../icons/RejectIcon";
// import MaybeIcon from "../icons/MaybeIcon";

// type sessionType = "Admin" | "Member" | "New";

// interface GamingSessionModalProps {
//   isOpen: boolean;
//   onClose: () => void;
//   sessionType?: sessionType;
// }

// interface Invitee {
//   name: string;
//   status: "accepted" | "rejected" | "maybe";
//   notes: string;
// }

// const GamingSessionModal: React.FC<GamingSessionModalProps> = ({
//   isOpen,
//   onClose,
//   sessionType,
// }) => {
//   const statusIcons: { [key in Invitee["status"]]: JSX.Element } = {
//     accepted: <AcceptIcon className="w-4 h-4 fill-success" />,
//     rejected: <RejectIcon className="w-4 h-4 fill-error" />,
//     maybe: <MaybeIcon className="w-4 h-4 fill-warning" />,
//   };
//   //   hardcoded for now
//   const invitees: Invitee[] = [
//     { name: "John Doe", status: "accepted", notes: "Confirmed attendance" },
//     { name: "Jane Smith", status: "rejected", notes: "Will arrive late" },
//     { name: "Michael Brown", status: "maybe", notes: "Needs vegetarian meal" },
//   ];

//   if (sessionType === "New") {
//     return (
//       <div className="flex w-full h-full justify-center items-center">
//         <Modal
//           size="md"
//           isOpen={isOpen}
//           onClose={onClose}
//           placement="center"
//           hideCloseButton
//           classNames={{
//             wrapper: "px-64",
//             body: "py-6",
//             backdrop: "bg-[#292f46]/50 backdrop-opacity-40",
//             base: "py-6 px-6 bg-black bg-opacity-70 shadow-xl backdrop-blur rounded-xl text-[#a8b0d3]",
//             header: "border-b-[1px] border-[#292f46]",
//             footer: "border-t-[1px] border-[#292f46]",
//           }}
//         >
//           <ModalContent>
//             {(onClose) => (
//               <>
//                 <ModalHeader className="flex flex-col gap-1 text-neonGreen text-xl">
//                   Create new session
//                 </ModalHeader>
//                 <ModalBody>
//                   <div className="flex flex-row justify-between items-start">
//                     <div className="flex flex-col gap-4">
//                       <p>Start Time</p>
//                       <div className="flex flex-row gap-4 items-center">
//                         <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                         <p>:</p>
//                         <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                       </div>
//                     </div>

//                     <div className="flex flex-col gap-4">
//                       <p>End Time</p>
//                       <div className="flex flex-row gap-4 items-center">
//                         <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                         <p>:</p>
//                         <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                       </div>
//                     </div>
//                     <div className="flex items-center space-x-2">
//                       <input
//                         id="remember"
//                         type="checkbox"
//                         className="appearance-none w-5 h-5 border-2 rounded-sm border-mediumGrey bg-transparent checked:border-none checked:bg-green"
//                       />
//                       <label htmlFor="some_id">Repeat Weekly</label>
//                     </div>
//                   </div>
//                   <div className="my-8 space-y-4">
//                     <p>Add note</p>
//                     <textarea className="w-full h-10 rounded border-mediumGrey border-2 bg-transparent px-2" />
//                   </div>
//                 </ModalBody>
//                 <ModalFooter>
//                   <OutlineButton color="danger" onPress={onClose}>
//                     Notify Friends
//                   </OutlineButton>
//                   <OutlineButton color="primary" onPress={onClose}>
//                     Close
//                   </OutlineButton>
//                 </ModalFooter>
//               </>
//             )}
//           </ModalContent>
//         </Modal>
//       </div>
//     );
//   } else {
//     return (
//       <div className="flex w-full h-full justify-center items-center">
//         <Modal
//           size="md"
//           isOpen={isOpen}
//           onClose={onClose}
//           placement="center"
//           hideCloseButton
//           classNames={{
//             wrapper: "px-64",
//             body: "py-6",
//             backdrop: "bg-[#292f46]/50 backdrop-opacity-40",
//             base: "py-6 px-6 bg-black bg-opacity-70 shadow-xl backdrop-blur rounded-xl text-[#a8b0d3]",
//             header: "border-b-[1px] border-[#292f46]",
//             footer: "border-t-[1px] border-[#292f46]",
//           }}
//         >
//           <ModalContent>
//             {(onClose) => (
//               <>
//                 <ModalHeader className="flex flex-col gap-1 text-neonGreen text-xl">
//                   {sessionType == "Admin" ? (
//                     <p>Edit Session</p>
//                   ) : (
//                     <p>
//                       Session proposed by{" "}
//                       <span className="text-lightPurple">Tony Stark</span>
//                     </p>
//                   )}
//                 </ModalHeader>
//                 <ModalBody>
//                   <div className="flex flex-col justify-between items-start">
//                     <table className="w-full border-collapse table-auto">
//                       <thead>
//                         <tr>
//                           <th className="text-lightPurple text-left py-2 px-4">
//                             Invitee
//                           </th>
//                           <th className="text-lightPurple text-left py-2 px-4">
//                             Notes
//                           </th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {invitees.map((invitee, index) => (
//                           <tr
//                             key={index}
//                             className={` ${
//                               index < invitees.length - 1 &&
//                               "border-b-2 border-darkGrey"
//                             }`}
//                           >
//                             <td className="flex items-center gap-2 text-lightGrey py-2 px-4">
//                               {statusIcons[invitee.status]}
//                               {/* <p>{invitee.status}</p> */}
//                               {invitee.name}
//                             </td>
//                             <td className="text-mediumGrey py-2 px-4">
//                               {invitee.notes}
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>

//                     {sessionType == "Admin" && (
//                       <div className="flex flex-row w-full mt-16 mb-12 gap-x-32">
//                         <div className="flex flex-col gap-4">
//                           <p>Edit Start Time</p>
//                           <div className="flex flex-row gap-4 items-center">
//                             <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                             <p>:</p>
//                             <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                           </div>
//                         </div>

//                         <div className="flex flex-col gap-4">
//                           <p>Edit End Time</p>
//                           <div className="flex flex-row gap-4 items-center">
//                             <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                             <p>:</p>
//                             <input className="w-8 h-10 rounded border-mediumGrey border-2 bg-transparent text-center"></input>
//                           </div>
//                         </div>
//                         <div className="flex items-center space-x-2">
//                           <input
//                             id="remember"
//                             type="checkbox"
//                             className="appearance-none w-5 h-5 border-2 rounded-sm border-mediumGrey bg-transparent checked:border-none checked:bg-green"
//                           />
//                           <label htmlFor="some_id">Repeat Weekly</label>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                   <div className="my-8 space-y-4">
//                     {sessionType == "Admin" ? (
//                       <p>Change note</p>
//                     ) : (
//                       <p>Add note</p>
//                     )}
//                     <textarea className="w-full h-10 rounded border-mediumGrey border-2 bg-transparent px-2 pt-1" />
//                   </div>
//                 </ModalBody>
//                 <ModalFooter>
//                   <OutlineButton color="danger" onPress={onClose}>
//                     Notify Friends
//                   </OutlineButton>
//                   <OutlineButton color="primary" onPress={onClose}>
//                     Close
//                   </OutlineButton>
//                 </ModalFooter>
//               </>
//             )}
//           </ModalContent>
//         </Modal>
//       </div>
//     );
//   }
// };

// export default GamingSessionModal;
