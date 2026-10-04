import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { toast } from "react-hot-toast";
import { BiArrowBack, BiRefresh } from "react-icons/bi";

import useCurrentUser from "@/hooks/useCurrentUser";

interface GroupConversation {
  id: string;
  name: string;
  participantIds: string[];
  createdAt: string;
  updatedAt: string;
}

interface GroupMessage {
  id: string;
  body: string;
  createdAt: string;
  senderId: string;
  groupConversationId: string;
  sender: {
    id: string;
    name: string | null;
    username: string | null;
    image: string | null;
    profileImage: string | null;
  };
}

const GroupConversationPage = () => {
  const router = useRouter();
  const { groupConversationId } = router.query;

  const { data: currentUser, isLoading: isUserLoading } =
    useCurrentUser();

  const [groupConversation, setGroupConversation] =
    useState<GroupConversation | null>(null);

  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [body, setBody] = useState("");

  const [isLoadingGroup, setIsLoadingGroup] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadGroup = useCallback(async () => {
    if (!groupConversationId || typeof groupConversationId !== "string") {
      return;
    }

    try {
      setIsLoadingGroup(true);

      const response = await axios.get<GroupConversation>(
        `/api/group-conversations/${groupConversationId}`
      );

      setGroupConversation(response.data);
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to load this group chat.";

      toast.error(message);

      if (error?.response?.status === 403) {
        await router.push("/");
      }
    } finally {
      setIsLoadingGroup(false);
    }
  }, [groupConversationId, router]);

  const loadMessages = useCallback(async () => {
    if (!groupConversationId || typeof groupConversationId !== "string") {
      return;
    }

    try {
      setIsLoadingMessages(true);

      const response = await axios.get<GroupMessage[]>(
        `/api/group-conversations/${groupConversationId}/messages`
      );

      setMessages(response.data);
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to load group messages.";

      toast.error(message);
    } finally {
      setIsLoadingMessages(false);
    }
  }, [groupConversationId]);

  useEffect(() => {
    if (!isUserLoading && currentUser && groupConversationId) {
      loadGroup();
      loadMessages();
    }
  }, [
    currentUser,
    isUserLoading,
    groupConversationId,
    loadGroup,
    loadMessages,
  ]);

  const sendMessage = async () => {
    const trimmedBody = body.trim();

    if (!trimmedBody) {
      return;
    }

    if (
      !groupConversationId ||
      typeof groupConversationId !== "string"
    ) {
      return;
    }

    try {
      setIsSending(true);

      const response = await axios.post<GroupMessage>(
        `/api/group-conversations/${groupConversationId}/messages`,
        {
          body: trimmedBody,
        }
      );

      setMessages((currentMessages) => [
        ...currentMessages,
        response.data,
      ]);

      setBody("");
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to send message.";

      toast.error(message);
    } finally {
      setIsSending(false);
    }
  };

  const deleteGroup = async () => {
    if (
      !groupConversationId ||
      typeof groupConversationId !== "string"
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this group chat and all of its messages?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsDeleting(true);

      await axios.delete(
        `/api/group-conversations/${groupConversationId}`
      );

      toast.success("Group chat deleted.");

      await router.push("/group-conversations");
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to delete the group chat.";

      toast.error(message);
    } finally {
      setIsDeleting(false);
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
          Please sign in to view this group chat.
        </p>
      </div>
    );
  }

  if (isLoadingGroup || !groupConversation) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-black">Loading group chat...</p>
      </div>
    );
  }

  const isAdmin =
    currentUser.email?.trim().toLowerCase() ===
    "dominiquecastaneda@yahoo.com";

  return (
    <div className="flex flex-col h-full min-w-0">
      <div className="relative border-b-[1px] border-neutral-800 p-4">
        <BiArrowBack
          onClick={() => router.back()}
          color="black"
          size={20}
          className="absolute left-5 top-1/2 -translate-y-1/2 cursor-pointer hover:opacity-70 transition"
        />

        <div className="text-center">
          <h1 className="text-black text-2xl">
            {groupConversation.name}
          </h1>

          <p className="text-neutral-600 text-sm mt-1">
            {groupConversation.participantIds.length} member
            {groupConversation.participantIds.length === 1
              ? ""
              : "s"}
          </p>
        </div>

        <button
          type="button"
          onClick={loadMessages}
          disabled={isLoadingMessages}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-black hover:opacity-70 transition disabled:opacity-50"
          title="Refresh messages"
        >
          <BiRefresh size={24} />
        </button>
      </div>

      <div className="flex-1 min-w-0 overflow-y-auto p-4">
        {isLoadingMessages ? (
          <div className="flex justify-center py-6">
            <p className="text-black">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center py-6">
            <p className="text-neutral-600">
              No messages yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwnMessage =
                message.senderId === currentUser.id;

              return (
                <div
                  key={message.id}
                  className={`flex min-w-0 ${
                    isOwnMessage
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl border-2 px-4 py-3 ${
                      isOwnMessage
                        ? "bg-white border-black text-black"
                        : "bg-neutral-200 border-neutral-200 text-black"
                    }`}
                  >
                    {!isOwnMessage && (
                      <p className="font-semibold text-sm mb-1">
                        {message.sender.name ||
                          message.sender.username ||
                          "User"}
                      </p>
                    )}

                    <p className="break-words">
                      {message.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t-[1px] border-neutral-800 p-4 min-w-0">
        <div className="flex w-full min-w-0 gap-2">
          <input
            type="text"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !isSending) {
                sendMessage();
              }
            }}
            placeholder="Write a message..."
            disabled={isSending}
            className="min-w-0 flex-1 rounded-full border-2 border-black bg-white px-4 py-2 text-black outline-none"
          />

          <button
            type="button"
            onClick={sendMessage}
            disabled={isSending || !body.trim()}
            className="shrink-0 rounded-full border-2 border-black bg-white px-5 py-2 text-black hover:opacity-80 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={deleteGroup}
            disabled={isDeleting}
            className="mt-3 w-full rounded-full border-2 border-black bg-white px-4 py-2 text-black hover:opacity-80 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isDeleting
              ? "Deleting..."
              : "Delete Group Chat"}
          </button>
        )}
      </div>
    </div>
  );
};

export default GroupConversationPage;

/*import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import { toast } from "react-hot-toast";
import { BiArrowBack, BiRefresh } from "react-icons/bi";

import useCurrentUser from "@/hooks/useCurrentUser";

interface GroupConversation {
  id: string;
  name: string;
  participantIds: string[];
  createdAt: string;
  updatedAt: string;
}

interface GroupMessage {
  id: string;
  body: string;
  createdAt: string;
  senderId: string;
  groupConversationId: string;
  sender: {
    id: string;
    name: string | null;
    username: string | null;
    image: string | null;
    profileImage: string | null;
  };
}

const GroupConversationPage = () => {
  const router = useRouter();
  const { groupConversationId } = router.query;

  const { data: currentUser, isLoading: isUserLoading } =
    useCurrentUser();

  const [groupConversation, setGroupConversation] =
    useState<GroupConversation | null>(null);

  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [body, setBody] = useState("");

  const [isLoadingGroup, setIsLoadingGroup] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadGroup = useCallback(async () => {
    if (!groupConversationId || typeof groupConversationId !== "string") {
      return;
    }

    try {
      setIsLoadingGroup(true);

      const response = await axios.get<GroupConversation>(
        `/api/group-conversations/${groupConversationId}`
      );

      setGroupConversation(response.data);
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to load this group chat.";

      toast.error(message);

      if (error?.response?.status === 403) {
        await router.push("/");
      }
    } finally {
      setIsLoadingGroup(false);
    }
  }, [groupConversationId, router]);

  const loadMessages = useCallback(async () => {
    if (!groupConversationId || typeof groupConversationId !== "string") {
      return;
    }

    try {
      setIsLoadingMessages(true);

      const response = await axios.get<GroupMessage[]>(
        `/api/group-conversations/${groupConversationId}/messages`
      );

      setMessages(response.data);
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to load group messages.";

      toast.error(message);
    } finally {
      setIsLoadingMessages(false);
    }
  }, [groupConversationId]);

  useEffect(() => {
    if (!isUserLoading && currentUser && groupConversationId) {
      loadGroup();
      loadMessages();
    }
  }, [
    currentUser,
    isUserLoading,
    groupConversationId,
    loadGroup,
    loadMessages,
  ]);

  const sendMessage = async () => {
    const trimmedBody = body.trim();

    if (!trimmedBody) {
      return;
    }

    if (
      !groupConversationId ||
      typeof groupConversationId !== "string"
    ) {
      return;
    }

    try {
      setIsSending(true);

      const response = await axios.post<GroupMessage>(
        `/api/group-conversations/${groupConversationId}/messages`,
        {
          body: trimmedBody,
        }
      );

      setMessages((currentMessages) => [
        ...currentMessages,
        response.data,
      ]);

      setBody("");
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to send message.";

      toast.error(message);
    } finally {
      setIsSending(false);
    }
  };

  const deleteGroup = async () => {
    if (
      !groupConversationId ||
      typeof groupConversationId !== "string"
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this group chat and all of its messages?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setIsDeleting(true);

      await axios.delete(
        `/api/group-conversations/${groupConversationId}`
      );

      toast.success("Group chat deleted.");

      await router.push("/group-conversations");
    } catch (error: any) {
      console.log(error);

      const message =
        error?.response?.data?.error ||
        "Unable to delete the group chat.";

      toast.error(message);
    } finally {
      setIsDeleting(false);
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
          Please sign in to view this group chat.
        </p>
      </div>
    );
  }

  if (isLoadingGroup || !groupConversation) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-black">Loading group chat...</p>
      </div>
    );
  }

  const isAdmin =
    currentUser.email?.trim().toLowerCase() ===
    "dominiquecastaneda@yahoo.com";

  return (
    <div className="flex flex-col h-full">
      <div className="relative border-b-[1px] border-neutral-800 p-4">
        <BiArrowBack
          onClick={() => router.back()}
          color="black"
          size={20}
          className="absolute left-5 top-1/2 -translate-y-1/2 cursor-pointer hover:opacity-70 transition"
        />

        <div className="text-center">
          <h1 className="text-black text-2xl">
            {groupConversation.name}
          </h1>

          <p className="text-neutral-600 text-sm mt-1">
            {groupConversation.participantIds.length} member
            {groupConversation.participantIds.length === 1
              ? ""
              : "s"}
          </p>
        </div>

        <button
          type="button"
          onClick={loadMessages}
          disabled={isLoadingMessages}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-black hover:opacity-70 transition disabled:opacity-50"
          title="Refresh messages"
        >
          <BiRefresh size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoadingMessages ? (
          <div className="flex justify-center py-6">
            <p className="text-black">Loading messages...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center py-6">
            <p className="text-neutral-600">
              No messages yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwnMessage =
                message.senderId === currentUser.id;

              return (
                <div
                  key={message.id}
                  className={`flex ${
                    isOwnMessage
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      isOwnMessage
                        ? "bg-sky-500 text-white"
                        : "bg-neutral-200 text-black"
                    }`}
                  >
                    {!isOwnMessage && (
                      <p className="font-semibold text-sm mb-1">
                        {message.sender.name ||
                          message.sender.username ||
                          "User"}
                      </p>
                    )}

                    <p className="break-words">
                      {message.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t-[1px] border-neutral-800 p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !isSending) {
                sendMessage();
              }
            }}
            placeholder="Write a message..."
            disabled={isSending}
            className="flex-1 rounded-full border-2 border-black bg-white px-4 py-2 text-black outline-none"
          />

          <button
            type="button"
            onClick={sendMessage}
            disabled={isSending || !body.trim()}
            className="rounded-full border-2 border-black bg-white px-5 py-2 text-black hover:opacity-80 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={deleteGroup}
            disabled={isDeleting}
            className="mt-3 w-full rounded-full border-2 border-black bg-white px-4 py-2 text-black hover:opacity-80 transition disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isDeleting
              ? "Deleting..."
              : "Delete Group Chat"}
          </button>
        )}
      </div>
    </div>
  );
};

export default GroupConversationPage;*/