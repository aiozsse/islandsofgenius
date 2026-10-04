import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isAdmin from "@/libs/isAdmin";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (!isAdmin(currentUser.email)) {
      return res.status(403).json({
        error: "Only the administrator can access the user list.",
      });
    }

    const users = await prisma.user.findMany({
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        profileImage: true,
      },
    });

    return res.status(200).json(users);
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to retrieve users.",
    });
  }
}