import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";

interface TeamData {
  id: number;
  teamName: string;
  image: string;
}

export async function deleteTeam(userId: string, teamId: number) {
  try {
    const response = await fetch(`/api/teams/${userId}/${teamId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Failed to delete team:", errorText);
      throw new Error(`Error deleting team: ${response.statusText}`);
    }
  } catch (err) {
    console.error("Error deleting team data:", err);
  }
}
