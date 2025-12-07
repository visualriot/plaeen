"use client"; // Ensure client-side execution

import { useRef, useState, useEffect, useCallback } from "react";
import { TiPlus } from "react-icons/ti";
import Navbar from "@/components/layout/Navbar";
import GreenButton from "@/components/buttons/GreenButton";
import { useSession } from "next-auth/react"; // For session data
import { useRouter } from "next/navigation"; // For navigation
import Image from "next/image";
import { useUserDetails } from "@/lib/hooks/useUserDetails";

export default function Page() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [usernameInput, setUsernameInput] = useState<string>("");
  const [isUsernameValid, setIsUsernameValid] = useState<boolean>(true); // Track username validity
  const [isUsernameChecking, setIsUsernameChecking] = useState<boolean>(false); // Track username checking
  const [message, setMessage] = useState<string | null>(null); // State for all messages (errors, feedback, etc)
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: session, status } = useSession(); // Get the user session
  const router = useRouter(); // Initialize the Next.js router

  const { username, userImage, changeUserName, isLoading, refetch } =
    useUserDetails(); // Fetch user details

  const fetchUserDetails = useCallback(async () => {
    if (!session?.user?.id) {
      console.error("No user session found.");
      return;
    }

    try {
      const response = await fetch(`/api/user`);
      if (response.ok) {
        const data = await response.json();
        // if (data.name) setUsername(data.name);
        if (data.image) setSelectedImage(data.image);
      } else {
        try {
          const errorData = await response.json();
          console.error(
            `Failed to fetch user details: ${response.status}`,
            errorData
          );
        } catch {
          console.error(`Failed to fetch user details: ${response.status}`);
        }
      }
    } catch (error) {
      console.error("Error fetching user details:", error);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (status === "authenticated") {
      console.log("Status:", status);
    }
  }, [status]);

  useEffect(() => {
    console.log("Page mounted - Current session status:", status);
    console.log("Session data:", session);
  }, [session, status]);

  useEffect(() => {
    if (!isLoading && username) {
      setUsernameInput(username); // Set the username input with fetched username
    }
    if (!isLoading && userImage) {
      setSelectedImage(userImage); // Set the selected image with fetched user image
    }
  }, [isLoading, username, userImage]);

  // useEffect(() => {
  //   if (status === "authenticated" && session?.user?.id) {
  //     // Fetch existing user data (name and image) from the database if available
  //     fetchUserDetails();
  //   } else if (status === "unauthenticated") {
  //     console.error("No user session found.");
  //   }
  // }, [session, status]);

  useEffect(() => {
    // Always call the hook, but conditionally execute logic inside it
    if (status === "authenticated") {
      fetchUserDetails();
    }
  }, [status, fetchUserDetails]);

  const handleFileInputClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        setMessage("File size exceeds 2MB.");
        return;
      } else {
        setMessage(null);
        const reader = new FileReader();
        reader.onloadend = () => setSelectedImage(reader.result as string);
        reader.readAsDataURL(file);
      }
    }
  };

  // const checkUsernameUniqueness = async (newUsername: string) => {
  //   setIsUsernameChecking(true);
  //   try {
  //     const response = await fetch(
  //       `/api/user/check-username?username=${newUsername}`
  //     );
  //     const { isAvailable } = await response.json();
  //     setIsUsernameValid(isAvailable);
  //   } catch (error) {
  //     console.error("Error checking username uniqueness:", error);
  //   } finally {
  //     setIsUsernameChecking(false);
  //   }
  // };

  const checkUsernameUniqueness = async (newUsername: string) => {
    setIsUsernameChecking(true);
    try {
      const response = await fetch(
        `/api/user/check-username?username=${newUsername}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const { isAvailable } = await response.json();
      setIsUsernameValid(isAvailable);
    } catch (error) {
      console.error("Error checking username uniqueness:", error);
    } finally {
      setIsUsernameChecking(false);
    }
  };

  const debouncedCheckUsernameUniqueness = debounce(
    checkUsernameUniqueness,
    500
  );

  function debounce(func: (...args: any[]) => void, wait: number) {
    let timeout: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }

  const handleUsernameChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newUsername = event.target.value;
    setUsernameInput(newUsername);

    if (newUsername.length > 0) {
      debouncedCheckUsernameUniqueness(newUsername);
    } else {
      setIsUsernameValid(true);
    }
  };

  // const handleUsernameChange = async (
  //   event: React.ChangeEvent<HTMLInputElement>
  // ) => {
  //   const newUsername = event.target.value;
  //   // changeUserName(newUsername);
  //   setUsernameInput(newUsername);

  //   if (newUsername.length > 0) {
  //     await checkUsernameUniqueness(newUsername);
  //   } else {
  //     setIsUsernameValid(true);
  //   }
  // };

  const handleContinue = async () => {
    console.log("Session status:", status);
    console.log("Session data:", session);
    console.log("Username input:", usernameInput);
    console.log("Selected image:", selectedImage ? "present" : "missing");

    if (status === "loading") {
      console.error("Session is still loading. Please wait.");
      setMessage("Session is still loading. Please wait.");
      return;
    }

    if (status === "unauthenticated") {
      console.error("User is not authenticated. Please log in first.");
      setMessage("You must be logged in to continue.");
      return;
    }

    if (!session?.user?.id) {
      console.error("Session exists but user ID is missing.");
      setMessage(
        "Session error: user ID not found. Please try logging in again."
      );
      return;
    }

    // Validate username on client side before sending
    if (usernameInput) {
      // Check length
      if (usernameInput.length > 25) {
        setMessage("Username must be less than 25 characters.");
        return;
      }

      // Check for allowed characters (letters, numbers, _ - .)
      const usernameRegex = /^[a-zA-Z0-9._-]+$/;
      if (!usernameRegex.test(usernameInput)) {
        setMessage(
          "Username can only contain letters, numbers, and the characters: _ - ."
        );
        return;
      }

      // Check if username is valid (not just whitespace)
      if (usernameInput.trim().length === 0) {
        setMessage("Username cannot be empty.");
        return;
      }
    }

    // Validate avatar image size if provided
    if (selectedImage) {
      const dataUrlMatch = selectedImage.match(
        /^data:([a-zA-Z0-9/-]+);base64,(.*)$/
      );
      if (dataUrlMatch) {
        const base64Data = dataUrlMatch[2];
        const estimatedSizeBytes = (base64Data.length * 3) / 4;
        const estimatedSizeMB = estimatedSizeBytes / (1024 * 1024);

        if (estimatedSizeMB > 2) {
          setMessage("Avatar image must be less than 2MB.");
          return;
        }
      }
    }

    const avatarData = {
      name: usernameInput || null,
      image: selectedImage || null,
      userId: session.user.id,
    };

    try {
      const response = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(avatarData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Failed to update profile:", errorData.error);
        setMessage(
          errorData.error || "Failed to update profile. Please try again."
        );
      } else {
        setMessage("Profile updated successfully! Redirecting...");
        setTimeout(() => router.push("/calendar"), 1000);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setMessage(
        "An error occurred while updating your profile. Please try again."
      );
    }
  };

  const handleSkip = () => {
    router.push("/calendar");
  };

  if (status === "loading") {
    // Show a loading spinner or return null to avoid rendering prematurely
    return <p>Loading...</p>;
  }

  return (
    <>
      <Navbar />
      <div className="bg-black w-full h-full bg-[url('/img/bg-img_01.webp')] bg-cover bg-center">
        <div className="bg-[black]/85 w-full h-screen flex flex-col items-center justify-center mt-[-70px]">
          <div className="bg-[#6606E3]/5 w-full flex flex-col items-center justify-center h-full">
            <div className="p-16 bg-lightPurple/15 min-w-[320px] md:min-w-[520px] rounded-lg backdrop-blur-[14px] backdrop-brightness-[1.4] mt-[60px]">
              <div>
                <h2 className="text-white font-semibold text-3xl mt-0.5">
                  Create your character
                </h2>
                <p className="font-light text-white text-sm mt-8">
                  Add your username
                </p>
                <p className="font-light text-gray-400 text-xs mt-2">
                  You&apos;ve been assigned a temporary username. Feel free to
                  change it to something unique!
                </p>
                <input
                  type="text"
                  placeholder="username"
                  value={usernameInput}
                  onChange={handleUsernameChange}
                  maxLength={25}
                  className={`border-2 mt-4 w-full p-5 rounded-lg placeholder-gray-700 text-gray-900 ${
                    isUsernameValid ? "border-green bg-green" : "border-red-500"
                  }`}
                />
                <p className="text-gray-400 text-xs mt-1">
                  {usernameInput.length}/25 characters
                </p>
                {!isUsernameValid && (
                  <p className="text-red-500 mt-2 text-sm">
                    Username is already taken. Please try another.
                  </p>
                )}
              </div>
              <div className="flex mt-8 items-center">
                {selectedImage ? (
                  <Image
                    src={selectedImage}
                    alt="Selected Avatar"
                    className="rounded-full object-cover"
                    width={77}
                    height={77}
                  />
                ) : (
                  <div
                    onClick={handleFileInputClick}
                    className="border border-taupe bg-taupe opacity-35 rounded-full w-[77px] h-[77px] flex items-center justify-center text-white text-2xl cursor-pointer"
                  >
                    <TiPlus />
                  </div>
                )}
                <button
                  onClick={handleFileInputClick}
                  className="text-green underline ml-5"
                  title="Please upload an image in JPG or PNG format with a size of 2MB or less."
                >
                  Upload avatar
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/jpeg, image/png"
                  style={{ display: "none" }}
                  onChange={handleFileChange}
                />
              </div>
              {message && (
                <div className="text-white mt-2 text-sm">{message}</div>
              )}
              <div onClick={handleContinue}>
                <GreenButton
                  onClick={handleContinue}
                  disabled={isUsernameChecking}
                  className={`mt-8 p-[1.25rem!important] text-black w-full ${
                    !isUsernameChecking ? "" : "opacity-50 cursor-not-allowed"
                  }`}
                >
                  {isUsernameChecking ? "Checking..." : "Continue"}
                </GreenButton>
              </div>
              <div onClick={handleSkip}>
                <div className="text-white underline text-sm flex justify-center mt-8 hover:text-gray-300 cursor-pointer">
                  Skip for now
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
