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

    const { q } = req.query;

    if (!q || typeof q !== "string") {
      return res.status(200).json({
        users: [],
        posts: [],
        comments: [],
        replies: [],
      });
    }

    const query = q.trim();

    if (!query) {
      return res.status(200).json({
        users: [],
        posts: [],
        comments: [],
        replies: [],
      });
    }

    const users = await prisma.user.findMany({
      where: {
        OR: [
          {
            name: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            username: {
              contains: query,
              mode: "insensitive",
            },
          },
        ],
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        profileImage: true,
      },
      take: 20,
    });

    const posts = await prisma.post.findMany({
      where: {
        body: {
          contains: query,
          mode: "insensitive",
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            profileImage: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    const comments = await prisma.comment.findMany({
      where: {
        parentId: null,
        body: {
          contains: query,
          mode: "insensitive",
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            profileImage: true,
          },
        },
        post: {
          select: {
            id: true,
            body: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    const replies = await prisma.comment.findMany({
      where: {
        parentId: {
          not: null,
        },
        body: {
          contains: query,
          mode: "insensitive",
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
            profileImage: true,
          },
        },
        post: {
          select: {
            id: true,
            body: true,
          },
        },
        parent: {
          select: {
            id: true,
            body: true,
            user: {
              select: {
                id: true,
                name: true,
                username: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    return res.status(200).json({
      users,
      posts,
      comments,
      replies,
    });
  } catch (error) {
    console.log(error);

    return res.status(401).end();
  }
}