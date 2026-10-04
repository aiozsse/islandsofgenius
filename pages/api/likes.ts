import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    await serverAuth(req, res);

    const { postId, commentId } = req.query;

    if (postId && typeof postId !== "string") {
      return res.status(400).json({
        error: "Invalid post ID",
      });
    }

    if (commentId && typeof commentId !== "string") {
      return res.status(400).json({
        error: "Invalid comment ID",
      });
    }

    if (!postId && !commentId) {
      return res.status(400).json({
        error: "Post ID or comment ID is required",
      });
    }

    if (postId) {
      const post = await prisma.post.findUnique({
        where: {
          id: postId,
        },
        select: {
          likedIds: true,
        },
      });

      if (!post) {
        return res.status(404).json({
          error: "Post not found",
        });
      }

      const users = await Promise.all(
        post.likedIds.map((id) =>
          prisma.user.findUnique({
            where: {
              id,
            },
            select: {
              id: true,
              name: true,
              username: true,
              image: true,
              profileImage: true,
            },
          })
        )
      );

      return res.status(200).json({
        users: users.filter(
          (user): user is NonNullable<typeof user> => Boolean(user)
        ),
      });
    }

    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId as string,
      },
      select: {
        likedIds: true,
      },
    });

    if (!comment) {
      return res.status(404).json({
        error: "Comment not found",
      });
    }

    const users = await Promise.all(
      comment.likedIds.map((id) =>
        prisma.user.findUnique({
          where: {
            id,
          },
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            profileImage: true,
          },
        })
      )
    );

    return res.status(200).json({
      users: users.filter(
        (user): user is NonNullable<typeof user> => Boolean(user)
      ),
    });
  } catch (error) {
    console.log(error);

    return res.status(401).end();
  }
}

/*import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";
import serverAuth from "@/libs/serverAuth";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "GET") {
    return res.status(405).end();
  }

  try {
    await serverAuth(req, res);

    const { postId, commentId } = req.query;

    if (
      postId &&
      typeof postId !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid post ID",
      });
    }

    if (
      commentId &&
      typeof commentId !== "string"
    ) {
      return res.status(400).json({
        error: "Invalid comment ID",
      });
    }

    if (!postId && !commentId) {
      return res.status(400).json({
        error: "Post ID or comment ID is required",
      });
    }

    if (postId) {
      const post = await prisma.post.findUnique({
        where: {
          id: postId,
        },
        select: {
          likedIds: true,
        },
      });

      if (!post) {
        return res.status(404).json({
          error: "Post not found",
        });
      }

      const users = await prisma.user.findMany({
        where: {
          id: {
            in: post.likedIds,
          },
        },
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          profileImage: true,
        },
      });

      const orderedUsers = post.likedIds
        .map((id) =>
          users.find((user) => user.id === id)
        )
        .filter(
          (
            user
          ): user is (typeof users)[number] =>
            Boolean(user)
        );

      return res.status(200).json({
        users: orderedUsers,
      });
    }

    const comment = await prisma.comment.findUnique({
      where: {
        id: commentId as string,
      },
      select: {
        likedIds: true,
      },
    });

    if (!comment) {
      return res.status(404).json({
        error: "Comment not found",
      });
    }

    const users = await prisma.user.findMany({
      where: {
        id: {
          in: comment.likedIds,
        },
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        profileImage: true,
      },
    });

    const orderedUsers = comment.likedIds
      .map((id) =>
        users.find((user) => user.id === id)
      )
      .filter(
        (
          user
        ): user is (typeof users)[number] =>
          Boolean(user)
      );

    return res.status(200).json({
      users: orderedUsers,
    });
  } catch (error) {
    console.log(error);

    return res.status(401).end();
  }
}*/