This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

What Is Savant Syndrome?
https://www.tiktok.com/@dr.adhd/video/7504063279271005470?_r=1&_t=ZT-9913SA0NBUL

How Does Savant Syndrome Happen In The Brain?
https://www.tiktok.com/@amazingsavants/video/7519498868862487839?_r=1&_t=ZT-991402UaYnd

Unusual Savant Skills
https://www.tiktok.com/@amazingsavants/video/7525091762931649822?_r=1&_t=ZT-9913HpKqVVG

Calling All Autistic Math Geniuses
https://www.tiktok.com/@dr.adhd/video/7502499213754797343?_r=1&_t=ZT-9913S85zd6M

Archipelago
https://www.tiktok.com/@amazingsavants/video/7517773356024810783?_r=1&_t=ZT-9913tFf70UH

Archipelago
https://www.tiktok.com/@amazingsavants/video/7528144243777457439?_r=1&_t=ZT-9913tZPdVgj

Account Private
https://www.tiktok.com/@treffertstudios/video/7488409354836757791?_r=1&_t=ZT-99141deGFIM

Account Private
https://www.tiktok.com/@treffertstudios/video/7483645501884108063?_r=1&_t=ZT-9914CAgSzlu

/*
SidebarItem.tsx

import React, { useCallback } from 'react';
import { IconType } from "react-icons";
import { useRouter } from 'next/router';

import useLoginModal from '@/hooks/useLoginModal';
import useCurrentUser from '@/hooks/useCurrentUser';
import { BsDot } from 'react-icons/bs';

interface SidebarItemProps {
  label: string;
  icon: IconType;
  href?: string;
  onClick?: () => void;
  auth?: boolean;
  alert?: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  label,
  icon: Icon,
  href,
  auth,
  onClick,
  alert
}) => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { data: currentUser } = useCurrentUser();

  const handleClick = useCallback(() => {
    if (onClick) {
      return onClick();
    }

    if (auth && !currentUser) {
      loginModal.onOpen();
    } else if (href) {
      router.push(href);
    }
  }, [router, href, auth, loginModal, onClick, currentUser]);

  return (
    <div onClick={handleClick} className="flex flex-row items-center">
      
      {/* Mobile */}
      <div className="
        relative
        rounded-full 
        h-14
        w-14
        flex
        items-center
        justify-center 
        p-4
        hover:bg-slate-300 
        hover:bg-opacity-10 
        cursor-pointer 
        lg:hidden
      ">
        <Icon size={28} color="white" />
        {alert ? (
          <BsDot
            className="text-white absolute -top-4 left-0"
            size={70}
          />
        ) : null}
      </div>

      {/* Desktop */}
      <div className="
        relative
        hidden
        lg:grid
        grid-cols-[80px_1fr]
        items-center
        w-full
        p-4
        rounded-full
        hover:bg-slate-300
        hover:bg-opacity-10
        cursor-pointer
      ">
        <div className="flex items-center justify-start">
          <Icon size={24} color="black" />
        </div>

        <p className="text-black text-xl text-left">
          {label}
        </p>

        {alert ? (
          <BsDot
            className="text-sky-500 absolute -top-4 left-0"
            size={70}
          />
        ) : null}
      </div>

    </div>
  );
};

export default SidebarItem;
*/

next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
}

module.exports = nextConfig

schema.prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(auto()) @map("_id") @db.ObjectId
  name            String?
  username        String?   @unique
  bio             String?
  email           String?   @unique
  emailVerified   DateTime?
  image           String?
  coverImage      String?
  profileImage    String?
  hashedPassword  String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  followingIds    String[]  @db.ObjectId
  hasNotification Boolean?

  posts         Post[]
  comments      Comment[]
  notifications Notification[]
}

model Post {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  image     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  comments Comment[]
}

model Comment {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  postId    String   @db.ObjectId

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)
}

model Notification {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  userId    String   @db.ObjectId
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

September 23, 2026
schema.prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(auto()) @map("_id") @db.ObjectId
  name            String?
  username        String?   @unique
  bio             String?
  email           String?   @unique
  emailVerified   DateTime?
  image           String?
  coverImage      String?
  profileImage    String?
  hashedPassword  String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  followingIds    String[]  @db.ObjectId
  hasNotification Boolean?

  posts         Post[]
  comments      Comment[]
  notifications Notification[]
}

model Post {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  image     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  comments Comment[]
}

model Comment {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  postId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  parentId  String?  @db.ObjectId

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  parent  Comment?  @relation("CommentReplies", fields: [parentId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  replies Comment[] @relation("CommentReplies")
}

model Notification {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  userId    String   @db.ObjectId
  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

September 23, 2026 (Updated)
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(auto()) @map("_id") @db.ObjectId
  name            String?
  username        String?   @unique
  bio             String?
  email           String?   @unique
  emailVerified   DateTime?
  image           String?
  coverImage      String?
  profileImage    String?
  hashedPassword  String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  followingIds    String[]  @db.ObjectId
  hasNotification Boolean?

  posts         Post[]
  comments      Comment[]
  notifications Notification[]

  sentMessages Message[]
}

model Post {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  image     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  comments Comment[]
}

model Comment {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  postId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  parentId  String?  @db.ObjectId

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  parent  Comment?  @relation("CommentReplies", fields: [parentId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  replies Comment[] @relation("CommentReplies")
}

model Notification {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  body           String
  userId         String   @db.ObjectId
  conversationId String?  @db.ObjectId
  createdAt      DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Conversation {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  participantIds String[] @db.ObjectId
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  messages Message[]
}

model Message {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  body           String
  createdAt      DateTime @default(now())
  senderId       String   @db.ObjectId
  conversationId String   @db.ObjectId

  sender       User         @relation(fields: [senderId], references: [id], onDelete: Cascade)
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
}

September 24, 2026
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(auto()) @map("_id") @db.ObjectId
  name            String?
  username        String?   @unique
  bio             String?
  email           String?   @unique
  emailVerified   DateTime?
  image           String?
  coverImage      String?
  profileImage    String?
  hashedPassword  String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  followingIds    String[]  @db.ObjectId
  hasNotification Boolean?

  posts         Post[]
  comments      Comment[]
  notifications Notification[]

  sentMessages Message[]
}

model Post {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  image     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  comments Comment[]
}

model Comment {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  postId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  parentId  String?  @db.ObjectId

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  parent  Comment?  @relation("CommentReplies", fields: [parentId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  replies Comment[] @relation("CommentReplies")
}

model Notification {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  body           String
  userId         String   @db.ObjectId
  conversationId String?  @db.ObjectId
  createdAt      DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Conversation {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  participantIds String[] @db.ObjectId
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  messages Message[]
}

model Message {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  body           String
  createdAt      DateTime @default(now())
  senderId       String   @db.ObjectId
  conversationId String   @db.ObjectId

  sender       User         @relation(fields: [senderId], references: [id], onDelete: Cascade)
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
}

September 25, 2026
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(auto()) @map("_id") @db.ObjectId
  name            String?
  username        String?   @unique
  bio             String?
  email           String?   @unique
  emailVerified   DateTime?
  image           String?
  coverImage      String?
  profileImage    String?
  hashedPassword  String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  followingIds    String[]  @db.ObjectId
  hasNotification Boolean?

  posts         Post[]
  comments      Comment[]
  notifications Notification[]

  sentMessages      Message[]
  sentGroupMessages GroupMessage[]
}

model Post {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  image     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  comments Comment[]
}

model Comment {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  postId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  parentId  String?  @db.ObjectId

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  parent  Comment?  @relation("CommentReplies", fields: [parentId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  replies Comment[] @relation("CommentReplies")
}

model Notification {
  id                  String   @id @default(auto()) @map("_id") @db.ObjectId
  body                String
  userId              String   @db.ObjectId
  conversationId      String?  @db.ObjectId
  groupConversationId String?  @db.ObjectId
  createdAt           DateTime @default(now())

  user              User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  groupConversation GroupConversation? @relation(fields: [groupConversationId], references: [id], onDelete: Cascade)
}

model Conversation {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  participantIds String[] @db.ObjectId
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  messages Message[]
}

model Message {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  body           String
  createdAt      DateTime @default(now())
  senderId       String   @db.ObjectId
  conversationId String   @db.ObjectId

  sender       User         @relation(fields: [senderId], references: [id], onDelete: Cascade)
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
}

model GroupConversation {
  id            String   @id @default(auto()) @map("_id") @db.ObjectId
  name          String
  participantIds String[] @db.ObjectId
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  messages      GroupMessage[]
  notifications Notification[]
}

model GroupMessage {
  id                  String   @id @default(auto()) @map("_id") @db.ObjectId
  body                String
  createdAt           DateTime @default(now())
  senderId            String   @db.ObjectId
  groupConversationId String   @db.ObjectId

  sender            User             @relation(fields: [senderId], references: [id], onDelete: Cascade)
  groupConversation GroupConversation @relation(fields: [groupConversationId], references: [id], onDelete: Cascade)
}

October 4, 2026
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(auto()) @map("_id") @db.ObjectId
  name            String?
  username        String?   @unique
  bio             String?
  email           String?   @unique
  emailVerified   DateTime?
  image           String?
  coverImage      String?
  profileImage    String?
  hashedPassword  String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  followingIds    String[]  @db.ObjectId
  hasNotification Boolean?

  posts         Post[]
  comments      Comment[]
  notifications Notification[]

  sentMessages      Message[]
  sentGroupMessages GroupMessage[]
}

model Post {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  image     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  comments Comment[]
}

model Comment {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  postId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  parentId  String?  @db.ObjectId

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  parent  Comment?  @relation("CommentReplies", fields: [parentId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  replies Comment[] @relation("CommentReplies")
}

model Notification {
  id                  String   @id @default(auto()) @map("_id") @db.ObjectId
  body                String
  userId              String   @db.ObjectId
  senderId            String?  @db.ObjectId
  postId              String?  @db.ObjectId
  commentId           String?  @db.ObjectId
  conversationId      String?  @db.ObjectId
  groupConversationId String?  @db.ObjectId
  createdAt           DateTime @default(now())

  user              User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  groupConversation GroupConversation? @relation(fields: [groupConversationId], references: [id], onDelete: Cascade)
}

model Conversation {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  participantIds String[] @db.ObjectId
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  messages Message[]
}

model Message {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  body            String
  createdAt       DateTime @default(now())
  senderId       String   @db.ObjectId
  conversationId String   @db.ObjectId

  sender       User         @relation(fields: [senderId], references: [id], onDelete: Cascade)
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
}

model GroupConversation {
  id            String   @id @default(auto()) @map("_id") @db.ObjectId
  name          String
  participantIds String[] @db.ObjectId
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  messages      GroupMessage[]
  notifications Notification[]
}

model GroupMessage {
  id                  String   @id @default(auto()) @map("_id") @db.ObjectId
  body                String
  createdAt           DateTime @default(now())
  senderId            String   @db.ObjectId
  groupConversationId String   @db.ObjectId

  sender            User             @relation(fields: [senderId], references: [id], onDelete: Cascade)
  groupConversation GroupConversation @relation(fields: [groupConversationId], references: [id], onDelete: Cascade)
}

October 12, 2026
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mongodb"
  url      = env("DATABASE_URL")
}

model User {
  id              String    @id @default(auto()) @map("_id") @db.ObjectId
  name            String?
  username        String?   @unique
  bio             String?
  email           String?   @unique
  emailVerified   DateTime?
  image           String?
  coverImage      String?
  profileImage    String?
  hashedPassword  String?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  followingIds    String[]  @db.ObjectId
  hasNotification Boolean?

  posts         Post[]
  comments      Comment[]
  notifications Notification[]

  sentMessages      Message[]
  sentGroupMessages GroupMessage[]

  pushSubscriptions PushSubscription[]
}

model Post {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  image     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  comments Comment[]
}

model Comment {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  body      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  userId    String   @db.ObjectId
  postId    String   @db.ObjectId
  likedIds  String[] @db.ObjectId
  parentId  String?  @db.ObjectId

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post Post @relation(fields: [postId], references: [id], onDelete: Cascade)

  parent  Comment?  @relation("CommentReplies", fields: [parentId], references: [id], onDelete: NoAction, onUpdate: NoAction)
  replies Comment[] @relation("CommentReplies")
}

model Notification {
  id                  String   @id @default(auto()) @map("_id") @db.ObjectId
  body                String
  userId              String   @db.ObjectId
  senderId            String?  @db.ObjectId
  postId              String?  @db.ObjectId
  commentId           String?  @db.ObjectId
  conversationId      String?  @db.ObjectId
  groupConversationId String?  @db.ObjectId
  createdAt           DateTime @default(now())

  user              User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  groupConversation GroupConversation? @relation(fields: [groupConversationId], references: [id], onDelete: Cascade)
}

model Conversation {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  participantIds String[] @db.ObjectId
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  messages Message[]
}

model Message {
  id             String   @id @default(auto()) @map("_id") @db.ObjectId
  body           String
  createdAt      DateTime @default(now())
  senderId       String   @db.ObjectId
  conversationId String   @db.ObjectId

  sender       User         @relation(fields: [senderId], references: [id], onDelete: Cascade)
  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
}

model GroupConversation {
  id            String   @id @default(auto()) @map("_id") @db.ObjectId
  name          String
  participantIds String[] @db.ObjectId
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  messages      GroupMessage[]
  notifications Notification[]
}

model GroupMessage {
  id                  String   @id @default(auto()) @map("_id") @db.ObjectId
  body                String
  createdAt           DateTime @default(now())
  senderId            String   @db.ObjectId
  groupConversationId String   @db.ObjectId

  sender            User             @relation(fields: [senderId], references: [id], onDelete: Cascade)
  groupConversation GroupConversation @relation(fields: [groupConversationId], references: [id], onDelete: Cascade)
}

model PushSubscription {
  id        String   @id @default(auto()) @map("_id") @db.ObjectId
  endpoint  String   @unique
  p256dh    String
  auth      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  userId String @db.ObjectId
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)
}