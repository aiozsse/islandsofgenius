import { NextApiRequest, NextApiResponse } from "next";

import serverAuth from "@/libs/serverAuth";
import prisma from "@/libs/prismadb";
import webPush from "@/libs/webPush";

const ADMIN_EMAIL = "dominiquecastaneda@yahoo.com";

const PINNED_POST_BODY =
  "Did you have the opportunity to connect with Dr. Darold A. Treffert? If so, please share your memories. If not, what do you wish you could have told Dr. Darold A. Treffert? ❤️";

function hasValidQuestionEnding(text: string): boolean {
  const trimmedText = text.trim();

  if (!trimmedText) {
    return false;
  }

  // Remove URLs before checking the ending so question marks inside
  // URL query parameters do not interfere with post validation.
  const textWithoutUrls = trimmedText.replace(
    /https?:\/\/[^\s]+/gi,
    ""
  );

  const ending = textWithoutUrls.trim();

  // The post must end with a question mark, optionally followed
  // by one or more emojis.
  return /\?(?:\s*[\p{Extended_Pictographic}\p{Emoji_Component}\uFE0F\u200D]+\s*)?$/u.test(
    ending
  );
}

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
      const { body, image } = req.body;

      if (typeof body !== "string" || !body.trim()) {
        return res.status(400).json({
          error: "Post text is required",
        });
      }

      if (
        image !== undefined &&
        image !== null &&
        (typeof image !== "string" ||
          !image.startsWith("https://"))
      ) {
        return res.status(400).json({
          error: "Invalid attachment URL",
        });
      }

      const trimmedBody = body.trim();

      if (!hasValidQuestionEnding(trimmedBody)) {
        return res.status(400).json({
          error: "Post must end with a question mark",
        });
      }

      const post = await prisma.post.create({
        data: {
          body: trimmedBody,
          image: image || null,
          userId: currentUser.id,
        },
      });

      // Detect usernames tagged with @username.
      const taggedUsernames: string[] = Array.from(
        new Set(
          (trimmedBody.match(/@[a-zA-Z0-9_]+/g) || []).map(
            (mention: string) => mention.slice(1)
          )
        )
      );

      if (taggedUsernames.length > 0) {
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

        const otherTaggedUsers = taggedUsers.filter(
          (user) => user.id !== currentUser.id
        );

        await Promise.all(
          otherTaggedUsers.map((user) =>
            prisma.notification.create({
              data: {
                body: `${currentUser.name || currentUser.username || "A user"} mentioned you in a post.`,
                userId: user.id,
                senderId: currentUser.id,
                postId: post.id,
              },
            })
          )
        );

        await Promise.all(
          otherTaggedUsers.map((user) =>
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
      }

      // Existing administrator push notification.
      if (currentUser.email !== ADMIN_EMAIL) {
        try {
          const adminUser = await prisma.user.findUnique({
            where: {
              email: ADMIN_EMAIL,
            },
            select: {
              id: true,
            },
          });

          if (adminUser) {
            const subscriptions =
              await prisma.pushSubscription.findMany({
                where: {
                  userId: adminUser.id,
                },
              });

            await Promise.all(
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
                    JSON.stringify({
                      title: "New Post",
                      body: `${currentUser.name || currentUser.username || "A user"} created a new post.`,
                      url: "/",
                    })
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
                  } else {
                    console.log(error);
                  }
                }
              })
            );
          }
        } catch (error) {
          console.log(error);
        }
      }

      return res.status(200).json(post);
    }

    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: true,
        comments: {
          include: {
            user: true,
            replies: {
              include: {
                user: true,
              },
              orderBy: {
                createdAt: "asc",
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    const pinnedPost = posts.find(
      (post) => post.body === PINNED_POST_BODY
    );

    const otherPosts = posts.filter(
      (post) => post.body !== PINNED_POST_BODY
    );

    return res.status(200).json(
      pinnedPost
        ? [pinnedPost, ...otherPosts]
        : otherPosts
    );
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}

/*import { NextApiRequest, NextApiResponse } from "next";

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
      const { body, image } = req.body;

      if (typeof body !== "string" || !body.trim()) {
        return res.status(400).json({
          error: "Post text is required",
        });
      }

      if (
        image !== undefined &&
        (typeof image !== "string" ||
          !image.startsWith("https://"))
      ) {
        return res.status(400).json({
          error: "Invalid attachment URL",
        });
      }

      const trimmedBody = body.trim();
      const questionMarkIndex = trimmedBody.lastIndexOf("?");

      if (questionMarkIndex === -1) {
        return res.status(400).json({
          error: "Post must end with a question mark",
        });
      }

      const textAfterQuestionMark = trimmedBody
        .slice(questionMarkIndex + 1)
        .trim();

      const isOnlyEmojiAfterQuestionMark =
        textAfterQuestionMark.length === 0 ||
        Array.from(textAfterQuestionMark).every((character) => {
          const codePoint = character.codePointAt(0);

          if (codePoint === undefined) {
            return false;
          }

          return (
            (codePoint >= 0x1f000 && codePoint <= 0x1faff) ||
            (codePoint >= 0x2600 && codePoint <= 0x27bf) ||
            (codePoint >= 0x2300 && codePoint <= 0x23ff) ||
            (codePoint >= 0x2b00 && codePoint <= 0x2bff) ||
            (codePoint >= 0xfe00 && codePoint <= 0xfe0f) ||
            (codePoint >= 0x1f1e6 && codePoint <= 0x1f1ff) ||
            codePoint === 0x200d ||
            codePoint === 0x20e3
          );
        });

      if (!isOnlyEmojiAfterQuestionMark) {
        return res.status(400).json({
          error: "Post must end with a question mark",
        });
      }

      const post = await prisma.post.create({
        data: {
          body: trimmedBody,
          image: image || null,
          userId: currentUser.id,
        },
      });

      // Detect usernames tagged with @username
      const taggedUsernames: string[] = Array.from(
        new Set(
          (trimmedBody.match(/@[a-zA-Z0-9_]+/g) || []).map(
            (mention: string) => mention.slice(1)
          )
        )
      );

      if (taggedUsernames.length > 0) {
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

        const otherTaggedUsers = taggedUsers.filter(
          (user) => user.id !== currentUser.id
        );

        await Promise.all(
          otherTaggedUsers.map((user) =>
            prisma.notification.create({
              data: {
                body: `${currentUser.name || currentUser.username || "A user"} mentioned you in a post.`,
                userId: user.id,
                senderId: currentUser.id,
                postId: post.id,
              },
            })
          )
        );

        await Promise.all(
          otherTaggedUsers.map((user) =>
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
      }

      // Existing administrator push notification
      if (currentUser.email !== ADMIN_EMAIL) {
        try {
          const adminUser = await prisma.user.findUnique({
            where: {
              email: ADMIN_EMAIL,
            },
            select: {
              id: true,
            },
          });

          if (adminUser) {
            const subscriptions =
              await prisma.pushSubscription.findMany({
                where: {
                  userId: adminUser.id,
                },
              });

            await Promise.all(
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
                    JSON.stringify({
                      title: "New Post",
                      body: `${currentUser.name || currentUser.username || "A user"} created a new post.`,
                      url: "/",
                    })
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
                  } else {
                    console.log(error);
                  }
                }
              })
            );
          }
        } catch (error) {
          console.log(error);
        }
      }

      return res.status(200).json(post);
    }

    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: true,
        comments: {
          include: {
            user: true,
            replies: {
              include: {
                user: true,
              },
              orderBy: {
                createdAt: "asc",
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    const pinnedPost = posts.find(
      (post) => post.body === PINNED_POST_BODY
    );

    const otherPosts = posts.filter(
      (post) => post.body !== PINNED_POST_BODY
    );

    return res.status(200).json(
      pinnedPost
        ? [pinnedPost, ...otherPosts]
        : otherPosts
    );
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/

/*import { NextApiRequest, NextApiResponse } from "next";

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

      // Detect usernames tagged with @username
      const taggedUsernames: string[] = Array.from(
        new Set(
          (body.match(/@[a-zA-Z0-9_]+/g) || []).map(
            (mention: string) => mention.slice(1)
          )
        )
      );

      if (taggedUsernames.length > 0) {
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
                  body: `${currentUser.name || currentUser.username || "A user"} mentioned you in a post.`,
                  userId: user.id,
                  senderId: currentUser.id,
                  postId: post.id,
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
      }

      // Existing admin push notification
      if (currentUser.email !== ADMIN_EMAIL) {
        try {
          const adminUser = await prisma.user.findUnique({
            where: {
              email: ADMIN_EMAIL,
            },
            select: {
              id: true,
            },
          });

          if (adminUser) {
            const subscriptions =
              await prisma.pushSubscription.findMany({
                where: {
                  userId: adminUser.id,
                },
              });

            await Promise.all(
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
                    JSON.stringify({
                      title: "New Post",
                      body: `${currentUser.name || currentUser.username || "A user"} created a new post.`,
                      url: "/",
                    })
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
                  } else {
                    console.log(error);
                  }
                }
              })
            );
          }
        } catch (error) {
          console.log(error);
        }
      }

      return res.status(200).json(post);
    }

    const posts = await prisma.post.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        user: true,
        comments: {
          include: {
            user: true,
            replies: {
              include: {
                user: true,
              },
              orderBy: {
                createdAt: "asc",
              },
            },
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
    });

    const pinnedPost = posts.find(
      (post) => post.body === PINNED_POST_BODY
    );

    const otherPosts = posts.filter(
      (post) => post.body !== PINNED_POST_BODY
    );

    if (!currentUser) {
      return res.status(200).json(
        pinnedPost
          ? [pinnedPost, ...otherPosts]
          : otherPosts
      );
    }

    return res.status(200).json(
      pinnedPost
        ? [pinnedPost, ...otherPosts]
        : otherPosts
    );
  } catch (error) {
    console.log(error);
    return res.status(400).end();
  }
}*/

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