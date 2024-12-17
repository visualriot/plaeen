"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation"; // Import usePathname
import Navbar from "@/components/layout/Navbar";
import GreenButton from "@/components/buttons/GreenButton";
import { MdEdit, MdDelete } from "react-icons/md";

interface Team {
  id: number;
  teamName: string;
  image: string;
}

export default function UserTeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editedTeamName, setEditedTeamName] = useState<string>("");
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState<boolean>(false);
  const [teamToDelete, setTeamToDelete] = useState<Team | null>(null);

  const router = useRouter();
  const pathname = usePathname(); // Extract the current path

  // Extract userId from the URL
  const userId = pathname.split("/")[2]; // /teams/[userId] => grabs userId

  useEffect(() => {
    const fetchUserTeams = async () => {
      if (!userId) return;

      try {
        const response = await fetch(`/api/teams?userId=${userId}`);
        if (response.ok) {
          const data = await response.json();
          setTeams(data);
        } else {
          console.error("Failed to fetch teams");
        }
      } catch (error) {
        console.error("Error fetching teams:", error);
      }
    };

    fetchUserTeams();
  }, [userId]);

  const handleDeleteTeam = (team: Team) => {
    setTeamToDelete(team);
    setIsDeleteModalVisible(true);
  };

  const confirmDeleteTeam = async () => {
    if (!teamToDelete) return;

    try {
      const response = await fetch(`/api/teams/${teamToDelete.id}`, { method: "DELETE" });
      if (response.ok) {
        setTeams(teams.filter((team) => team.id !== teamToDelete.id));
        setIsDeleteModalVisible(false);
      } else {
        console.error("Failed to delete team");
      }
    } catch (error) {
      console.error("Error deleting team:", error);
    }
  };

  return (
    <>
      <Navbar />
      <div className="bg-black w-full min-h-screen flex flex-col items-center">
        <h1 className="text-white text-[32px] mt-10">Your Teams</h1>

        {teams.length === 0 ? (
          <p className="text-white mt-4">You haven’t created any teams yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 mt-8 px-10">
            {teams.map((team, index) => (
              <div key={team.id} className="relative flex flex-col items-center">
                <div className="bg-darkPurple w-48 h-48 rounded-e-3xl rounded-t-3xl overflow-hidden">
                  <img
                    src={team.image}
                    alt={team.teamName}
                    className="w-full h-full object-cover"
                  />
                  {isEditing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                      <button
                        onClick={() => setEditIndex(index)}
                        className="text-white hover:text-lightGrey mx-2"
                      >
                        <MdEdit size={24} />
                      </button>
                      <button
                        onClick={() => handleDeleteTeam(team)}
                        className="text-white hover:text-red mx-2"
                      >
                        <MdDelete size={24} />
                      </button>
                    </div>
                  )}
                </div>
                <h3 className="text-white mt-4 text-center">{team.teamName}</h3>
              </div>
            ))}
          </div>
        )}

        <GreenButton onClick={() => setIsEditing(!isEditing)} className="mt-8">
          {isEditing ? "Finish Editing" : "Edit Teams"}
        </GreenButton>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteModalVisible && teamToDelete && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
          <div className="bg-darkPurple p-8 rounded-lg text-center">
            <p className="text-white mb-4">
              Are you sure you want to delete <span className="font-bold">{teamToDelete.teamName}</span>?
            </p>
            <div className="flex justify-center gap-4">
              <GreenButton onClick={confirmDeleteTeam}>Confirm</GreenButton>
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
