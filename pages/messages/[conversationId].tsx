import Head from "next/head";
import { useRouter } from "next/router";
import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { format } from "date-fns";

import Header from "@/components/Header";
import Avatar from "@/components/Avatar";

import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

interface UserResult {
  id: string;
  name?: string | null;
  username?: string | null;
  image?: string | null;
  profileImage?: string | null;
}

interface Message {
  id: string;
  body: string;
  createdAt: string;
  senderId: string;
  conversationId: string;
  sender: UserResult;
}

interface Conversation {
  id: string;
  participantIds: string[];
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  otherUser: UserResult | null;
}

const ConversationPage = () => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { data: currentUser, isLoading: isUserLoading } =
    useCurrentUser();

  const { conversationId } = router.query;

  const [conversation, setConversation] =
    useState<Conversation | null>(null);

  const [body, setBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, []);

  const fetchConversation = useCallback(async () => {
    if (
      !router.isReady ||
      typeof conversationId !== "string"
    ) {
      return;
    }

    try {
      setIsLoading(true);

      const response = await axios.get(
        `/api/conversations/${conversationId}`
      );

      setConversation(response.data);
    } catch (error: any) {
      console.log(error);

      if (error?.response?.status === 403) {
        toast.error(
          "You can only access conversations with mutual connections."
        );
      } else if (error?.response?.status === 404) {
        toast.error("Conversation not found.");
      } else {
        toast.error("Unable to load conversation.");
      }

      router.push("/");
    } finally {
      setIsLoading(false);
    }
  }, [conversationId, router]);

  useEffect(() => {
    if (isUserLoading) {
      return;
    }

    if (!currentUser) {
      loginModal.onOpen();
      return;
    }

    fetchConversation();
  }, [
    currentUser,
    isUserLoading,
    loginModal,
    fetchConversation,
  ]);

  useEffect(() => {
    if (!isLoading && conversation) {
      scrollToBottom();
    }
  }, [conversation, isLoading, scrollToBottom]);

  const sendMessage = useCallback(async () => {
    if (!currentUser) {
      loginModal.onOpen();
      return;
    }

    if (
      typeof conversationId !== "string" ||
      !conversation
    ) {
      return;
    }

    const trimmedBody = body.trim();

    if (!trimmedBody || isSending) {
      return;
    }

    try {
      setIsSending(true);

      const response = await axios.post(
        `/api/conversations/${conversationId}/messages`,
        {
          body: trimmedBody,
        }
      );

      setConversation((current) => {
        if (!current) {
          return current;
        }

        return {
          ...current,
          messages: [
            ...current.messages,
            response.data,
          ],
        };
      });

      setBody("");
    } catch (error: any) {
      console.log(error);

      if (error?.response?.status === 403) {
        toast.error(
          "You can only message mutual connections."
        );
      } else {
        toast.error("Unable to send message.");
      }
    } finally {
      setIsSending(false);
    }
  }, [
    body,
    conversation,
    conversationId,
    currentUser,
    isSending,
    loginModal,
  ]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const otherUser = conversation?.otherUser;

  return (
    <>
      <Head>
        <title>
          {otherUser?.name
            ? `${otherUser.name} | Messages`
            : "Messages | www.islandsofgeni.us"}
        </title>
      </Head>

      <Header
        showBackArrow
        label={otherUser?.name || "Messages"}
      />

      <div className="flex flex-col min-h-[calc(100vh-56px)]">
        <div className="flex-1 overflow-y-auto">
          {isUserLoading || isLoading ? (
            <div className="p-5">
              <p className="text-neutral-500">
                Loading conversation...
              </p>
            </div>
          ) : !conversation ? (
            <div className="p-5">
              <p className="text-neutral-500">
                Conversation not found.
              </p>
            </div>
          ) : (
            <>
              {otherUser && (
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/users/${otherUser.id}`)
                  }
                  className="
                    flex
                    flex-row
                    items-center
                    gap-4
                    w-full
                    text-left
                    border-b-[1px]
                    border-neutral-800
                    p-5
                    cursor-pointer
                    transition
                    hover:bg-neutral-100
                  "
                >
                  <div className="shrink-0">
                    <Avatar userId={otherUser.id} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-black">
                      {otherUser.name}
                    </p>

                    <p className="text-neutral-500 break-words">
                      @{otherUser.username}
                    </p>
                  </div>
                </button>
              )}

              {conversation.messages.length === 0 ? (
                <div className="p-5">
                  <p className="text-neutral-500">
                    Start the conversation.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 p-5">
                  {conversation.messages.map(
                    (message) => {
                      const isCurrentUser =
                        message.senderId ===
                        currentUser?.id;

                      return (
                        <div
                          key={message.id}
                          className={`flex flex-col ${
                            isCurrentUser
                              ? "items-end"
                              : "items-start"
                          }`}
                        >
                          <div
                            className={`
                              max-w-[80%]
                              rounded-2xl
                              px-4
                              py-3
                              ${
                                isCurrentUser
                                  ? "bg-black text-white"
                                  : "bg-neutral-100 text-black"
                              }
                            `}
                          >
                            <p className="break-words whitespace-pre-wrap">
                              {message.body}
                            </p>
                          </div>

                          <p
                            className={`
                              text-xs
                              text-neutral-500
                              mt-1
                              ${
                                isCurrentUser
                                  ? "text-right"
                                  : "text-left"
                              }
                            `}
                          >
                            {format(
                              new Date(message.createdAt),
                              "MMMM d, yyyy 'at' h:mm a"
                            )}
                          </p>
                        </div>
                      );
                    }
                  )}
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {conversation && (
          <div className="border-t border-neutral-800 bg-white p-5">
            <textarea
              value={body}
              onChange={(event) =>
                setBody(event.target.value)
              }
              onKeyDown={handleKeyDown}
              placeholder="Write a message..."
              disabled={isSending || isLoading}
              className="
                w-full
                min-h-[80px]
                rounded-xl
                border
                border-neutral-800
                bg-white
                p-3
                text-black
                outline-none
                resize-none
                placeholder:text-neutral-500
                focus:border-neutral-500
                box-border
              "
            />

            <div className="flex justify-end mt-2">
              <button
                type="button"
                onClick={sendMessage}
                disabled={
                  isSending ||
                  isLoading ||
                  !body.trim()
                }
                className="
                  rounded-full
                  border
                  border-black
                  px-4
                  py-2
                  text-black
                  cursor-pointer
                  transition
                  hover:bg-neutral-100
                  disabled:opacity-50
                  disabled:cursor-not-allowed
                "
              >
                {isSending ? "Sending..." : "Send"}
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ConversationPage;