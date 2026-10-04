import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isAdmin from "@/libs/isAdmin";
import webPush from "@/libs/webPush";

const ADMIN_EMAIL = "dominiquecastaneda@yahoo.com";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET" && req.method !== "POST") {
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

    const groupConversation =
      await prisma.groupConversation.findUnique({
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
    const userIsMember =
      groupConversation.participantIds.includes(currentUser.id);

    if (!userIsAdmin && !userIsMember) {
      return res.status(403).json({
        error: "You do not have access to this group chat.",
      });
    }

    if (req.method === "GET") {
      const messages = await prisma.groupMessage.findMany({
        where: {
          groupConversationId,
        },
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
      });

      return res.status(200).json(messages);
    }

    const { body } = req.body;

    if (
      !body ||
      typeof body !== "string" ||
      !body.trim()
    ) {
      return res.status(400).json({
        error: "Message cannot be empty.",
      });
    }

    const message = await prisma.groupMessage.create({
      data: {
        body: body.trim(),
        senderId: currentUser.id,
        groupConversationId,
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
    });

    const otherParticipantIds =
      groupConversation.participantIds.filter(
        (participantId) => participantId !== currentUser.id
      );

    if (otherParticipantIds.length > 0) {
      await prisma.notification.createMany({
        data: otherParticipantIds.map((userId) => ({
          body: `${currentUser.name} sent a message in the group chat "${groupConversation.name}".`,
          userId,
          senderId: currentUser.id,
          groupConversationId,
        })),
      });

      await prisma.user.updateMany({
        where: {
          id: {
            in: otherParticipantIds,
          },
        },
        data: {
          hasNotification: true,
        },
      });
    }

    // Send a push notification to the administrator
    // when the administrator is a member of the group.
    try {
      const admin = await prisma.user.findUnique({
        where: {
          email: ADMIN_EMAIL,
        },
        include: {
          pushSubscriptions: true,
        },
      });

      const adminIsMember =
        groupConversation.participantIds.includes(
          admin?.id || ""
        );

      const adminIsSender =
        admin?.id === currentUser.id;

      if (
        admin &&
        adminIsMember &&
        !adminIsSender &&
        admin.pushSubscriptions.length > 0
      ) {
        const payload = JSON.stringify({
          title: "Islands of Genius",
          body: `${currentUser.name || "A user"} sent a message in "${groupConversation.name}". 🏝️🧠`,
          url: `/group-conversations/${groupConversationId}`,
        });

        await Promise.allSettled(
          admin.pushSubscriptions.map(
            async (subscription) => {
              try {
                await webPush.sendNotification(
                  {
                    endpoint: subscription.endpoint,
                    keys: {
                      p256dh: subscription.p256dh,
                      auth: subscription.auth,
                    },
                  },
                  payload
                );
              } catch (error: any) {
                if (
                  error?.statusCode === 404 ||
                  error?.statusCode === 410
                ) {
                  await prisma.pushSubscription.delete({
                    where: {
                      id: subscription.id,
                    },
                  });
                }

                throw error;
              }
            }
          )
        );
      }
    } catch (error) {
      console.error(
        "Unable to send group message push notification:",
        error
      );
    }

    return res.status(201).json(message);
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to process the group message.",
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
  if (req.method !== "GET" && req.method !== "POST") {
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
      const messages = await prisma.groupMessage.findMany({
        where: {
          groupConversationId,
        },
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
      });

      return res.status(200).json(messages);
    }

    const { body } = req.body;

    if (!body || typeof body !== "string" || !body.trim()) {
      return res.status(400).json({
        error: "Message cannot be empty.",
      });
    }

    const message = await prisma.groupMessage.create({
      data: {
        body: body.trim(),
        senderId: currentUser.id,
        groupConversationId,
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
    });

    return res.status(201).json(message);
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to process the group message.",
    });
  }
}*/