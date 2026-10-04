import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "@/libs/serverAuth";
import prisma from "@/libs/prismadb";
import webPush from "@/libs/webPush";

const ADMIN_EMAIL = "dominiquecastaneda@yahoo.com";

const PINNED_POST_BODY =
  "Did you have the opportunity to connect with Dr. Darold A. Treffert? If so, please share your memories. If not, what do you wish you could have told Dr. Darold A. Treffert? ❤️";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (req.method === "POST") {
      const { body } = req.body;

      const post = await prisma.post.create({
        data: {
          body,
          userId: currentUser.id,
        },
      });

      // Send a push notification to the administrator
      // without allowing push failures to affect posting.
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
            body: `${currentUser.name || "A user"} created a new post. 🏝️🧠`,
            url: "/",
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
          "Unable to send new post push notification:",
          error
        );
      }

      return res.status(200).json(post);
    }

    if (req.method === "GET") {
      const { userId } = req.query;

      const posts = await prisma.post.findMany({
        where:
          userId && typeof userId === "string"
            ? {
                userId,
              }
            : undefined,
        include: {
          user: true,
          comments: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      });

      // Keep the Dr. Treffert post permanently at the top
      // of the main feed.
      if (!userId || typeof userId !== "string") {
        const pinnedPostIndex = posts.findIndex(
          (post) =>
            post.body.trim() === PINNED_POST_BODY.trim()
        );

        if (pinnedPostIndex !== -1) {
          const [pinnedPost] = posts.splice(
            pinnedPostIndex,
            1
          );

          posts.unshift(pinnedPost);
        }
      }

      return res.status(200).json(posts);
    }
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
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    const { currentUser } = await serverAuth(req, res);

    if (req.method === "POST") {
      const { body } = req.body;

      const post = await prisma.post.create({
        data: {
          body,
          userId: currentUser.id,
        },
      });

      return res.status(200).json(post);
    }

    if (req.method === "GET") {
      const { userId } = req.query;

      let posts;

      if (userId && typeof userId === "string") {
        posts = await prisma.post.findMany({
          where: {
            userId,
          },
          include: {
            user: true,
            comments: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        });
      } else {
        posts = await prisma.post.findMany({
          include: {
            user: true,
            comments: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        });
      }

      return res.status(200).json(posts);
    }
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/

/*import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "@/libs/serverAuth";
import prisma from "@/libs/prismadb";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST' && req.method !== 'GET') {
    return res.status(405).end();
  }

  try {
    
    if (req.method === 'POST') {
      const { currentUser } = await serverAuth(req, res);
      const { body } = req.body;

      const post = await prisma.post.create({
        data: {
          body,
          userId: currentUser.id
        }
      });

      return res.status(200).json(post);
    }

    if (req.method === 'GET') {
      const { userId } = req.query;

      console.log({ userId })

      let posts;

      if (userId && typeof userId === 'string') {
        posts = await prisma.post.findMany({
          where: {
            userId
          },
          include: {
            user: true,
            comments: true
          },
          orderBy: {
            createdAt: 'desc'
          },
        });
      } else {
        posts = await prisma.post.findMany({
          include: {
            user: true,
            comments: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        });
      }

      return res.status(200).json(posts);
    }
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/