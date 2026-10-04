import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isAdmin from "@/libs/isAdmin";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (!isAdmin(currentUser.email)) {
      return res
        .status(403)
        .json({ error: "Only the administrator can create group chats." });
    }

    const { name, participantIds } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        error: "Group chat name is required.",
      });
    }

    const selectedParticipantIds = Array.isArray(participantIds)
      ? participantIds.filter(
          (participantId): participantId is string =>
            typeof participantId === "string" && participantId.trim().length > 0
        )
      : [];

    const participantIdsWithAdmin = Array.from(
      new Set([currentUser.id, ...selectedParticipantIds])
    );

    const groupConversation = await prisma.groupConversation.create({
      data: {
        name: name.trim(),
        participantIds: participantIdsWithAdmin,
      },
    });

    await prisma.notification.createMany({
      data: participantIdsWithAdmin.map((userId) => ({
        body:
          userId === currentUser.id
            ? `You created the group chat "${groupConversation.name}".`
            : `You have been invited to the group chat "${groupConversation.name}".`,
        userId,
        groupConversationId: groupConversation.id,
        senderId: userId === currentUser.id ? null : currentUser.id,
      })),
    });

    return res.status(201).json(groupConversation);
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to create the group chat.",
    });
  }
}

/*import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isAdmin from "@/libs/isAdmin";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (!isAdmin(currentUser.email)) {
      return res.status(403).json({
        error: "Only the administrator can create group chats.",
      });
    }

    const { name, participantIds } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        error: "A group chat name is required.",
      });
    }

    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({
        error: "At least one user must be selected.",
      });
    }

    const selectedParticipantIds = Array.from(
      new Set(
        participantIds.filter(
          (id): id is string =>
            typeof id === "string" && id.trim().length > 0
        )
      )
    );

    if (selectedParticipantIds.length === 0) {
      return res.status(400).json({
        error: "At least one valid user must be selected.",
      });
    }

    const users = await prisma.user.findMany({
      where: {
        id: {
          in: selectedParticipantIds,
        },
      },
      select: {
        id: true,
      },
    });

    if (users.length !== selectedParticipantIds.length) {
      return res.status(400).json({
        error: "One or more selected users could not be found.",
      });
    }

    const participantIdsWithAdmin = Array.from(
      new Set([
        currentUser.id,
        ...selectedParticipantIds,
      ])
    );

    const groupConversation =
      await prisma.groupConversation.create({
        data: {
          name: name.trim(),
          participantIds: participantIdsWithAdmin,
        },
      });

    await prisma.notification.createMany({
      data: selectedParticipantIds.map((userId) => ({
        body: `You have been invited to the group chat "${groupConversation.name}".`,
        userId,
        groupConversationId: groupConversation.id,
      })),
    });

    return res.status(201).json(groupConversation);
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to create group chat.",
    });
  }
}*/