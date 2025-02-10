import { NextApiRequest, NextApiResponse } from "next";
import { getUserByUsername } from "@/lib/data/user";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === "GET") {
    const { username } = req.query;

    if (typeof username !== "string") {
      return res.status(400).json({ error: "Invalid username" });
    }

    try {
      console.log("Checking username uniqueness for:", username);
      const user = await getUserByUsername(username);
      const isAvailable = !user;
      return res.status(200).json({ isAvailable });
    } catch (error) {
      console.error("Error checking username uniqueness:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  } else {
    res.setHeader("Allow", ["GET"]);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
