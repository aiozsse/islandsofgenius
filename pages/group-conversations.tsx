import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { toast } from "react-hot-toast";

import useCurrentUser from "@/hooks/useCurrentUser";

interface User {
  id: string;
  name: string | null;
  username: string | null;
  image: string | null;
  profileImage: string | null;
}

const GroupConversations = () => {
  const router = useRouter();
  const { data: currentUser, isLoading: isUserLoading } = useCurrentUser();

  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  const isAdmin =
    currentUser?.email?.trim().toLowerCase() ===
    "dominiquecastaneda@yahoo.com";

  const loadUsers = useCallback(async () => {
    try {
      setIsLoadingUsers(true);

      const response = await axios.get<User[]>(
        "/api/group-conversations/users"
      );

      setUsers(response.data);
    } catch (error) {
      console.log(error);
      toast.error("Unable to load users.");
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (!isUserLoading && currentUser && isAdmin) {
      loadUsers();
    }
  }, [currentUser, isUserLoading, isAdmin, loadUsers]);

  const toggleUser = (userId: string) => {
    setSelectedUserIds((currentIds) => {
      if (currentIds.includes(userId)) {
        return currentIds.filter((id) => id !== userId);
      }

      return [...currentIds, userId];
    });
  };

  const createGroupConversation = async () => {
    const trimmedName = groupName.trim();

    if (!trimmedName) {
      toast.error("Please enter a group chat name.");
      return;
    }

    if (selectedUserIds.length === 0) {
      toast.error("Please select at least one user.");
      return;
    }

    try {
      setIsCreating(true);

      const response = await axios.post(
        "/api/group-conversations",
        {
          name: trimmedName,
          participantIds: selectedUserIds,
        }
      );

      toast.success("Group chat created.");

      setGroupName("");
      setSelectedUserIds([]);

      if (response.data?.id) {
        await router.push(
          `/group-conversations/${response.data.id}`
        );
      }
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to create group chat.";

      toast.error(message);
    } finally {
      setIsCreating(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-black">Loading...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-black">
          Please sign in to access this page.
        </p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-black">
          You do not have permission to access this page.
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-black text-2xl font-semibold text-center">
          Create Group Chat
        </h1>

        <div className="mt-6">
          <label
            htmlFor="groupName"
            className="block text-black text-sm mb-2"
          >
            Group Chat Name
          </label>

          <input
            id="groupName"
            type="text"
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            placeholder="Enter group chat name"
            className="w-full rounded-md border-2 border-black bg-white px-4 py-3 text-black outline-none"
          />
        </div>

        <div className="mt-6">
          <h2 className="text-black text-lg font-semibold mb-3">
            Select Users
          </h2>

          {isLoadingUsers ? (
            <p className="text-black">
              Loading users...
            </p>
          ) : users.length === 0 ? (
            <p className="text-black">
              No users found.
            </p>
          ) : (
            <div className="space-y-2">
              {users
                .filter((user) => user.id !== currentUser.id)
                .map((user) => {
                  const isSelected = selectedUserIds.includes(user.id);

                  return (
                    <label
                      key={user.id}
                      className="flex items-center gap-3 rounded-md border border-neutral-300 bg-white p-3 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleUser(user.id)}
                        className="h-5 w-5"
                      />

                      <div>
                        <p className="text-black">
                          {user.name || user.username || "Unnamed User"}
                        </p>

                        {user.username && (
                          <p className="text-neutral-500 text-sm">
                            @{user.username}
                          </p>
                        )}
                      </div>
                    </label>
                  );
                })}
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={isCreating}
          onClick={createGroupConversation}
          className="mt-6 w-full rounded-full border-2 border-black bg-white px-4 py-3 text-black hover:opacity-80 transition disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isCreating ? "Creating..." : "Create Group Chat"}
        </button>
      </div>
    </div>
  );
};

export default GroupConversations;