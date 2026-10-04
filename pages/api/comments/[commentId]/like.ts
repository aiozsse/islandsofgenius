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
    const { currentUser } = await serverAuth(req, res);

    const { commentId } = req.query;

    if (!commentId || typeof commentId !== "string") {
      throw new Error("Invalid ID");
    }

    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId,
      },
    });

    if (!comment) {
      return res.status(404).json({
        error: "Comment not found",
      });
    }

    let likedIds = [...(comment.likedIds || [])];

    if (req.method === "POST") {
      if (!likedIds.includes(currentUser.id)) {
        likedIds.push(currentUser.id);

        // NOTIFICATION PART START
        try {
          if (comment.userId !== currentUser.id) {
            await prisma.notification.create({
              data: {
                body: `${currentUser.name} loved your comment!`,
                userId: comment.userId,
                senderId: currentUser.id,
                postId: comment.postId,
                commentId: comment.id,
              },
            });

            await prisma.user.update({
              where: {
                id: comment.userId,
              },
              data: {
                hasNotification: true,
              },
            });
          }
        } catch (error) {
          console.log(error);
        }
        // NOTIFICATION PART END

        // PUSH NOTIFICATION PART START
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
              body: `${currentUser.name || "A user"} loved a comment. 🏝️🧠`,
              url: `/posts/${comment.postId}`,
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
            "Unable to send comment like push notification:",
            error
          );
        }
        // PUSH NOTIFICATION PART END
      }
    }

    if (req.method === "DELETE") {
      likedIds = likedIds.filter(
        (userId) => userId !== currentUser.id
      );
    }

    const updatedComment = await prisma.comment.update({
      where: {
        id: commentId,
      },
      data: {
        likedIds,
      },
    });

    return res.status(200).json(updatedComment);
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
    const { currentUser } = await serverAuth(req, res);

    const { commentId } = req.query;

    if (!commentId || typeof commentId !== "string") {
      throw new Error("Invalid ID");
    }

    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId,
      },
    });

    if (!comment) {
      return res.status(404).json({
        error: "Comment not found",
      });
    }

    let likedIds = [...(comment.likedIds || [])];

    if (req.method === "POST") {
      if (!likedIds.includes(currentUser.id)) {
        likedIds.push(currentUser.id);
      }
    }

    if (req.method === "DELETE") {
      likedIds = likedIds.filter(
        (userId) => userId !== currentUser.id
      );
    }

    const updatedComment = await prisma.comment.update({
      where: {
        id: commentId,
      },
      data: {
        likedIds,
      },
    });

    return res.status(200).json(updatedComment);
  } catch (error) {
    console.log(error);

    return res.status(400).end();
  }
}*/