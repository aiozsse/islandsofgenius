import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isMutualConnection from "@/libs/isMutualConnection";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const { currentUser } = await serverAuth(req, res);

    const { conversationId } = req.query;

    if (
      !conversationId ||
      typeof conversationId !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid conversation ID",
      });
    }

    const conversation =
      await prisma.conversation.findUnique({
        where: {
          id: conversationId,
        },
        include: {
          messages: {
            orderBy: {
              createdAt: "asc",
            },
            include: {
              sender: {
                select: {
                  id: true,
                  name: true,
                  username: true,
                  image: true,
                  profileImage: true,
                },
              },
            },
          },
        },
      });

    if (!conversation) {
      return res.status(404).json({
        error: "Conversation not found",
      });
    }

    if (
      !conversation.participantIds.includes(
        currentUser.id
      )
    ) {
      return res.status(403).json({
        error: "You are not part of this conversation",
      });
    }

    const otherUserId =
      conversation.participantIds.find(
        (id) => id !== currentUser.id
      );

    if (!otherUserId) {
      return res.status(400).json({
        error: "Invalid conversation",
      });
    }

    const canMessage = await isMutualConnection(
      currentUser.id,
      otherUserId
    );

    if (!canMessage) {
      return res.status(403).json({
        error:
          "You can only access conversations with mutual connections",
      });
    }

    const otherUser = await prisma.user.findUnique({
      where: {
        id: otherUserId,
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        profileImage: true,
      },
    });

    return res.status(200).json({
      ...conversation,
      otherUser,
    });
  } catch (error) {
    console.log(error);

    return res.status(401).end();
  }
}