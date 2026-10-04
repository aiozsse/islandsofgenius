import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";
import webPush from "@/libs/webPush";

const ADMIN_EMAIL = "dominiquecastaneda@yahoo.com";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST" && req.method !== "DELETE") {
    return res.status(405).end();
  }

  try {
    const { userId } = req.body;

    const { currentUser } = await serverAuth(req, res);

    if (!userId || typeof userId !== "string") {
      throw new Error("Invalid ID");
    }

    if (userId === currentUser.id) {
      throw new Error("You cannot connect with yourself");
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new Error("Invalid ID");
    }

    let updatedFollowingIds = [
      ...(currentUser.followingIds || []),
    ];

    if (req.method === "POST") {
      const isNewConnection =
        !updatedFollowingIds.includes(userId);

      if (isNewConnection) {
        updatedFollowingIds.push(userId);
      }

      // NOTIFICATION PART START
      try {
        await prisma.notification.create({
          data: {
            body: `${currentUser.name} connected with you!`,
            userId,
            senderId: currentUser.id,
          },
        });

        await prisma.user.update({
          where: {
            id: userId,
          },
          data: {
            hasNotification: true,
          },
        });
      } catch (error) {
        console.log(error);
      }
      // NOTIFICATION PART END

      // PUSH NOTIFICATION PART START
      // Only notify the administrator when another
      // user connects with the administrator.
      if (
        isNewConnection &&
        user.email?.trim().toLowerCase() === ADMIN_EMAIL
      ) {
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
              body: `${currentUser.name || "A user"} connected with you! 🏝️🧠`,
              url: `/users/${currentUser.id}`,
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
            "Unable to send connection push notification:",
            error
          );
        }
      }
      // PUSH NOTIFICATION PART END
    }

    if (req.method === "DELETE") {
      const wasConnected =
        updatedFollowingIds.includes(userId);

      updatedFollowingIds = updatedFollowingIds.filter(
        (followingId) => followingId !== userId
      );

      // PUSH NOTIFICATION PART START
      // Only notify the administrator when another
      // user disconnects from the administrator.
      if (
        wasConnected &&
        user.email?.trim().toLowerCase() === ADMIN_EMAIL
      ) {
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
              body: `${currentUser.name || "A user"} disconnected from you. 🏝️🧠`,
              url: `/users/${currentUser.id}`,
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
            "Unable to send disconnection push notification:",
            error
          );
        }
      }
      // PUSH NOTIFICATION PART END
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: currentUser.id,
      },
      data: {
        followingIds: updatedFollowingIds,
      },
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}

/*import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST" && req.method !== "DELETE") {
    return res.status(405).end();
  }

  try {
    const { userId } = req.body;

    const { currentUser } = await serverAuth(req, res);

    if (!userId || typeof userId !== "string") {
      throw new Error("Invalid ID");
    }

    if (userId === currentUser.id) {
      throw new Error("You cannot connect with yourself");
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    if (!user) {
      throw new Error("Invalid ID");
    }

    let updatedFollowingIds = [...(currentUser.followingIds || [])];

    if (req.method === "POST") {
      if (!updatedFollowingIds.includes(userId)) {
        updatedFollowingIds.push(userId);
      }

      // NOTIFICATION PART START
      try {
        await prisma.notification.create({
          data: {
            body: `${currentUser.name} connected with you!`,
            userId,
          },
        });

        await prisma.user.update({
          where: {
            id: userId,
          },
          data: {
            hasNotification: true,
          },
        });
      } catch (error) {
        console.log(error);
      }
      // NOTIFICATION PART END
    }

    if (req.method === "DELETE") {
      updatedFollowingIds = updatedFollowingIds.filter(
        (followingId) => followingId !== userId
      );
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: currentUser.id,
      },
      data: {
        followingIds: updatedFollowingIds,
      },
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/

/*import { NextApiRequest, NextApiResponse } from "next";

import prisma from '@/libs/prismadb';
import serverAuth from "@/libs/serverAuth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).end();
  }

  try {
    const { userId } = req.body;

    const { currentUser } = await serverAuth(req, res);

    if (!userId || typeof userId !== 'string') {
      throw new Error('Invalid ID');
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (!user) {
      throw new Error('Invalid ID');
    }

    let updatedFollowingIds = [...(user.followingIds || [])];

    if (req.method === 'POST') {
      updatedFollowingIds.push(userId);

      // NOTIFICATION PART START
      try {
        await prisma.notification.create({
          data: {
            body: `${currentUser.name} connected with you!`,
            userId,
          },
        });

        await prisma.user.update({
          where: {
            id: userId,
          },
          data: {
            hasNotification: true,
          }
        });
      } catch (error) {
        console.log(error);
      }
      // NOTIFICATION PART END
      
    }

    if (req.method === 'DELETE') {
      updatedFollowingIds = updatedFollowingIds.filter(
        (followingId) => followingId !== userId
      );
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: currentUser.id
      },
      data: {
        followingIds: updatedFollowingIds
      }
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/

/*import { NextApiRequest, NextApiResponse } from "next";

import prisma from '@/libs/prismadb';
import serverAuth from "@/libs/serverAuth";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    return res.status(405).end();
  }

  try {
    const { userId } = req.body;

    const { currentUser } = await serverAuth(req, res);

    if (!userId || typeof userId !== 'string') {
      throw new Error('Invalid ID');
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (!user) {
      throw new Error('Invalid ID');
    }

    let updatedFollowingIds = [...(user.followingIds || [])];

    if (req.method === 'POST') {
      updatedFollowingIds.push(userId);

      // NOTIFICATION PART START
      try {
        await prisma.notification.create({
          data: {
            body: 'An island connected with you!',
            userId,
          },
        });

        await prisma.user.update({
          where: {
            id: userId,
          },
          data: {
            hasNotification: true,
          }
        });
      } catch (error) {
        console.log(error);
      }
      // NOTIFICATION PART END
      
    }

    if (req.method === 'DELETE') {
      updatedFollowingIds = updatedFollowingIds.filter((followingId) => followingId !== userId);
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: currentUser.id
      },
      data: {
        followingIds: updatedFollowingIds
      }
    });

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/