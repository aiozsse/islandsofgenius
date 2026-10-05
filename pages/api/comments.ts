import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "@/libs/serverAuth";
import prisma from "@/libs/prismadb";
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

    const { body, parentId } = req.body;
    const { postId } = req.query;

    if (!postId || typeof postId !== "string") {
      throw new Error("Invalid ID");
    }

    if (!body || typeof body !== "string" || !body.trim()) {
      throw new Error("Invalid comment");
    }

    let validParentId: string | null = null;

    if (
      parentId !== undefined &&
      parentId !== null &&
      parentId !== ""
    ) {
      if (typeof parentId !== "string") {
        throw new Error("Invalid parent ID");
      }

      const parentComment = await prisma.comment.findUnique({
        where: {
          id: parentId,
        },
      });

      if (!parentComment) {
        throw new Error("Parent comment not found");
      }

      if (parentComment.postId !== postId) {
        throw new Error("Invalid parent comment");
      }

      validParentId = parentId;
    }

    const comment = await prisma.comment.create({
      data: {
        body: body.trim(),
        userId: currentUser.id,
        postId,
        likedIds: [],
        parentId: validParentId,
      },
      include: {
        user: true,
      },
    });

    try {
      if (validParentId) {
        const parentComment = await prisma.comment.findUnique({
          where: {
            id: validParentId,
          },
        });

        if (
          parentComment?.userId &&
          parentComment.userId !== currentUser.id
        ) {
          await prisma.notification.create({
            data: {
              body: `${currentUser.name} replied to your comment!`,
              userId: parentComment.userId,
              senderId: currentUser.id,
              postId,
              commentId: validParentId,
            },
          });

          await prisma.user.update({
            where: {
              id: parentComment.userId,
            },
            data: {
              hasNotification: true,
            },
          });
        }
      } else {
        const post = await prisma.post.findUnique({
          where: {
            id: postId,
          },
        });

        if (
          post?.userId &&
          post.userId !== currentUser.id
        ) {
          await prisma.notification.create({
            data: {
              body: `${currentUser.name} commented on your post!`,
              userId: post.userId,
              senderId: currentUser.id,
              postId,
              commentId: comment.id,
            },
          });

          await prisma.user.update({
            where: {
              id: post.userId,
            },
            data: {
              hasNotification: true,
            },
          });
        }
      }
    } catch (error) {
      console.log(error);
    }

    // Detect usernames tagged with @username
    const taggedUsernames: string[] = Array.from(
      new Set(
        (body.match(/@[a-zA-Z0-9_]+/g) || []).map(
          (mention: string) => mention.slice(1)
        )
      )
    );

    if (taggedUsernames.length > 0) {
      try {
        const taggedUsers = await prisma.user.findMany({
          where: {
            username: {
              in: taggedUsernames,
            },
          },
          select: {
            id: true,
            username: true,
          },
        });

        await Promise.all(
          taggedUsers
            .filter((user) => user.id !== currentUser.id)
            .map((user) =>
              prisma.notification.create({
                data: {
                  body: `${currentUser.name || currentUser.username || "A user"} mentioned you in a ${validParentId ? "reply" : "comment"}.`,
                  userId: user.id,
                  senderId: currentUser.id,
                  postId,
                  commentId: comment.id,
                },
              })
            )
        );

        await Promise.all(
          taggedUsers
            .filter((user) => user.id !== currentUser.id)
            .map((user) =>
              prisma.user.update({
                where: {
                  id: user.id,
                },
                data: {
                  hasNotification: true,
                },
              })
            )
        );
      } catch (error) {
        console.log(error);
      }
    }

    // Send a push notification to the administrator
    // for every new comment or reply.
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
        const isReply = Boolean(validParentId);

        const payload = JSON.stringify({
          title: "Islands of Genius",
          body: isReply
            ? `${currentUser.name || "A user"} replied to a comment. 🏝️🧠`
            : `${currentUser.name || "A user"} commented on a post. 🏝️🧠`,
          url: `/posts/${postId}`,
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
        "Unable to send comment push notification:",
        error
      );
    }

    return res.status(200).json(comment);
  } catch (error) {
    console.log(error);

    return res.status(400).end();
  }
}

/*import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "@/libs/serverAuth";
import prisma from "@/libs/prismadb";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    const { body, parentId } = req.body;
    const { postId } = req.query;

    if (!postId || typeof postId !== "string") {
      throw new Error("Invalid ID");
    }

    if (!body || typeof body !== "string" || !body.trim()) {
      throw new Error("Invalid comment");
    }

    let validParentId: string | null = null;

    if (parentId !== undefined && parentId !== null && parentId !== "") {
      if (typeof parentId !== "string") {
        throw new Error("Invalid parent ID");
      }

      const parentComment = await prisma.comment.findUnique({
        where: {
          id: parentId,
        },
      });

      if (!parentComment) {
        throw new Error("Parent comment not found");
      }

      if (parentComment.postId !== postId) {
        throw new Error("Invalid parent comment");
      }

      validParentId = parentId;
    }

    const comment = await prisma.comment.create({
      data: {
        body: body.trim(),
        userId: currentUser.id,
        postId,
        likedIds: [],
        parentId: validParentId,
      },
      include: {
        user: true,
      },
    });

    try {
      if (validParentId) {
        const parentComment = await prisma.comment.findUnique({
          where: {
            id: validParentId,
          },
        });

        if (parentComment?.userId && parentComment.userId !== currentUser.id) {
          await prisma.notification.create({
            data: {
              body: `${currentUser.name} replied to your comment!`,
              userId: parentComment.userId,
            },
          });

          await prisma.user.update({
            where: {
              id: parentComment.userId,
            },
            data: {
              hasNotification: true,
            },
          });
        }
      } else {
        const post = await prisma.post.findUnique({
          where: {
            id: postId,
          },
        });

        if (post?.userId && post.userId !== currentUser.id) {
          await prisma.notification.create({
            data: {
              body: `${currentUser.name} commented on your post!`,
              userId: post.userId,
            },
          });

          await prisma.user.update({
            where: {
              id: post.userId,
            },
            data: {
              hasNotification: true,
            },
          });
        }
      }
    } catch (error) {
      console.log(error);
    }

    return res.status(200).json(comment);
  } catch (error) {
    console.log(error);

    return res.status(400).end();
  }
}*/

/*import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "@/libs/serverAuth";
import prisma from "@/libs/prismadb";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);
    const { body } = req.body;
    const { postId } = req.query;

    if (!postId || typeof postId !== 'string') {
      throw new Error('Invalid ID');
    }

    const comment = await prisma.comment.create({
      data: {
        body,
        userId: currentUser.id,
        postId
      }
    });

    // NOTIFICATION PART START
    try {
      const post = await prisma.post.findUnique({
        where: {
          id: postId,
        }
      });

      if (post?.userId) {
        await prisma.notification.create({
          data: {
            body: `${currentUser.name} connected with your connection!`,
            userId: post.userId
          }
        });

        await prisma.user.update({
          where: {
            id: post.userId
          },
          data: {
            hasNotification: true
          }
        });
      }
    }
    catch (error) {
      console.log(error);
    }
    // NOTIFICATION PART END

    return res.status(200).json(comment);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/

/*import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "@/libs/serverAuth";
import prisma from "@/libs/prismadb";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);
    const { body } = req.body;
    const { postId } = req.query;

    if (!postId || typeof postId !== 'string') {
      throw new Error('Invalid ID');
    }

    const comment = await prisma.comment.create({
      data: {
        body,
        userId: currentUser.id,
        postId
      }
    });

    // NOTIFICATION PART START
    try {
      const post = await prisma.post.findUnique({
        where: {
          id: postId,
        }
      });

      if (post?.userId) {
        await prisma.notification.create({
          data: {
            body: 'An island connected with your connection!',
            userId: post.userId
          }
        });

        await prisma.user.update({
          where: {
            id: post.userId
          },
          data: {
            hasNotification: true
          }
        });
      }
    }
    catch (error) {
      console.log(error);
    }
    // NOTIFICATION PART END

    return res.status(200).json(comment);
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/