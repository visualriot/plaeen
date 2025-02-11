// "use client";

// import { useState, useEffect, useRef } from "react";
// import { useSession } from "next-auth/react";
// import { useRouter } from "next/navigation";
// import { useParams } from "next/navigation";
// import { useUserTeams } from "@/lib/hooks/useUserTeams";

// import Image from "next/image";

// import Navbar from "@/components/layout/Navbar";
// import GreenButton from "@/components/buttons/GreenButton";
// import AvatarButton from "@/components/buttons/AvatarButton";
// import { ImPlus } from "react-icons/im";
// import { MdEdit, MdDelete, MdCheck } from "react-icons/md";
// import {
//   IoIosArrowBack,
//   IoIosArrowForward,
//   IoMdArrowRoundBack,
// } from "react-icons/io";

// interface TeamData {
//   teamId: number;
//   teamName: string;
//   image: string;
// }

// export default function Page() {
//   // const { id: teamId } = useParams();
//   const { data: session } = useSession(); // Get the user session
//   const userId = session?.user?.id; // Extract the user ID

//   const [selectedImage, setSelectedImage] = useState<string | null>(null); // User avatar for Navbar
//   const [username, setUsername] = useState<string>("");
//   const [teams, setTeams] = useState<TeamData[]>([]); // User teams
//   const [selectedTeam, setSelectedTeam] = useState<TeamData | null>(null);

//   const [isEditing, setIsEditing] = useState<boolean>(false); // Edit mode state
//   const [editIndex, setEditIndex] = useState<number | null>(null); // Index of the team being edited
//   const [editedTeamName, setEditedTeamName] = useState<string>(""); // Edited team name
//   const [isDeleteModalVisible, setIsDeleteModalVisible] =
//     useState<boolean>(false); // Delete confirmation modal visibility
//   const [deleteIndex, setDeleteIndex] = useState<number | null>(null); // Index of the team to delete
//   const [isChooseAvatarVisible, setIsChooseAvatarVisible] =
//     useState<boolean>(false); // Choose avatar modal visibility
//   const [teamIndexToEditAvatar, setTeamIndexToEditAvatar] = useState<
//     number | null
//   >(null); // Index of the team to change avatar
//   const carouselRef = useRef<HTMLDivElement | null>(null); // Ref for carousel container

//   const router = useRouter();

//   const {
//     userTeams,
//     isLoading,
//     error,
//     refetch: fetchUserTeams,
//   } = useUserTeams();

//   useEffect(() => {
//     if (!isLoading) {
//       setTeams(userTeams);
//     }
//     // Load user avatar and username
//     const savedImage = localStorage.getItem("userAvatar");
//     const savedUsername = localStorage.getItem("username");

//     if (savedImage) setSelectedImage(savedImage);
//     if (savedUsername) setUsername(savedUsername);
//   }, [isLoading, userTeams]);

//   // useEffect(() => {
//   //   if (session?.user?.id) {
//   //     // Fetch teams that the user has created or been invited to
//   //     const fetchUserTeams = async () => {
//   //       try {
//   //         const response = await fetch(
//   //           `/api/teams/${session?.user?.id}/${teamId}`
//   //         );
//   //         if (response.ok) {
//   //           const data = await response.json();
//   //           console.log("Fetched teams:", data);
//   //           setTeams(data); // Update state with the teams
//   //         } else {
//   //           console.error("Failed to fetch teams");
//   //         }
//   //       } catch (error) {
//   //         console.error("Error fetching teams:", error);
//   //       }
//   //     };

//   //     fetchUserTeams();
//   //   }

//   //   // Load user avatar and username
//   //   const savedImage = localStorage.getItem("userAvatar");
//   //   const savedUsername = localStorage.getItem("username");
//   //   if (savedImage) {
//   //     setSelectedImage(savedImage);
//   //   }
//   //   if (savedUsername) {
//   //     setUsername(savedUsername);
//   //   }
//   // }, [session, teamId]);

//   const handleAddTeamClick = () => {
//     // Redirect to the create-team page
//     router.push("/create-team");
//   };

//   // Trigger editing mode for the selected team
//   const triggerEditTeam = (index: number) => {
//     setEditIndex(index);
//     setEditedTeamName(teams[index].teamName); // Pre-fill the team name input
//   };

//   const handleEditTeam = async (index: number) => {
//     const updatedTeam = teams[index];
//     try {
//       const response = await fetch(`/api/teams/${updatedTeam.teamId}`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           userId: session?.user?.id,
//           teamName: editedTeamName || updatedTeam.teamName, // Use the updated team name
//           image: updatedTeam.image,
//         }),
//       });

//       if (response.ok) {
//         const data = await response.json();
//         const updatedTeams = [...teams];
//         updatedTeams[index] = data; // Update the team data in the state
//         setTeams(updatedTeams);
//         setEditIndex(null); // Reset edit index after saving
//       } else {
//         console.error("Failed to update team");
//       }
//     } catch (error) {
//       console.error("Error updating team:", error);
//     }
//   };

//   const handleDeleteTeam = (index: number) => {
//     setSelectedTeam(teams[index]); // Store the selected team details
//     setDeleteIndex(index);
//     setIsDeleteModalVisible(true);
//   };

//   const confirmDeleteTeam = async () => {
//     console.log("Delete confirmed"); // Log to confirm function call
//     if (deleteIndex !== null) {
//       const teamToDelete = teams[deleteIndex];
//       console.log("Team to delete:", teamToDelete); // Log the team to delete for debugging
//       try {
//         const response = await fetch(`/api/teams/${teamToDelete.teamId}`, {
//           method: "DELETE",
//         });

//         console.log(response);

//         if (response.ok) {
//           console.log("Team deleted successfully"); // Log if delete is successful
//           const updatedTeams = teams.filter((_, i) => i !== deleteIndex);
//           setTeams(updatedTeams);
//           setIsDeleteModalVisible(false);
//         } else {
//           console.error("Failed to delete team");
//         }
//       } catch (error) {
//         console.error("Error deleting team:", error);
//       }
//     } else {
//       console.warn("No team selected for deletion");
//     }
//   };

//   // Trigger the avatar change modal
//   const handleAvatarChange = (index: number) => {
//     setTeamIndexToEditAvatar(index);
//     setIsChooseAvatarVisible(true); // Show the avatar selection modal
//   };

//   // Select the new avatar for the team
//   const handleAvatarSelection = async (newAvatar: string) => {
//     if (teamIndexToEditAvatar !== null) {
//       const updatedTeam = teams[teamIndexToEditAvatar];
//       try {
//         const response = await fetch(`/api/teams/${updatedTeam.teamId}`, {
//           method: "PUT",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             userId: session?.user?.id,
//             teamName: updatedTeam.teamName, // Keep the current team name
//             image: newAvatar, // Update the image with the new avatar
//           }),
//         });

//         if (response.ok) {
//           const data = await response.json();
//           const updatedTeams = [...teams];
//           updatedTeams[teamIndexToEditAvatar] = data; // Update the team data in state
//           setTeams(updatedTeams);
//           setIsChooseAvatarVisible(false); // Hide the avatar selection modal
//           setTeamIndexToEditAvatar(null); // Reset the team index for avatar change
//         } else {
//           console.error("Failed to update avatar");
//         }
//       } catch (error) {
//         console.error("Error updating avatar:", error);
//       }
//     }
//   };

//   // Navigate to the team schedule page when clicking on the avatar
//   const handleNavigateToSchedule = (teamId: number) => {
//     console.log("Navigating to team schedule:", teamId); // Log the team ID for debugging
//     if (session?.user?.id) {
//       router.push(`/team-schedule/${session.user.id}/${teamId}`);
//     } else {
//       console.error("User not logged in");
//     }
//   };

//   return (
//     <>
//       <Navbar />
//       <div className="bg-black w-full h-full bg-[url('/img/bg-img_01.webp')] bg-cover bg-center">
//         <div className="bg-[black]/85 w-full h-screen flex flex-col items-center justify-center mt-[-70px]">
//           <div className="bg-[#6606E3]/5 w-full flex flex-col items-center justify-center h-full">
//             {/* Display Teams */}
//             <div className="flex flex-col justify-center items-center w-full">
//               <div className="flex xxs:flex-col xxs:justify-center xxs:items-center md:items-baseline md:flex-row items-baseline text-white my-16 mb-4">
//                 <h1 className="text-white text-[32px] font-sofia xxs:mb-4 md:mb-0">
//                   Who are you playing with?
//                 </h1>
//                 {teams.length > 0 && (
//                   <span
//                     className="text-sm font-extralight flex justify-center items-center hover:text-lightPurple hover:cursor-pointer"
//                     onClick={() => setIsEditing(!isEditing)}
//                   >
//                     {isEditing ? (
//                       <>
//                         &nbsp;&nbsp;&nbsp;&nbsp;
//                         <MdCheck />
//                         &nbsp;Finished editing?
//                       </>
//                     ) : (
//                       <>
//                         &nbsp;&nbsp;&nbsp;&nbsp;
//                         <MdEdit />
//                         &nbsp;Edit teams
//                       </>
//                     )}
//                   </span>
//                 )}
//               </div>

//               {teams.length === 0 ? (
//                 <p className="text-white text-sm text-center mb-5">
//                   Please create your first team to start
//                 </p>
//               ) : (
//                 <div className="relative w-[80%] flex items-center">
//                   {/* Teams Grid */}
//                   <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 px-10 my-20 w-full">
//                     {teams.map((team, index) => (
//                       <div
//                         key={team.teamId}
//                         className="flex flex-col items-center relative"
//                       >
//                         {/* Navigate to the team schedule page when clicking on the avatar */}
//                         <button
//                           onClick={() => {
//                             if (!isEditing) {
//                               handleNavigateToSchedule(team.teamId); // Only navigate if not in edit mode
//                             }
//                           }}
//                           className="bg-darkPurple w-48 h-48 rounded-e-3xl rounded-t-3xl hover:border-green hover:border-2 transition-all relative group"
//                         >
//                           <Image
//                             src={team.image}
//                             alt={team.teamName}
//                             className="w-full h-full object-cover rounded-e-3xl rounded-t-3xl"
//                             width={500}
//                             height={500}
//                           />
//                           {isEditing && (
//                             <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/50 rounded-e-3xl rounded-t-3xl">
//                               <button
//                                 className="text-white hover:text-lightGrey"
//                                 onClick={() => triggerEditTeam(index)} // Trigger edit
//                               >
//                                 <MdEdit size={24} />
//                               </button>
//                               <button
//                                 className="text-white hover:text-red"
//                                 onClick={() => handleDeleteTeam(index)}
//                               >
//                                 <MdDelete size={24} />
//                               </button>
//                             </div>
//                           )}
//                         </button>

//                         {editIndex === index ? (
//                           <div className="flex flex-col items-center mt-2">
//                             <input
//                               type="text"
//                               value={editedTeamName}
//                               onChange={(e) =>
//                                 setEditedTeamName(e.target.value)
//                               } // Update team name
//                               className="bg-transparent border-2 border-white w-[192px] px-2 py-1 rounded text-white text-sm mt-4"
//                             />
//                             <button
//                               onClick={() => handleAvatarChange(index)}
//                               className="text-sm text-white hover:text-lightPurple underline mt-4 mb-6"
//                             >
//                               Change Avatar
//                             </button>
//                             <GreenButton
//                               onClick={() => handleEditTeam(index)}
//                               className="w-[100px] text-xs"
//                             >
//                               Save
//                             </GreenButton>
//                           </div>
//                         ) : (
//                           <p className="text-white font-extralight text-sm mt-2 text-center">
//                             {team.teamName}
//                           </p>
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}

//               {/* Add new team button */}
//               <GreenButton
//                 onClick={handleAddTeamClick}
//                 className="text-[16px] font-sofia font-bold w-[224px] h-[64px]"
//               >
//                 Add new team
//               </GreenButton>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Choose Avatar Modal */}
//       {isChooseAvatarVisible && (
//         <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-20">
//           <div className="opacity-100 translate-y-0 transition-all duration-500 ease-in-out transform p-16 bg-lightPurple/15 min-w-[320px] md:min-w-[520px] rounded-lg backdrop-blur-[14px] backdrop-brightness-[1.4]">
//             <div
//               className="flex items-center justify-center text-white hover:text-lightPurple cursor-pointer mb-6"
//               onClick={() => setIsChooseAvatarVisible(false)} // Hide modal when clicking "Go back"
//             >
//               <IoMdArrowRoundBack className="w-6 h-6" />
//               <h2 className="ml-2">Go back</h2>
//             </div>
//             <p className="text-sm text-lightGrey font-extralight mb-4">
//               Choose a team avatar
//             </p>
//             <div className="grid grid-cols-3 gap-4">
//               {[...Array(9)].map((_, index) => (
//                 <AvatarButton
//                   key={`avatar_${index}`}
//                   onClick={() =>
//                     handleAvatarSelection(`/img/avatar_${index + 1}.jpeg`)
//                   } // Update avatar
//                   imageSrc={`/img/avatar_${index + 1}.jpeg`}
//                   altText={`Avatar ${index + 1}`}
//                 />
//               ))}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Delete Confirmation Modal */}
//       {isDeleteModalVisible && selectedTeam && (
//         <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-20">
//           <div className="bg-darkPurple p-8 rounded-lg text-center">
//             <p className="text-white mb-4">
//               Are you sure you want to delete{" "}
//               <span className="font-bold">{selectedTeam.teamName}</span>? This
//               change is <span style={{ color: "red" }}>irreversible.</span>
//             </p>
//             <div className="flex justify-center gap-4">
//               <GreenButton onClick={confirmDeleteTeam} className="w-[100px]">
//                 Confirm
//               </GreenButton>
//               <button
//                 onClick={() => setIsDeleteModalVisible(false)}
//                 className="text-white underline"
//               >
//                 Cancel
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useUserTeams } from "@/lib/hooks/useUserTeams";
import { deleteTeam } from "@/lib/hooks/deleteTeam";

import Image from "next/image";

import Navbar from "@/components/layout/Navbar";
import GreenButton from "@/components/buttons/GreenButton";
import AvatarButton from "@/components/buttons/AvatarButton";
import { ImPlus } from "react-icons/im";
import { MdEdit, MdDelete, MdCheck } from "react-icons/md";
import {
  IoIosArrowBack,
  IoIosArrowForward,
  IoMdArrowRoundBack,
} from "react-icons/io";

interface TeamData {
  id: number;
  teamName: string;
  image: string;
}

export default function Page() {
  const { data: session } = useSession(); // Get the user session
  const userId = session?.user?.id; // Extract the user ID

  const [selectedImage, setSelectedImage] = useState<string | null>(null); // User avatar for Navbar
  const [username, setUsername] = useState<string>("");
  const [teams, setTeams] = useState<TeamData[]>([]); // List of teams
  const [selectedTeam, setSelectedTeam] = useState<TeamData | null>(null);

  const [isEditing, setIsEditing] = useState<boolean>(false); // Edit mode state
  const [editIndex, setEditIndex] = useState<number | null>(null); // Index of the team being edited
  const [editedTeamName, setEditedTeamName] = useState<string>(""); // Edited team name
  const [isDeleteModalVisible, setIsDeleteModalVisible] =
    useState<boolean>(false); // Delete confirmation modal visibility
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null); // Index of the team to delete
  const [isChooseAvatarVisible, setIsChooseAvatarVisible] =
    useState<boolean>(false); // Choose avatar modal visibility
  const [teamIndexToEditAvatar, setTeamIndexToEditAvatar] = useState<
    number | null
  >(null); // Index of the team to change avatar
  const carouselRef = useRef<HTMLDivElement | null>(null); // Ref for carousel container

  const router = useRouter();

  const {
    userTeams,
    isLoading,
    error,
    refetch: fetchUserTeams,
  } = useUserTeams();

  useEffect(() => {
    if (!isLoading) {
      setTeams(userTeams);
    }
    // Load user avatar and username
    const savedImage = localStorage.getItem("userAvatar");
    const savedUsername = localStorage.getItem("username");

    if (savedImage) setSelectedImage(savedImage);
    if (savedUsername) setUsername(savedUsername);
  }, [isLoading, userTeams]);

  const handleAddTeamClick = () => {
    // Redirect to the create-team page
    router.push("/create-team");
  };

  // Trigger editing mode for the selected team
  const triggerEditTeam = (index: number) => {
    setEditIndex(index);
    setEditedTeamName(teams[index].teamName); // Pre-fill the team name input
  };

  const handleEditTeam = async (index: number) => {
    const updatedTeam = teams[index];
    console.log("Updated team:", updatedTeam); // Log the updated team for debugging
    try {
      const response = await fetch(`/api/teams/${updatedTeam.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: userId,
          teamName: editedTeamName || updatedTeam.teamName, // Use the updated team name
          image: updatedTeam.image,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const updatedTeams = [...teams];
        updatedTeams[index] = data; // Update the team data in the state
        setTeams(updatedTeams);
        setEditIndex(null); // Reset edit index after saving
      } else {
        console.error("Failed to update team");
      }
    } catch (error) {
      console.error("Error updating team:", error);
    }
  };

  const handleDeleteTeam = (index: number) => {
    setSelectedTeam(teams[index]); // Store the selected team details
    setDeleteIndex(index);
    setIsDeleteModalVisible(true);
  };

  const confirmDeleteTeam = async () => {
    if (deleteIndex !== null) {
      const teamToDelete = teams[deleteIndex];

      if (teamToDelete.id && userId) {
        // Ensure teamToDelete.id is defined
        deleteTeam(userId, teamToDelete.id); // Call the deleteTeam function
      } else {
        console.error("Team ID is undefined");
      }

      //   try {
      //     const response = await fetch(
      //       `/api/teams/${userId}/${teamToDelete.id}`,
      //       {
      //         method: "DELETE",
      //       }
      //     );

      //     console.log(response);

      //     if (response.ok) {
      //       console.log("Team deleted successfully"); // Log if delete is successful
      //       const updatedTeams = teams.filter((_, i) => i !== deleteIndex);
      //       setTeams(updatedTeams);
      //       setIsDeleteModalVisible(false);
      //     } else {
      //       console.error("Failed to delete team");
      //     }
      //   } catch (error) {
      //     console.error("Error deleting team:", error);
      //   }
      // } else {
      //   console.warn("No team selected for deletion");
      // }
    }
  };

  // Trigger the avatar change modal
  const handleAvatarChange = (index: number) => {
    setTeamIndexToEditAvatar(index);
    setIsChooseAvatarVisible(true); // Show the avatar selection modal
  };

  // Select the new avatar for the team
  const handleAvatarSelection = async (newAvatar: string) => {
    if (teamIndexToEditAvatar !== null) {
      const updatedTeam = teams[teamIndexToEditAvatar];
      try {
        const response = await fetch(`/api/teams/${userId}/${updatedTeam.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: userId,
            teamName: updatedTeam.teamName, // Keep the current team name
            image: newAvatar, // Update the image with the new avatar
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const updatedTeams = [...teams];
          updatedTeams[teamIndexToEditAvatar] = data; // Update the team data in state
          setTeams(updatedTeams);
          setIsChooseAvatarVisible(false); // Hide the avatar selection modal
          setTeamIndexToEditAvatar(null); // Reset the team index for avatar change
        } else {
          console.error("Failed to update avatar");
        }
      } catch (error) {
        console.error("Error updating avatar:", error);
      }
    }
  };

  // Navigate to the team schedule page when clicking on the avatar
  const handleNavigateToSchedule = (teamId: number) => {
    console.log("Navigating to team schedule:", teamId); // Log the team ID for debugging
    if (userId) {
      router.push(`/team-schedule/${userId}/${teamId}`);
    } else {
      console.error("User not logged in");
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-black w-full h-full bg-[url('/img/bg-img_01.webp')] bg-cover bg-center">
        <div className="bg-[black]/85 w-full h-screen flex flex-col items-center justify-center mt-[-70px]">
          <div className="bg-[#6606E3]/5 w-full flex flex-col items-center justify-center h-full">
            {/* Display Teams */}
            <div className="flex flex-col justify-center items-center w-full">
              <div className="flex xxs:flex-col xxs:justify-center xxs:items-center md:items-baseline md:flex-row items-baseline text-white my-16 mb-4">
                <h1 className="text-white text-[32px] font-sofia xxs:mb-4 md:mb-0">
                  Who are you playing with?
                </h1>
                {teams.length > 0 && (
                  <span
                    className="text-sm font-extralight flex justify-center items-center hover:text-lightPurple hover:cursor-pointer"
                    onClick={() => setIsEditing(!isEditing)}
                  >
                    {isEditing ? (
                      <>
                        &nbsp;&nbsp;&nbsp;&nbsp;
                        <MdCheck />
                        &nbsp;Finished editing?
                      </>
                    ) : (
                      <>
                        &nbsp;&nbsp;&nbsp;&nbsp;
                        <MdEdit />
                        &nbsp;Edit teams
                      </>
                    )}
                  </span>
                )}
              </div>

              {teams.length === 0 ? (
                <p className="text-white text-sm text-center mb-5">
                  Please create your first team to start
                </p>
              ) : (
                <div className="relative w-[80%] flex items-center">
                  {/* Teams Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 px-10 my-20 w-full">
                    {teams.map((team, index) => (
                      <div
                        key={team.id} // Ensure this matches the actual property name in your data
                        className="flex flex-col items-center relative"
                      >
                        {/* Navigate to the team schedule page when clicking on the avatar */}
                        <div
                          onClick={() => {
                            if (!isEditing) {
                              handleNavigateToSchedule(team.id); // Only navigate if not in edit mode
                            }
                          }}
                          className="bg-darkPurple w-48 h-48 rounded-e-3xl rounded-t-3xl hover:border-green hover:border-2 transition-all relative group"
                        >
                          <Image
                            src={team.image}
                            alt={team.teamName}
                            className="w-full h-full object-cover rounded-e-3xl rounded-t-3xl"
                            width={500}
                            height={500}
                          />
                          {isEditing && (
                            <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/50 rounded-e-3xl rounded-t-3xl">
                              <button
                                className="text-white hover:text-lightGrey"
                                onClick={() => triggerEditTeam(index)} // Trigger edit
                              >
                                <MdEdit size={24} />
                              </button>
                              <button
                                className="text-white hover:text-red"
                                onClick={() => handleDeleteTeam(index)}
                              >
                                <MdDelete size={24} />
                              </button>
                            </div>
                          )}
                        </div>

                        {editIndex === index ? (
                          <div className="flex flex-col items-center mt-2">
                            <input
                              type="text"
                              value={editedTeamName}
                              onChange={(e) =>
                                setEditedTeamName(e.target.value)
                              } // Update team name
                              className="bg-transparent border-2 border-white w-[192px] px-2 py-1 rounded text-white text-sm mt-4"
                            />
                            <button
                              onClick={() => handleAvatarChange(index)}
                              className="text-sm text-white hover:text-lightPurple underline mt-4 mb-6"
                            >
                              Change Avatar
                            </button>
                            <GreenButton
                              onClick={() => handleEditTeam(index)}
                              className="w-[100px] text-xs"
                            >
                              Save
                            </GreenButton>
                          </div>
                        ) : (
                          <p className="text-white font-extralight text-sm mt-2 text-center">
                            {team.teamName}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Add new team button */}
              <GreenButton
                onClick={handleAddTeamClick}
                className="text-[16px] font-sofia font-bold w-[224px] h-[64px]"
              >
                Add new team
              </GreenButton>
            </div>
          </div>
        </div>
      </div>

      {/* Choose Avatar Modal */}
      {isChooseAvatarVisible && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-20">
          <div className="opacity-100 translate-y-0 transition-all duration-500 ease-in-out transform p-16 bg-lightPurple/15 min-w-[320px] md:min-w-[520px] rounded-lg backdrop-blur-[14px] backdrop-brightness-[1.4]">
            <div
              className="flex items-center justify-center text-white hover:text-lightPurple cursor-pointer mb-6"
              onClick={() => setIsChooseAvatarVisible(false)} // Hide modal when clicking "Go back"
            >
              <IoMdArrowRoundBack className="w-6 h-6" />
              <h2 className="ml-2">Go back</h2>
            </div>
            <p className="text-sm text-lightGrey font-extralight mb-4">
              Choose a team avatar
            </p>
            <div className="grid grid-cols-3 gap-4">
              {[...Array(9)].map((_, index) => (
                <AvatarButton
                  key={`avatar_${index}`}
                  onClick={() =>
                    handleAvatarSelection(`/img/avatar_${index + 1}.jpeg`)
                  } // Update avatar
                  imageSrc={`/img/avatar_${index + 1}.jpeg`}
                  altText={`Avatar ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalVisible && selectedTeam && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-20">
          <div className="bg-darkPurple p-8 rounded-lg text-center">
            <p className="text-white mb-4">
              Are you sure you want to delete{" "}
              <span className="font-bold">{selectedTeam.teamName}</span>? This
              change is <span style={{ color: "red" }}>irreversible.</span>
            </p>
            <div className="flex justify-center gap-4">
              <GreenButton onClick={confirmDeleteTeam} className="w-[100px]">
                Confirm
              </GreenButton>
              <button
                onClick={() => setIsDeleteModalVisible(false)}
                className="text-white underline"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
