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

    if (req.method === "GET") {
      const conversations = await prisma.conversation.findMany({
        where: {
          participantIds: {
            has: currentUser.id,
          },
        },
        orderBy: {
          updatedAt: "desc",
        },
        include: {
          messages: {
            orderBy: {
              createdAt: "desc",
            },
            take: 1,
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

      const otherUserIds = conversations
        .map((conversation) =>
          conversation.participantIds.find(
            (id) => id !== currentUser.id
          )
        )
        .filter(
          (id): id is string => Boolean(id)
        );

      const users = await prisma.user.findMany({
        where: {
          id: {
            in: otherUserIds,
          },
        },
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          profileImage: true,
          followingIds: true,
        },
      });

      const conversationsWithUsers = conversations.map(
        (conversation) => {
          const otherUserId =
            conversation.participantIds.find(
              (id) => id !== currentUser.id
            );

          const otherUser = users.find(
            (user) => user.id === otherUserId
          );

          return {
            ...conversation,
            otherUser: otherUser || null,
          };
        }
      );

      return res.status(200).json(conversationsWithUsers);
    }

    if (req.method === "POST") {
      const { userId } = req.body;

      if (!userId || typeof userId !== "string") {
        return res.status(400).json({
          error: "Invalid user ID",
        });
      }

      if (userId === currentUser.id) {
        return res.status(400).json({
          error: "You cannot message yourself",
        });
      }

      const otherUser = await prisma.user.findUnique({
        where: {
          id: userId,
        },
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          profileImage: true,
          followingIds: true,
        },
      });

      if (!otherUser) {
        return res.status(404).json({
          error: "User not found",
        });
      }

      const canMessage = await isMutualConnection(
        currentUser.id,
        userId
      );

      if (!canMessage) {
        return res.status(403).json({
          error: "You can only message mutual connections",
        });
      }

      const existingConversations =
        await prisma.conversation.findMany({
          where: {
            participantIds: {
              has: currentUser.id,
            },
          },
        });

      const existingConversation =
        existingConversations.find(
          (conversation) =>
            conversation.participantIds.length === 2 &&
            conversation.participantIds.includes(userId)
        );

      if (existingConversation) {
        return res.status(200).json({
          ...existingConversation,
          otherUser,
        });
      }

      const conversation =
        await prisma.conversation.create({
          data: {
            participantIds: [
              currentUser.id,
              userId,
            ],
          },
        });

      return res.status(200).json({
        ...conversation,
        otherUser,
      });
    }

    return res.status(405).end();
  } catch (error) {
    console.log(error);

    return res.status(401).end();
  }
}