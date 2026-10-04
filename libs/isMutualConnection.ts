import prisma from "@/libs/prismadb";

const isMutualConnection = async (
  currentUserId: string,
  otherUserId: string
) => {
  if (!currentUserId || !otherUserId) {
    return false;
  }

  if (currentUserId === otherUserId) {
    return false;
  }

  const users = await prisma.user.findMany({
    where: {
      id: {
        in: [currentUserId, otherUserId],
      },
    },
    select: {
      id: true,
      followingIds: true,
    },
  });

  const currentUser = users.find(
    (user) => user.id === currentUserId
  );

  const otherUser = users.find(
    (user) => user.id === otherUserId
  );

  if (!currentUser || !otherUser) {
    return false;
  }

  const currentUserFollowsOther =
    currentUser.followingIds.includes(otherUserId);

  const otherUserFollowsCurrent =
    otherUser.followingIds.includes(currentUserId);

  return (
    currentUserFollowsOther &&
    otherUserFollowsCurrent
  );
};

export default isMutualConnection;