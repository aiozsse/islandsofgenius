import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isMutualConnection from "@/libs/isMutualConnection";
import webPush from "@/libs/webPush";

const ADMIN_EMAIL = "dominiquecastaneda@yahoo.com";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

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

    const { body } = req.body;

    if (
      !body ||
      typeof body !== "string" ||
      !body.trim()
    ) {
      return res.status(400).json({
        error: "Message cannot be empty",
      });
    }

    const conversation =
      await prisma.conversation.findUnique({
        where: {
          id: conversationId,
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
          "You can only message mutual connections",
      });
    }

    const message = await prisma.message.create({
      data: {
        body: body.trim(),
        senderId: currentUser.id,
        conversationId,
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

    // Create a notification for the recipient.
    try {
      await prisma.notification.create({
        data: {
          body: `${currentUser.name} sent you a message!`,
          userId: otherUserId,
          conversationId,
          senderId: currentUser.id,
        },
      });

      await prisma.user.update({
        where: {
          id: otherUserId,
        },
        data: {
          hasNotification: true,
        },
      });
    } catch (error) {
      console.log(
        "Unable to create message notification:",
        error
      );
    }

    // Send a push notification to the administrator.
    // Push failures do not affect message delivery.
    try {
      const admin = await prisma.user.findUnique({
        where: {
          email: ADMIN_EMAIL,
        },
        include: {
          pushSubscriptions: true,
        },
      });

      if (admin?.pushSubscriptions?.length) {
        const payload = JSON.stringify({
          title: "Islands of Genius",
          body: `${currentUser.name || "A user"} sent you a message. 🏝️🧠`,
          url: `/messages/${conversationId}`,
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
        "Unable to send direct message push notification:",
        error
      );
    }

    return res.status(200).json(message);
  } catch (error) {
    console.log(error);

    return res.status(400).end();
  }
}

/*import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isMutualConnection from "@/libs/isMutualConnection";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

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

    const { body } = req.body;

    if (
      !body ||
      typeof body !== "string" ||
      !body.trim()
    ) {
      return res.status(400).json({
        error: "Message cannot be empty",
      });
    }

    const conversation =
      await prisma.conversation.findUnique({
        where: {
          id: conversationId,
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
          "You can only message mutual connections",
      });
    }

    const message = await prisma.message.create({
      data: {
        body: body.trim(),
        senderId: currentUser.id,
        conversationId,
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

    // Create a notification for the recipient.
    try {
      await prisma.notification.create({
        data: {
          body: `${currentUser.name} sent you a message!`,
          userId: otherUserId,
          conversationId,
        },
      });

      await prisma.user.update({
        where: {
          id: otherUserId,
        },
        data: {
          hasNotification: true,
        },
      });
    } catch (error) {
      console.log(
        "Unable to create message notification:",
        error
      );
    }

    return res.status(200).json(message);
  } catch (error) {
    console.log(error);

    return res.status(400).end();
  }
}*/