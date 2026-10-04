import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    await serverAuth(req, res);

    const { userId } = req.query;

    if (!userId || typeof userId !== "string") {
      throw new Error("Invalid ID");
    }

    const existingUser = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        error: "User not found",
      });
    }

    const followingIds = existingUser.followingIds || [];

    const followingUsers = await prisma.user.findMany({
      where: {
        id: {
          in: followingIds,
        },
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        profileImage: true,
      },
    });

    const followersUsers = await prisma.user.findMany({
      where: {
        followingIds: {
          has: userId,
        },
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        profileImage: true,
      },
    });

    const following = followingIds
      .map((id) =>
        followingUsers.find((user) => user.id === id)
      )
      .filter(
        (user): user is (typeof followingUsers)[number] =>
          Boolean(user)
      );

    return res.status(200).json({
      following,
      followers: followersUsers,
    });
  } catch (error) {
    console.log(error);

    return res.status(401).end();
  }
}