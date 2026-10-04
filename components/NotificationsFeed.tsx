import { useEffect } from "react";
import { useRouter } from "next/router";

import useNotifications from "@/hooks/useNotifications";
import useCurrentUser from "@/hooks/useCurrentUser";

const NotificationsFeed = () => {
  const router = useRouter();

  const {
    data: currentUser,
    mutate: mutateCurrentUser,
  } = useCurrentUser();

  const {
    data: fetchedNotifications = [],
  } = useNotifications(currentUser?.id);

  useEffect(() => {
    mutateCurrentUser();
  }, [mutateCurrentUser]);

  if (fetchedNotifications.length === 0) {
    return (
      <div className="text-neutral-600 text-center p-6 text-xl">
        No connections
      </div>
    );
  }

  const onNotificationClick = (
    notification: Record<string, any>
  ) => {
    if (notification.groupConversationId) {
      router.push(
        `/group-conversations/${notification.groupConversationId}`
      );
      return;
    }

    if (notification.conversationId) {
      router.push(
        `/messages/${notification.conversationId}`
      );
      return;
    }

    if (
      notification.postId &&
      notification.commentId
    ) {
      router.push(
        `/posts/${notification.postId}`
      );
      return;
    }

    if (
      notification.postId &&
      !notification.commentId
    ) {
      router.push(
        `/?postId=${notification.postId}`
      );
      return;
    }

    if (notification.senderId) {
      router.push(
        `/users/${notification.senderId}`
      );
      return;
    }
  };

  return (
    <div className="flex flex-col">
      {fetchedNotifications.map(
        (notification: Record<string, any>) => {
          const isClickable =
            Boolean(notification.groupConversationId) ||
            Boolean(notification.conversationId) ||
            Boolean(notification.senderId) ||
            Boolean(notification.postId);

          if (isClickable) {
            return (
              <button
                key={notification.id}
                type="button"
                onClick={() =>
                  onNotificationClick(notification)
                }
                className="
                  flex
                  flex-row
                  items-center
                  w-full
                  text-left
                  p-6
                  gap-4
                  border-b-[1px]
                  border-neutral-800
                  cursor-pointer
                  transition
                  hover:bg-neutral-100
                "
              >
                <p className="text-black">
                  {notification.body}
                </p>
              </button>
            );
          }

          return (
            <div
              key={notification.id}
              className="
                flex
                flex-row
                items-center
                p-6
                gap-4
                border-b-[1px]
                border-neutral-800
              "
            >
              <p className="text-black">
                {notification.body}
              </p>
            </div>
          );
        }
      )}
    </div>
  );
};

export default NotificationsFeed;

/*import { useEffect } from "react";
import { useRouter } from "next/router";

import useNotifications from "@/hooks/useNotifications";
import useCurrentUser from "@/hooks/useCurrentUser";

const NotificationsFeed = () => {
  const router = useRouter();

  const {
    data: currentUser,
    mutate: mutateCurrentUser,
  } = useCurrentUser();

  const {
    data: fetchedNotifications = [],
  } = useNotifications(currentUser?.id);

  useEffect(() => {
    mutateCurrentUser();
  }, [mutateCurrentUser]);

  if (fetchedNotifications.length === 0) {
    return (
      <div className="text-neutral-600 text-center p-6 text-xl">
        No connections
      </div>
    );
  }

  const onNotificationClick = (
    notification: Record<string, any>
  ) => {
    if (notification.groupConversationId) {
      router.push(
        `/group-conversations/${notification.groupConversationId}`
      );
      return;
    }

    if (notification.conversationId) {
      router.push(
        `/messages/${notification.conversationId}`
      );
      return;
    }

    if (
      notification.postId &&
      notification.commentId
    ) {
      router.push(
        `/posts/${notification.postId}`
      );
      return;
    }

    if (
      notification.postId &&
      !notification.commentId
    ) {
      router.push(
        `/?postId=${notification.postId}`
      );
      return;
    }

    if (notification.senderId) {
      router.push(
        `/users/${notification.senderId}`
      );
      return;
    }
  };

  return (
    <div className="flex flex-col">
      {fetchedNotifications.map(
        (notification: Record<string, any>) => {
          const isClickable =
            Boolean(notification.groupConversationId) ||
            Boolean(notification.conversationId) ||
            Boolean(notification.senderId) ||
            Boolean(notification.postId);

          if (isClickable) {
            return (
              <button
                key={notification.id}
                type="button"
                onClick={() =>
                  onNotificationClick(notification)
                }
                className="
                  flex
                  flex-row
                  items-center
                  w-full
                  text-left
                  p-6
                  gap-4
                  border-b-[1px]
                  border-neutral-800
                  cursor-pointer
                  transition
                  hover:bg-neutral-100
                "
              >
                <p className="text-black">
                  {notification.body}
                </p>
              </button>
            );
          }

          return (
            <div
              key={notification.id}
              className="
                flex
                flex-row
                items-center
                p-6
                gap-4
                border-b-[1px]
                border-neutral-800
              "
            >
              <p className="text-black">
                {notification.body}
              </p>
            </div>
          );
        }
      )}
    </div>
  );
};

export default NotificationsFeed;*/

/*import { useEffect } from "react";
import { useRouter } from "next/router";

import useNotifications from "@/hooks/useNotifications";
import useCurrentUser from "@/hooks/useCurrentUser";

const NotificationsFeed = () => {
  const router = useRouter();

  const {
    data: currentUser,
    mutate: mutateCurrentUser,
  } = useCurrentUser();

  const {
    data: fetchedNotifications = [],
  } = useNotifications(currentUser?.id);

  useEffect(() => {
    mutateCurrentUser();
  }, [mutateCurrentUser]);

  if (fetchedNotifications.length === 0) {
    return (
      <div className="text-neutral-600 text-center p-6 text-xl">
        No connections
      </div>
    );
  }

  const onNotificationClick = (
    notification: Record<string, any>
  ) => {
    if (notification.groupConversationId) {
      router.push(
        `/group-conversations/${notification.groupConversationId}`
      );
      return;
    }

    if (notification.conversationId) {
      router.push(
        `/messages/${notification.conversationId}`
      );
      return;
    }

    if (notification.senderId && !notification.postId) {
      router.push(
        `/users/${notification.senderId}`
      );
      return;
    }

    if (notification.postId) {
      router.push(
        `/?postId=${notification.postId}`
      );
      return;
    }
  };

  return (
    <div className="flex flex-col">
      {fetchedNotifications.map(
        (notification: Record<string, any>) => {
          const isClickable =
            Boolean(notification.groupConversationId) ||
            Boolean(notification.conversationId) ||
            Boolean(notification.senderId) ||
            Boolean(notification.postId);

          if (isClickable) {
            return (
              <button
                key={notification.id}
                type="button"
                onClick={() =>
                  onNotificationClick(notification)
                }
                className="
                  flex
                  flex-row
                  items-center
                  w-full
                  text-left
                  p-6
                  gap-4
                  border-b-[1px]
                  border-neutral-800
                  cursor-pointer
                  transition
                  hover:bg-neutral-100
                "
              >
                <p className="text-black">
                  {notification.body}
                </p>
              </button>
            );
          }

          return (
            <div
              key={notification.id}
              className="
                flex
                flex-row
                items-center
                p-6
                gap-4
                border-b-[1px]
                border-neutral-800
              "
            >
              <p className="text-black">
                {notification.body}
              </p>
            </div>
          );
        }
      )}
    </div>
  );
};

export default NotificationsFeed;*/

/*import { useEffect } from "react";
import { useRouter } from "next/router";

import useNotifications from "@/hooks/useNotifications";
import useCurrentUser from "@/hooks/useCurrentUser";

const NotificationsFeed = () => {
  const router = useRouter();

  const {
    data: currentUser,
    mutate: mutateCurrentUser,
  } = useCurrentUser();

  const {
    data: fetchedNotifications = [],
  } = useNotifications(currentUser?.id);

  useEffect(() => {
    mutateCurrentUser();
  }, [mutateCurrentUser]);

  if (fetchedNotifications.length === 0) {
    return (
      <div className="text-neutral-600 text-center p-6 text-xl">
        No connections
      </div>
    );
  }

  const onNotificationClick = (
    notification: Record<string, any>
  ) => {
    if (notification.groupConversationId) {
      router.push(
        `/group-conversations/${notification.groupConversationId}`
      );
      return;
    }

    if (notification.conversationId) {
      router.push(
        `/messages/${notification.conversationId}`
      );
    }
  };

  return (
    <div className="flex flex-col">
      {fetchedNotifications.map(
        (notification: Record<string, any>) => {
          const isMessageNotification =
            Boolean(notification.conversationId);

          const isGroupConversationNotification =
            Boolean(notification.groupConversationId);

          const isClickable =
            isMessageNotification ||
            isGroupConversationNotification;

          if (isClickable) {
            return (
              <button
                key={notification.id}
                type="button"
                onClick={() =>
                  onNotificationClick(notification)
                }
                className="
                  flex
                  flex-row
                  items-center
                  w-full
                  text-left
                  p-6
                  gap-4
                  border-b-[1px]
                  border-neutral-800
                  cursor-pointer
                  transition
                  hover:bg-neutral-100
                "
              >
                <p className="text-black">
                  {notification.body}
                </p>
              </button>
            );
          }

          return (
            <div
              key={notification.id}
              className="
                flex
                flex-row
                items-center
                p-6
                gap-4
                border-b-[1px]
                border-neutral-800
              "
            >
              <p className="text-black">
                {notification.body}
              </p>
            </div>
          );
        }
      )}
    </div>
  );
};

export default NotificationsFeed;*/

/*import { useEffect } from "react";
import { useRouter } from "next/router";

import useNotifications from "@/hooks/useNotifications";
import useCurrentUser from "@/hooks/useCurrentUser";

const NotificationsFeed = () => {
  const router = useRouter();

  const {
    data: currentUser,
    mutate: mutateCurrentUser,
  } = useCurrentUser();

  const {
    data: fetchedNotifications = [],
  } = useNotifications(currentUser?.id);

  useEffect(() => {
    mutateCurrentUser();
  }, [mutateCurrentUser]);

  if (fetchedNotifications.length === 0) {
    return (
      <div className="text-neutral-600 text-center p-6 text-xl">
        No connections
      </div>
    );
  }

  const onNotificationClick = (
    notification: Record<string, any>
  ) => {
    if (notification.conversationId) {
      router.push(
        `/messages/${notification.conversationId}`
      );
    }
  };

  return (
    <div className="flex flex-col">
      {fetchedNotifications.map(
        (notification: Record<string, any>) => {
          const isMessageNotification =
            Boolean(notification.conversationId);

          if (isMessageNotification) {
            return (
              <button
                key={notification.id}
                type="button"
                onClick={() =>
                  onNotificationClick(notification)
                }
                className="
                  flex
                  flex-row
                  items-center
                  w-full
                  text-left
                  p-6
                  gap-4
                  border-b-[1px]
                  border-neutral-800
                  cursor-pointer
                  transition
                  hover:bg-neutral-100
                "
              >
                <p className="text-black">
                  {notification.body}
                </p>
              </button>
            );
          }

          return (
            <div
              key={notification.id}
              className="
                flex
                flex-row
                items-center
                p-6
                gap-4
                border-b-[1px]
                border-neutral-800
              "
            >
              <p className="text-black">
                {notification.body}
              </p>
            </div>
          );
        }
      )}
    </div>
  );
};

export default NotificationsFeed;*/

/*import { BsTwitter } from "react-icons/bs";

import useNotifications from "@/hooks/useNotifications";
import useCurrentUser from "@/hooks/useCurrentUser";
import { useEffect } from "react";

const NotificationsFeed = () => {
  const { data: currentUser, mutate: mutateCurrentUser } = useCurrentUser();
  const { data: fetchedNotifications = [] } = useNotifications(currentUser?.id);

  useEffect(() => {
    mutateCurrentUser();
  }, [mutateCurrentUser]);

  if (fetchedNotifications.length === 0) {
    return (
      <div className="text-neutral-600 text-center p-6 text-xl">
        No connections
      </div>
    )
  }
  
  return ( 
    <div className="flex flex-col">
      {fetchedNotifications.map((notification: Record<string, any>) => (
        <div key={notification.id} className="flex flex-row items-center p-6 gap-4 border-b-[1px] border-neutral-800">
          <BsTwitter color="white" size={32} />
          <p className="text-black">
            {notification.body}
          </p>
        </div>
        ))}
    </div>
   );
}
 
export default NotificationsFeed;*/