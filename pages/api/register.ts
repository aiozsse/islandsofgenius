import bcrypt from "bcrypt";
import { NextApiRequest, NextApiResponse } from "next";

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
    const { email, username, name, password } = req.body;

    if (!email || !username || !name || !password) {
      return res.status(400).json({
        error: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();
    const normalizedName = name.trim().toLowerCase();

    // Users who are not allowed to create an account
    const blockedLastNames = [
      "Scheeland",
    ];

    const blockedFullNames = [
      "Michelle Scheeland",
    ];

    const blockedEmails = [
      "rhinomommy4@gmail.com",
    ];

    // Get the last name from the full name
    const nameParts = normalizedName.split(/\s+/);
    const lastName = nameParts[nameParts.length - 1] || "";

    // Block if the last name OR full name OR email matches
    const isBlocked =
      blockedLastNames.some(
        (blockedLastName) =>
          blockedLastName.toLowerCase() === lastName
      ) ||
      blockedFullNames.some(
        (blockedFullName) =>
          blockedFullName.toLowerCase() === normalizedName
      ) ||
      blockedEmails.some(
        (blockedEmail) =>
          blockedEmail.toLowerCase() === normalizedEmail
      );

    if (isBlocked) {
      return res.status(403).json({
        error: "Unable to create an account.",
      });
    }

    const existingEmail = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (existingEmail) {
      return res.status(409).json({
        error: "An account with this email already exists",
      });
    }

    const existingUsername = await prisma.user.findUnique({
      where: {
        username: normalizedUsername,
      },
    });

    if (existingUsername) {
      return res.status(409).json({
        error: "That username is already taken",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        username: normalizedUsername,
        name: name.trim(),
        hashedPassword,
      },
    });

    // Send a push notification to the administrator
    // without allowing push failures to affect registration.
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
          body: `${user.name || "A new user"} joined Islands of Genius! 🏝️🧠`,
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
        "Unable to send new user push notification:",
        error
      );
    }

    return res.status(200).json({
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      error: "Registration failed",
    });
  }
}

/*import bcrypt from "bcrypt";
import { NextApiRequest, NextApiResponse } from "next";

import prisma from "@/libs/prismadb";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  try {
    const { email, username, name, password } = req.body;

    if (!email || !username || !name || !password) {
      return res.status(400).json({
        error: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();

    const existingEmail = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (existingEmail) {
      return res.status(409).json({
        error: "An account with this email already exists",
      });
    }

    const existingUsername = await prisma.user.findUnique({
      where: {
        username: normalizedUsername,
      },
    });

    if (existingUsername) {
      return res.status(409).json({
        error: "That username is already taken",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        username: normalizedUsername,
        name: name.trim(),
        hashedPassword,
      },
    });

    return res.status(200).json({
      id: user.id,
      email: user.email,
      username: user.username,
      name: user.name,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      error: "Registration failed",
    });
  }
}*/

/*import bcrypt from 'bcrypt';
import { NextApiRequest, NextApiResponse } from "next";

import prisma from '@/libs/prismadb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const { email, username, name, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        email,
        username,
        name,
        hashedPassword,
      }
    });

    return res.status(200).json(user);
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ error: 'Registration failed' });
  }
}*/