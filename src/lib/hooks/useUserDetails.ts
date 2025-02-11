// import { useState, useCallback } from "react";
// import { useSession } from "next-auth/react";

// interface UserData {
//   id: string;
//   name: string;
//   image: string | null;
// }

// export function useUserDetails() {
//   const [isLoading, setIsLoading] = useState(true);
//   const [username, setUserName] = useState<string>("");
//   const [userImage, setUserImage] = useState<string>("");
//   const [error, setError] = useState<string | null>(null);

//   const { data: session } = useSession();
//   const userId = session?.user?.id;

//   const fetchUserDetails = useCallback(async () => {
//     if (userId) {
//       try {
//         const response = await fetch(`/api/user?userId=${userId}`);
//         if (response.ok) {
//           const data: UserData[] = await response.json();

//           // Find the user object that matches the userId
//           const user = data.find((user) => user.id === userId);
//           if (user) {
//             setUserName(user.name);
//             if (user.image) setUserImage(user.image);
//             console.log("User Data:", user.image);
//           } else {
//             setError("User not found.");
//           }
//         } else {
//           setError("Failed to fetch user data.");
//         }
//       } catch (err) {
//         setError("Error fetching user data.");
//         console.error(err);
//       } finally {
//         setIsLoading(false);
//       }
//     }
//   }, [userId]);

//   const changeUserName = async (newName: string) => {
//     try {
//       const response = await fetch(`/api/user/${userId}`, {
//         method: "PUT",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({ name: newName }),
//       });
//       if (response.ok) {
//         setUserName(newName);
//       } else {
//         setError("Failed to update user name.");
//       }
//     } catch (err) {
//       setError("Error updating user name.");
//       console.error(err);
//     }
//   };

//   return {
//     username,
//     userImage,
//     isLoading,
//     error,
//     changeUserName,
//     refetch: fetchUserDetails,
//   };
// }

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface UserData {
  id: string;
  name: string;
  image: string | null;
}

export function useUserDetails() {
  const [isLoading, setIsLoading] = useState(true);
  const [username, setUserName] = useState<string>("");
  const [userImage, setUserImage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const { data: session } = useSession();
  const userId = session?.user?.id;

  const fetchUserDetails = useCallback(async () => {
    if (userId) {
      console.log("Fetching user details for:", userId);
      try {
        const response = await fetch(`/api/user?userId=${userId}`);
        if (response.ok) {
          const data: UserData = await response.json();
          setUserName(data.name);
          setUserImage(data.image || "");
        } else {
          setError("Failed to fetch user data.");
        }
      } catch (err) {
        setError("Error fetching user data.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
  }, [userId]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const changeUserName = async (newName: string) => {
    try {
      const response = await fetch(`/api/user?userId=${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name: newName }),
      });
      if (response.ok) {
        setUserName(newName);
      } else {
        setError("Failed to update user name.");
      }
    } catch (err) {
      setError("Error updating user name.");
      console.error(err);
    }
  };

  return {
    username,
    userImage,
    isLoading,
    error,
    changeUserName,
    refetch: fetchUserDetails,
  };
}
