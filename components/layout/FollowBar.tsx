import useUsers from '@/hooks/useUsers';
import useCurrentUser from '@/hooks/useCurrentUser';

import Avatar from '../Avatar';

const FollowBar = () => {
  const { data: users = [] } = useUsers();
  const { data: currentUser } = useCurrentUser();

  const dominique = users.find(
    (user: Record<string, any>) =>
      user.username?.toLowerCase() === 'dominiquecastaneda'
  );

  const isDominique =
    currentUser?.username?.toLowerCase() === 'dominiquecastaneda';

  const isConnectedToDominique =
    !isDominique &&
    dominique &&
    currentUser?.followingIds?.includes(dominique.id);

  // Remove the current user and anyone they are already connected with.
  const unconnectedUsers = users.filter(
    (user: Record<string, any>) => {
      // Never show the currently logged-in user's own profile.
      if (user.id === currentUser?.id) {
        return false;
      }

      // Don't show users the current user is already connected with.
      if (currentUser?.followingIds?.includes(user.id)) {
        return false;
      }

      return true;
    }
  );

  // If Dominique is not connected yet, put her first.
  // Then add the remaining unconnected users.
  const orderedUsers =
    dominique &&
    !isDominique &&
    !isConnectedToDominique
      ? [
          dominique,
          ...unconnectedUsers.filter(
            (user: Record<string, any>) => user.id !== dominique.id
          ),
        ]
      : unconnectedUsers;

  // Show a maximum of 10 profiles.
  const displayedUsers = orderedUsers.slice(0, 8);

  // If there is nobody left to connect with, show nothing.
  if (displayedUsers.length === 0) {
    return null;
  }

  return (
    <>
      {/* Mobile */}
      <div className="flex lg:hidden flex-col items-center py-4 gap-4">
        {displayedUsers.map((user: Record<string, any>) => (
          <div key={user.id}>
            <Avatar userId={user.id} />
          </div>
        ))}
      </div>

      {/* Desktop */}
      <div className="hidden lg:block px-6 py-4">
        <div className="bg-white rounded-xl p-4 border border-black">
          <h2 className="text-black text-xl">
            Connect to Others <span className="whitespace-nowrap">🏝️🧠</span>
          </h2>

          <div className="flex flex-col gap-6 mt-4">
            {displayedUsers.map((user: Record<string, any>) => (
              <div key={user.id} className="flex flex-row gap-4">
                <div className="shrink-0">
                  <Avatar userId={user.id} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-black text-sm">
                    {user.name}
                  </p>

                  <p className="text-black text-sm break-words">
                    @{user.username}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default FollowBar;

/*import useUsers from '@/hooks/useUsers';

import Avatar from '../Avatar';

const FollowBar = () => {
  const { data: users = [] } = useUsers();

  if (users.length === 0) {
    return null;
  }

  return (
    <div className="px-6 py-4 hidden lg:block">
      <div className="bg-white rounded-xl p-4 border border-black">
        <h2 className="text-black text-xl">Connect to Others 🏝️🧠</h2>
        <div className="flex flex-col gap-6 mt-4">
          {users.map((user: Record<string, any>) => (
            <div key={user.id} className="flex flex-row gap-4">
              <Avatar userId={user.id} />
              <div className="flex flex-col">
                <p className="text-black text-sm">{user.name}</p>
                <p className="text-black text-sm">@{user.username}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FollowBar;*/