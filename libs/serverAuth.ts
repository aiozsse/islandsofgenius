import { NextApiRequest, NextApiResponse } from 'next';

import prisma from '@/libs/prismadb';

import { authOptions } from '@/pages/api/auth/[...nextauth]';

import { getServerSession } from 'next-auth';

const serverAuth = async (
  req: NextApiRequest,
  res: NextApiResponse
) => {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.email) {
    throw new Error('Not signed in');
  }

  const currentUser = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    }
  });

  if (!currentUser) {
    throw new Error('Not signed in');
  }

  return { currentUser };
};

export default serverAuth;

/*import { NextApiRequest, NextApiResponse } from 'next';

import prisma from '@/libs/prismadb';

import { authOptions } from '@/pages/api/auth/[...nextauth]';

import { getServerSession } from 'next-auth';

const serverAuth = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);

  console.log('SERVER AUTH SESSION:', session);

  if (!session?.user?.email) {
    console.error('SERVER AUTH: No session email');
    throw new Error('Not signed in');
  }

  console.log('SERVER AUTH EMAIL:', session.user.email);

  const currentUser = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    }
  });

  console.log('SERVER AUTH DATABASE USER:', currentUser);

  if (!currentUser) {
    console.error(
      'SERVER AUTH: Session exists, but no matching database user was found'
    );

    throw new Error('Not signed in');
  }

  return { currentUser };
};

export default serverAuth;*/

/*import { NextApiRequest, NextApiResponse } from 'next';

import prisma from '@/libs/prismadb';
import { authOptions } from '@/pages/api/auth/[...nextauth]';
import { getServerSession } from 'next-auth';

const serverAuth = async (req: NextApiRequest, res: NextApiResponse) => {
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.email) {
    throw new Error('Not signed in');
  } 

  const currentUser = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    }
  });

  if (!currentUser) {
    throw new Error('Not signed in');
  }

  return { currentUser };
};

export default serverAuth;*/