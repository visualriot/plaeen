import { useState, useEffect } from "react";
import GreenButton from "@/components/buttons/GreenButton";
import OutlineButton from "@/components/buttons/OutlineButton";
import Image from "next/image";

interface User {
  id: string;
  name?: string; // Optional, but we'll handle this case
  image: string;
  email: string;
}

interface SelectedPlayer {
  user: {
    id: string;
    name: string; // Always a string, not optional
    image: string;
  };
  status: string;
}

interface AddPlayerModalProps {
  onAddPlayers: (players: SelectedPlayer[]) => void;
  onClose: () => void;
  users: User[];
}

const AddPlayerModal: React.FC<AddPlayerModalProps> = ({ onAddPlayers, onClose }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedPlayers, setSelectedPlayers] = useState<SelectedPlayer[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch users when modal opens
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/user");
        if (!response.ok) throw new Error("Failed to fetch users");
        const data = await response.json();
        console.log("Fetched users:", data);
        setUsers(data);
      } catch (error) {
        console.error("Error fetching users:", error);
        setError("Could not load users. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // Filter users based on the search term
  const filteredUsers = users.filter((user) =>
    (user.name ?? "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  console.log("Users in modal:", users);

  const handleSelectUser = (user: User) => {
    const existingPlayer = selectedPlayers.find((p) => p.user.id === user.id);

    if (existingPlayer) {
      setSelectedPlayers(selectedPlayers.filter((p) => p.user.id !== user.id));
    } else {
      setSelectedPlayers([
        ...selectedPlayers,
        { user: { id: user.id, name: user.name || "Unnamed Player", image: user.image }, status: "pending" },
      ]);
    }
  };

  const handleConfirmSelection = () => {
    onAddPlayers(selectedPlayers);
    onClose();
    setSelectedPlayers([]); // Clear selection on close
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-10">
      <div className="bg-white p-6 rounded-lg w-96">
        <h2 className="text-xl font-bold mb-4">Find other Plaeen members</h2>

        {/* Search Bar */}
        <input
          type="text"
          placeholder="Search for a player..."
          className="w-full p-2 mb-4 border border-gray-300 rounded-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {/* Loading & Error Handling */}
        {loading && <p className="text-gray-500">Loading users...</p>}
        {error && <p className="text-red-500">{error}</p>}

        {/* User List with Checkboxes */}
        {users.length === 0 && !loading && <p className="text-gray-500">No users available</p>}
        {!loading && !error && (
          <ul className="max-h-48 overflow-y-auto">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <li key={user.id} className="cursor-pointer">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedPlayers.some((p) => p.user.id === user.id)}
                      onChange={() => handleSelectUser(user)}
                      className="mr-4"
                    />
                    <Image
                      src={user.image || `/icons/avatar-default.jpg`}
                      alt={user.name || "Unnamed Player"}
                      className="w-8 h-8 rounded-full mr-4"
                      width={500}
                      height={500}
                    />
                    {user.name || "Unnamed Player"}
                  </div>
                </li>
              ))
            ) : (
              <li className="text-gray-500">No users found</li>
            )}
          </ul>
        )}

        {/* Buttons */}
        <div className="mt-4 flex justify-between">
          <GreenButton onClick={handleConfirmSelection} className="w-full mr-2" disabled={selectedPlayers.length === 0}>
            Send invite
          </GreenButton>
          <OutlineButton onPress={onClose} className="w-full ml-2">
            Cancel
          </OutlineButton>
        </div>
      </div>
    </div>
  );
};

export default AddPlayerModal;
