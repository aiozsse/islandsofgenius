import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isAdmin from "@/libs/isAdmin";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET" && req.method !== "DELETE") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    const { groupConversationId } = req.query;

    if (
      !groupConversationId ||
      typeof groupConversationId !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid group conversation ID.",
      });
    }

    const groupConversation = await prisma.groupConversation.findUnique({
      where: {
        id: groupConversationId,
      },
    });

    if (!groupConversation) {
      return res.status(404).json({
        error: "Group chat not found.",
      });
    }

    const userIsAdmin = isAdmin(currentUser.email);

    const userIsMember = groupConversation.participantIds.includes(
      currentUser.id
    );

    if (!userIsAdmin && !userIsMember) {
      return res.status(403).json({
        error: "You do not have access to this group chat.",
      });
    }

    if (req.method === "GET") {
      return res.status(200).json(groupConversation);
    }

    if (!userIsAdmin) {
      return res.status(403).json({
        error: "Only the administrator can delete group chats.",
      });
    }

    await prisma.groupConversation.delete({
      where: {
        id: groupConversationId,
      },
    });

    return res.status(200).json({
      message: "Group chat deleted successfully.",
    });
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to process the group chat request.",
    });
  }
}