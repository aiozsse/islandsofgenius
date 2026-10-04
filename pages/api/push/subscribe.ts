import { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    const { subscription } = req.body;

    if (!subscription) {
      return res.status(400).json({
        error: "Push subscription is required.",
      });
    }

    const { endpoint, keys } = subscription;

    if (
      typeof endpoint !== "string" ||
      !endpoint ||
      !keys ||
      typeof keys.p256dh !== "string" ||
      typeof keys.auth !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid push subscription.",
      });
    }

    await prisma.pushSubscription.upsert({
      where: {
        endpoint,
      },
      update: {
        p256dh: keys.p256dh,
        auth: keys.auth,
        userId: currentUser.id,
        updatedAt: new Date(),
      },
      create: {
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        userId: currentUser.id,
      },
    });

    return res.status(201).json({
      message: "Push subscription saved.",
    });
  } catch (error) {
    console.log(error);

    return res.status(400).json({
      error: "Unable to save push subscription.",
    });
  }
}