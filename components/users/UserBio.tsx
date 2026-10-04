import { useMemo, useState } from "react";
import { BiCalendar } from "react-icons/bi";
import { format } from "date-fns";
import { useRouter } from "next/router";

import useCurrentUser from "@/hooks/useCurrentUser";
import useUser from "@/hooks/useUser";
import useFollow from "@/hooks/useFollow";
import useEditModal from "@/hooks/useEditModal";
import useCanMessage from "@/hooks/useCanMessage";

import Button from "../Button";
import ConnectionsModal from "./ConnectionsModal";

interface UserBioProps {
  userId: string;
}

const UserBio: React.FC<UserBioProps> = ({ userId }) => {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();
  const { data: fetchedUser } = useUser(userId);

  const editModal = useEditModal();

  const { isFollowing, toggleFollow } = useFollow(userId);

  const { canMessage } = useCanMessage(
    currentUser?.id !== userId ? userId : undefined
  );

  const [connectionsModal, setConnectionsModal] = useState<
    "following" | "followers" | null
  >(null);

  const createdAt = useMemo(() => {
    if (!fetchedUser?.createdAt) {
      return null;
    }

    return format(new Date(fetchedUser.createdAt), "MMMM yyyy");
  }, [fetchedUser?.createdAt]);

  const openConversation = async () => {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
        }),
      });

      const responseText = await response.text();

      console.log("Conversation API status:", response.status);
      console.log(
        "Conversation API response:",
        responseText
      );

      if (!response.ok) {
        let errorMessage =
          "Unable to open the conversation.";

        try {
          const data = JSON.parse(responseText);

          if (data?.error) {
            errorMessage = data.error;
          }
        } catch {
          if (responseText) {
            errorMessage = responseText;
          }
        }

        alert(errorMessage);
        return;
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        console.log(
          "Conversation API returned invalid JSON:",
          responseText
        );

        alert(
          "The server returned an invalid response."
        );

        return;
      }

      console.log(
        "Conversation created/found:",
        data
      );

      if (!data?.id) {
        alert(
          "The conversation was created, but no conversation ID was returned."
        );

        return;
      }

      await router.push(`/messages/${data.id}`);
    } catch (error) {
      console.log(
        "Conversation request failed:",
        error
      );

      alert(
        `Unable to open the conversation: ${
          error instanceof Error
            ? error.message
            : "Unknown error"
        }`
      );
    }
  };

  const openGroupChat = () => {
    router.push("/group-conversations");
  };

  const isAdmin =
    currentUser?.email?.trim().toLowerCase() ===
    "dominiquecastaneda@yahoo.com";

  return (
    <>
      <div className="border-b-[1px] border-neutral-800 pb-4">
        <div className="flex justify-end p-2 gap-2">
          {currentUser?.id === userId ? (
            <>
              <Button
                secondary
                label="Edit"
                onClick={editModal.onOpen}
              />

              {isAdmin && (
                <Button
                  secondary
                  label="Group Chat"
                  onClick={openGroupChat}
                />
              )}
            </>
          ) : (
            <>
              <Button
                onClick={toggleFollow}
                label={
                  isFollowing
                    ? "Disconnect"
                    : "Connect"
                }
                secondary={!isFollowing}
                outline={isFollowing}
              />

              {canMessage && (
                <Button
                  secondary
                  label="Message"
                  onClick={openConversation}
                />
              )}
            </>
          )}
        </div>

        <div className="mt-8 px-4">
          <div className="flex flex-col">
            <p className="text-black text-2xl">
              {fetchedUser?.name}
            </p>

            <p className="text-md text-black">
              @{fetchedUser?.username}
            </p>
          </div>

          <div className="flex flex-col mt-4">
            <p className="text-black">
              {fetchedUser?.bio}
            </p>

            <div
              className="
                flex
                flex-row
                items-center
                gap-2
                mt-4
                text-black
              "
            >
              <BiCalendar size={24} />

              <p>
                Connected {createdAt}
              </p>
            </div>
          </div>

          <div className="flex flex-row items-center mt-4 gap-6">
            <button
              type="button"
              onClick={() =>
                setConnectionsModal("following")
              }
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followingCount || 0}
              </p>

              <p className="text-black">
                Connected
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                setConnectionsModal("followers")
              }
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followersCount || 0}
              </p>

              <p className="text-black">
                Connections
              </p>
            </button>
          </div>
        </div>
      </div>

      <ConnectionsModal
        isOpen={connectionsModal !== null}
        onClose={() => setConnectionsModal(null)}
        userId={userId}
        type={
          connectionsModal || "following"
        }
      />
    </>
  );
};

export default UserBio;

/*import { useMemo, useState } from "react";
import { BiCalendar } from "react-icons/bi";
import { format } from "date-fns";
import { useRouter } from "next/router";

import useCurrentUser from "@/hooks/useCurrentUser";
import useUser from "@/hooks/useUser";
import useFollow from "@/hooks/useFollow";
import useEditModal from "@/hooks/useEditModal";
import useCanMessage from "@/hooks/useCanMessage";

import Button from "../Button";
import ConnectionsModal from "./ConnectionsModal";

interface UserBioProps {
  userId: string;
}

const UserBio: React.FC<UserBioProps> = ({ userId }) => {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();
  const { data: fetchedUser } = useUser(userId);

  const editModal = useEditModal();

  const { isFollowing, toggleFollow } = useFollow(userId);

  const { canMessage } = useCanMessage(
    currentUser?.id !== userId ? userId : undefined
  );

  const [connectionsModal, setConnectionsModal] = useState<
    "following" | "followers" | null
  >(null);

  const createdAt = useMemo(() => {
    if (!fetchedUser?.createdAt) {
      return null;
    }

    return format(new Date(fetchedUser.createdAt), "MMMM yyyy");
  }, [fetchedUser?.createdAt]);

  const openConversation = async () => {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
        }),
      });

      const responseText = await response.text();

      console.log("Conversation API status:", response.status);
      console.log(
        "Conversation API response:",
        responseText
      );

      if (!response.ok) {
        let errorMessage =
          "Unable to open the conversation.";

        try {
          const data = JSON.parse(responseText);

          if (data?.error) {
            errorMessage = data.error;
          }
        } catch {
          if (responseText) {
            errorMessage = responseText;
          }
        }

        alert(errorMessage);
        return;
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        console.log(
          "Conversation API returned invalid JSON:",
          responseText
        );

        alert(
          "The server returned an invalid response."
        );

        return;
      }

      console.log(
        "Conversation created/found:",
        data
      );

      if (!data?.id) {
        alert(
          "The conversation was created, but no conversation ID was returned."
        );

        return;
      }

      await router.push(`/messages/${data.id}`);
    } catch (error) {
      console.log(
        "Conversation request failed:",
        error
      );

      alert(
        `Unable to open the conversation: ${
          error instanceof Error
            ? error.message
            : "Unknown error"
        }`
      );
    }
  };

  return (
    <>
      <div className="border-b-[1px] border-neutral-800 pb-4">
        <div className="flex justify-end p-2 gap-2">
          {currentUser?.id === userId ? (
            <Button
              secondary
              label="Edit"
              onClick={editModal.onOpen}
            />
          ) : (
            <>
              <Button
                onClick={toggleFollow}
                label={
                  isFollowing
                    ? "Disconnect"
                    : "Connect"
                }
                secondary={!isFollowing}
                outline={isFollowing}
              />

              {canMessage && (
                <Button
                  secondary
                  label="Message"
                  onClick={openConversation}
                />
              )}
            </>
          )}
        </div>

        <div className="mt-8 px-4">
          <div className="flex flex-col">
            <p className="text-black text-2xl">
              {fetchedUser?.name}
            </p>

            <p className="text-md text-black">
              @{fetchedUser?.username}
            </p>
          </div>

          <div className="flex flex-col mt-4">
            <p className="text-black">
              {fetchedUser?.bio}
            </p>

            <div
              className="
                flex
                flex-row
                items-center
                gap-2
                mt-4
                text-black
              "
            >
              <BiCalendar size={24} />

              <p>
                Connected {createdAt}
              </p>
            </div>
          </div>

          <div className="flex flex-row items-center mt-4 gap-6">
            <button
              type="button"
              onClick={() =>
                setConnectionsModal("following")
              }
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followingCount || 0}
              </p>

              <p className="text-black">
                Connected
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                setConnectionsModal("followers")
              }
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followersCount || 0}
              </p>

              <p className="text-black">
                Connections
              </p>
            </button>
          </div>
        </div>
      </div>

      <ConnectionsModal
        isOpen={connectionsModal !== null}
        onClose={() => setConnectionsModal(null)}
        userId={userId}
        type={
          connectionsModal || "following"
        }
      />
    </>
  );
};

export default UserBio;*/

/*import { useMemo, useState } from "react";
import { BiCalendar } from "react-icons/bi";
import { format } from "date-fns";
import { useRouter } from "next/router";

import useCurrentUser from "@/hooks/useCurrentUser";
import useUser from "@/hooks/useUser";
import useFollow from "@/hooks/useFollow";
import useEditModal from "@/hooks/useEditModal";
import useCanMessage from "@/hooks/useCanMessage";

import Button from "../Button";
import ConnectionsModal from "./ConnectionsModal";

interface UserBioProps {
  userId: string;
}

const UserBio: React.FC<UserBioProps> = ({ userId }) => {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();
  const { data: fetchedUser } = useUser(userId);

  const editModal = useEditModal();

  const { isFollowing, toggleFollow } = useFollow(userId);

  const { canMessage } = useCanMessage(
    currentUser?.id !== userId ? userId : undefined
  );

  const [connectionsModal, setConnectionsModal] = useState<
    "following" | "followers" | null
  >(null);

  const createdAt = useMemo(() => {
    if (!fetchedUser?.createdAt) {
      return null;
    }

    return format(new Date(fetchedUser.createdAt), "MMMM yyyy");
  }, [fetchedUser?.createdAt]);

  const openConversation = async () => {
    try {
      const response = await fetch("/api/conversations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
        }),
      });

      if (!response.ok) {
        return;
      }

      const conversation = await response.json();

      router.push(`/messages/${conversation.id}`);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <>
      <div className="border-b-[1px] border-neutral-800 pb-4">
        <div className="flex justify-end p-2 gap-2">
          {currentUser?.id === userId ? (
            <Button
              secondary
              label="Edit"
              onClick={editModal.onOpen}
            />
          ) : (
            <>
              <Button
                onClick={toggleFollow}
                label={isFollowing ? "Disconnect" : "Connect"}
                secondary={!isFollowing}
                outline={isFollowing}
              />

              {canMessage && (
                <Button
                  secondary
                  label="Message"
                  onClick={openConversation}
                />
              )}
            </>
          )}
        </div>

        <div className="mt-8 px-4">
          <div className="flex flex-col">
            <p className="text-black text-2xl">
              {fetchedUser?.name}
            </p>

            <p className="text-md text-black">
              @{fetchedUser?.username}
            </p>
          </div>

          <div className="flex flex-col mt-4">
            <p className="text-black">
              {fetchedUser?.bio}
            </p>

            <div
              className="
                flex
                flex-row
                items-center
                gap-2
                mt-4
                text-black
              "
            >
              <BiCalendar size={24} />

              <p>
                Connected {createdAt}
              </p>
            </div>
          </div>

          <div className="flex flex-row items-center mt-4 gap-6">
            <button
              type="button"
              onClick={() => setConnectionsModal("following")}
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followingCount || 0}
              </p>

              <p className="text-black">
                Connected
              </p>
            </button>

            <button
              type="button"
              onClick={() => setConnectionsModal("followers")}
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followersCount || 0}
              </p>

              <p className="text-black">
                Connections
              </p>
            </button>
          </div>
        </div>
      </div>

      <ConnectionsModal
        isOpen={connectionsModal !== null}
        onClose={() => setConnectionsModal(null)}
        userId={userId}
        type={connectionsModal || "following"}
      />
    </>
  );
};

export default UserBio;*/

/*import { useMemo, useState } from "react";
import { BiCalendar } from "react-icons/bi";
import { format } from "date-fns";

import useCurrentUser from "@/hooks/useCurrentUser";
import useUser from "@/hooks/useUser";
import useFollow from "@/hooks/useFollow";
import useEditModal from "@/hooks/useEditModal";

import Button from "../Button";
import ConnectionsModal from "./ConnectionsModal";

interface UserBioProps {
  userId: string;
}

const UserBio: React.FC<UserBioProps> = ({ userId }) => {
  const { data: currentUser } = useCurrentUser();
  const { data: fetchedUser } = useUser(userId);

  const editModal = useEditModal();

  const { isFollowing, toggleFollow } = useFollow(userId);

  const [connectionsModal, setConnectionsModal] = useState<
    "following" | "followers" | null
  >(null);

  const createdAt = useMemo(() => {
    if (!fetchedUser?.createdAt) {
      return null;
    }

    return format(new Date(fetchedUser.createdAt), "MMMM yyyy");
  }, [fetchedUser?.createdAt]);

  return (
    <>
      <div className="border-b-[1px] border-neutral-800 pb-4">
        <div className="flex justify-end p-2">
          {currentUser?.id === userId ? (
            <Button
              secondary
              label="Edit"
              onClick={editModal.onOpen}
            />
          ) : (
            <Button
              onClick={toggleFollow}
              label={isFollowing ? "Disconnect" : "Connect"}
              secondary={!isFollowing}
              outline={isFollowing}
            />
          )}
        </div>

        <div className="mt-8 px-4">
          <div className="flex flex-col">
            <p className="text-black text-2xl">
              {fetchedUser?.name}
            </p>

            <p className="text-md text-black">
              @{fetchedUser?.username}
            </p>
          </div>

          <div className="flex flex-col mt-4">
            <p className="text-black">
              {fetchedUser?.bio}
            </p>

            <div
              className="
                flex
                flex-row
                items-center
                gap-2
                mt-4
                text-black
              "
            >
              <BiCalendar size={24} />

              <p>
                Connected {createdAt}
              </p>
            </div>
          </div>

          <div className="flex flex-row items-center mt-4 gap-6">
            <button
              type="button"
              onClick={() => setConnectionsModal("following")}
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followingCount || 0}
              </p>

              <p className="text-black">
                Connected
              </p>
            </button>

            <button
              type="button"
              onClick={() => setConnectionsModal("followers")}
              className="
                flex
                flex-row
                items-center
                gap-1
                cursor-pointer
              "
            >
              <p className="text-black">
                {fetchedUser?.followersCount || 0}
              </p>

              <p className="text-black">
                Connections
              </p>
            </button>
          </div>
        </div>
      </div>

      <ConnectionsModal
        isOpen={connectionsModal !== null}
        onClose={() => setConnectionsModal(null)}
        userId={userId}
        type={connectionsModal || "following"}
      />
    </>
  );
};

export default UserBio;*/

/*import { useMemo } from "react";
import { BiCalendar } from "react-icons/bi";
import { format } from "date-fns";

import useCurrentUser from "@/hooks/useCurrentUser";
import useUser from "@/hooks/useUser";
import useFollow from "@/hooks/useFollow";
import useEditModal from "@/hooks/useEditModal";

import Button from "../Button";

interface UserBioProps {
  userId: string;
}

const UserBio: React.FC<UserBioProps> = ({ userId }) => {
  const { data: currentUser } = useCurrentUser();
  const { data: fetchedUser } = useUser(userId);

  const editModal = useEditModal();

  const { isFollowing, toggleFollow } = useFollow(userId);

  const createdAt = useMemo(() => {
    if (!fetchedUser?.createdAt) {
      return null;
    }

    return format(new Date(fetchedUser.createdAt), "MMMM yyyy");
  }, [fetchedUser?.createdAt]);

  return (
    <div className="border-b-[1px] border-neutral-800 pb-4">
      <div className="flex justify-end p-2">
        {currentUser?.id === userId ? (
          <Button secondary label="Edit" onClick={editModal.onOpen} />
        ) : (
          <Button
            onClick={toggleFollow}
            label={isFollowing ? "Disconnect" : "Connect"}
            secondary={!isFollowing}
            outline={isFollowing}
          />
        )}
      </div>

      <div className="mt-8 px-4">
        <div className="flex flex-col">
          <p className="text-black text-2xl">
            {fetchedUser?.name}
          </p>

          <p className="text-md text-black">
            @{fetchedUser?.username}
          </p>
        </div>

        <div className="flex flex-col mt-4">
          <p className="text-black">
            {fetchedUser?.bio}
          </p>

          <div
            className="
              flex
              flex-row
              items-center
              gap-2
              mt-4
              text-black
            "
          >
            <BiCalendar size={24} />

            <p>
              Connected {createdAt}
            </p>
          </div>
        </div>

        <div className="flex flex-row items-center mt-4 gap-6">
          <div className="flex flex-row items-center gap-1">
            <p className="text-black">
              {fetchedUser?.followingCount || 0}
            </p>

            <p className="text-black">
              Connected
            </p>
          </div>

          <div className="flex flex-row items-center gap-1">
            <p className="text-black">
              {fetchedUser?.followersCount || 0}
            </p>

            <p className="text-black">
              Connections
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserBio;*/

/*import { useMemo } from "react";
import { BiCalendar } from "react-icons/bi";
import { format } from "date-fns";

import useCurrentUser from "@/hooks/useCurrentUser";
import useUser from "@/hooks/useUser";
import useFollow from "@/hooks/useFollow";
import useEditModal from "@/hooks/useEditModal";

import Button from "../Button";

interface UserBioProps {
  userId: string;
}

const UserBio: React.FC<UserBioProps> = ({ userId }) => {
  const { data: currentUser } = useCurrentUser();
  const { data: fetchedUser } = useUser(userId);

  const editModal = useEditModal();

  const { isFollowing, toggleFollow } = useFollow(userId);

  const createdAt = useMemo(() => {
    if (!fetchedUser?.createdAt) {
      return null;
    }

    return format(new Date(fetchedUser.createdAt), 'MMMM yyyy');
  }, [fetchedUser?.createdAt])


  return ( 
    <div className="border-b-[1px] border-neutral-800 pb-4">
      <div className="flex justify-end p-2">
        {currentUser?.id === userId ? (
          <Button secondary label="Edit" onClick={editModal.onOpen} />
        ) : (
          <Button
            onClick={toggleFollow} 
            label={isFollowing ? 'Disconnect' : 'Connect'}
            secondary={!isFollowing}
            outline={isFollowing}
          />
        )}
      </div>
      <div className="mt-8 px-4">
        <div className="flex flex-col">
          <p className="text-black text-2xl">
            {fetchedUser?.name}
          </p>
          <p className="text-md text-black">
            @{fetchedUser?.username}
          </p>
        </div>
        <div className="flex flex-col mt-4">
          <p className="text-black">
            {fetchedUser?.bio}
          </p>
          <div 
            className="
              flex 
              flex-row 
              items-center 
              gap-2 
              mt-4 
              text-black
          ">
            <BiCalendar size={24} />
            <p>
              Connected {createdAt}
            </p>
          </div>
        </div>
        <div className="flex flex-row items-center mt-4 gap-6">
          <div className="flex flex-row items-center gap-1">
            <p className="text-black">{fetchedUser?.followingIds?.length}</p>
            <p className="text-black">Connected</p>
          </div>
          <div className="flex flex-row items-center gap-1">
            <p className="text-black">{fetchedUser?.followersCount || 0}</p>
            <p className="text-black">Connections</p>
          </div>
        </div>
      </div>
    </div>
   );
}
 
export default UserBio;*/