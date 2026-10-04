import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import isAdmin from "@/libs/isAdmin";
import webPush from "@/libs/webPush";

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
        error: "Only the administrator can send test notifications.",
      });
    }

    const subscriptions =
      await prisma.pushSubscription.findMany({
        where: {
          userId: currentUser.id,
        },
      });

    if (subscriptions.length === 0) {
      return res.status(404).json({
        error: "No push subscription was found.",
      });
    }

    const payload = JSON.stringify({
      title: "Islands of Genius",
      body: "Push notifications are working! 🏝️🧠",
      url: "/",
    });

    const results = await Promise.allSettled(
      subscriptions.map(async (subscription) => {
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

          return true;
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
      })
    );

    const successful = results.filter(
      (result) => result.status === "fulfilled"
    ).length;

    if (successful === 0) {
      return res.status(500).json({
        error: "Unable to send the push notification.",
      });
    }

    return res.status(200).json({
      message: "Test push notification sent.",
    });
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to send test push notification.",
    });
  }
}