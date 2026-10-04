import { useRouter } from "next/router";
import { useCallback, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
} from "react-icons/ai";
import axios from "axios";
import { toast } from "react-hot-toast";

import useCommentLike from "@/hooks/useCommentLike";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import Avatar from "../Avatar";
import LikesModal from "./LikesModal";

interface CommentItemProps {
  data: Record<string, any>;
  depth?: number;
}

const CommentItem: React.FC<CommentItemProps> = ({
  data = {},
  depth = 0,
}) => {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();
  const loginModal = useLoginModal();

  const [isReplying, setIsReplying] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [likesModal, setLikesModal] = useState(false);

  const postId = data.postId;

  const { hasLiked, toggleLike } = useCommentLike({
    commentId: data.id,
    postId,
  });

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(
      new Date(data.createdAt)
    );
  }, [data.createdAt]);

  const replies = data.replies || [];

  const onLike = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      if (!currentUser) {
        return loginModal.onOpen();
      }

      toggleLike();
    },
    [currentUser, loginModal, toggleLike]
  );

  const onShowLikes = useCallback(
    (ev: React.MouseEvent<HTMLButtonElement>) => {
      ev.stopPropagation();

      if (data.likedIds?.length > 0) {
        setLikesModal(true);
      }
    },
    [data.likedIds]
  );

  const onReply = useCallback(() => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    setIsReplying((current) => !current);
  }, [currentUser, loginModal]);

  const submitReply = useCallback(async () => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    const trimmedBody = replyBody.trim();

    if (!trimmedBody) {
      return;
    }

    if (!postId || !data.id) {
      toast.error("Unable to reply");
      return;
    }

    try {
      setIsLoading(true);

      await axios.post(`/api/comments?postId=${postId}`, {
        body: trimmedBody,
        parentId: data.id,
      });

      setReplyBody("");
      setIsReplying(false);

      toast.success("Success");

      router.reload();
    } catch (error) {
      console.log(error);
      toast.error("Error");
    } finally {
      setIsLoading(false);
    }
  }, [
    currentUser,
    loginModal,
    replyBody,
    postId,
    data.id,
    router,
  ]);

  const LikeIcon = hasLiked
    ? AiFillHeart
    : AiOutlineHeart;

  const indentation = Math.min(depth, 4) * 24;

  return (
    <div
      className="
        border-b-[1px]
        border-neutral-800
        p-5
        transition
        box-border
        w-full
      "
      style={{
        paddingLeft: `${20 + indentation}px`,
      }}
    >
      <div className="flex flex-row items-start gap-3 w-full">
        <div className="shrink-0">
          <Avatar userId={data.user.id} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-row items-center gap-2 min-w-0">
            <p
              onClick={goToUser}
              className="
                text-black
                cursor-pointer
                hover:underline
                break-words
              "
            >
              {data.user.name}
            </p>

            <span
              onClick={goToUser}
              className="
                text-neutral-500
                cursor-pointer
                hover:underline
                hidden
                md:block
                break-words
              "
            >
              @{data.user.username}
            </span>

            <span className="text-neutral-500 text-sm shrink-0">
              {createdAt}
            </span>
          </div>

          <div className="text-black mt-1 break-words whitespace-pre-wrap">
            {data.body}
          </div>

          <div className="flex flex-row items-center mt-3 gap-8">
            <div
              onClick={onReply}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-sky-500
              "
            >
              <AiOutlineMessage size={20} />

              <p>
                {replies.length}
              </p>
            </div>

            <div
              onClick={onLike}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-red-500
              "
            >
              <LikeIcon
                color={hasLiked ? "red" : ""}
                size={20}
              />

              <button
                type="button"
                onClick={onShowLikes}
                disabled={!data.likedIds?.length}
                className="
                  cursor-pointer
                  disabled:cursor-default
                "
              >
                <p className="text-neutral-500">
                  {data.likedIds?.length || 0}
                </p>
              </button>
            </div>
          </div>

          {isReplying && (
            <div className="mt-4 w-full">
              <textarea
                value={replyBody}
                onChange={(event) =>
                  setReplyBody(event.target.value)
                }
                placeholder="Reply..."
                disabled={isLoading}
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

              <div className="flex flex-row justify-end mt-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyBody("");
                    setIsReplying(false);
                  }}
                  disabled={isLoading}
                  className="
                    text-black
                    cursor-pointer
                    hover:underline
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={submitReply}
                  disabled={
                    isLoading ||
                    !replyBody.trim()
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
                  {isLoading
                    ? "Connecting..."
                    : "Reply"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <LikesModal
        isOpen={likesModal}
        onClose={() => setLikesModal(false)}
        commentId={data.id}
      />
    </div>
  );
};

export default CommentItem;

/*import { useRouter } from "next/router";
import { useCallback, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
} from "react-icons/ai";
import axios from "axios";
import { toast } from "react-hot-toast";

import useCommentLike from "@/hooks/useCommentLike";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import Avatar from "../Avatar";

interface CommentItemProps {
  data: Record<string, any>;
  depth?: number;
}

const CommentItem: React.FC<CommentItemProps> = ({
  data = {},
  depth = 0,
}) => {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();
  const loginModal = useLoginModal();

  const [isReplying, setIsReplying] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const postId = data.postId;

  const { hasLiked, toggleLike } = useCommentLike({
    commentId: data.id,
    postId,
  });

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(new Date(data.createdAt));
  }, [data.createdAt]);

  const replies = data.replies || [];

  const onLike = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      if (!currentUser) {
        return loginModal.onOpen();
      }

      toggleLike();
    },
    [currentUser, loginModal, toggleLike]
  );

  const onReply = useCallback(() => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    setIsReplying((current) => !current);
  }, [currentUser, loginModal]);

  const submitReply = useCallback(async () => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    const trimmedBody = replyBody.trim();

    if (!trimmedBody) {
      return;
    }

    if (!postId || !data.id) {
      toast.error("Unable to reply");
      return;
    }

    try {
      setIsLoading(true);

      await axios.post(`/api/comments?postId=${postId}`, {
        body: trimmedBody,
        parentId: data.id,
      });

      setReplyBody("");
      setIsReplying(false);

      toast.success("Success");

      router.reload();
    } catch (error) {
      console.log(error);
      toast.error("Error");
    } finally {
      setIsLoading(false);
    }
  }, [
    currentUser,
    loginModal,
    replyBody,
    postId,
    data.id,
    router,
  ]);

  const LikeIcon = hasLiked
    ? AiFillHeart
    : AiOutlineHeart;

  const indentation = Math.min(depth, 4) * 24;

  return (
    <div
      className="
        border-b-[1px]
        border-neutral-800
        p-5
        transition
        box-border
        w-full
      "
      style={{
        paddingLeft: `${20 + indentation}px`,
      }}
    >
      <div className="flex flex-row items-start gap-3 w-full">
        <div className="shrink-0">
          <Avatar userId={data.user.id} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-row items-center gap-2 min-w-0">
            <p
              onClick={goToUser}
              className="
                text-black
                cursor-pointer
                hover:underline
                break-words
              "
            >
              {data.user.name}
            </p>

            <span
              onClick={goToUser}
              className="
                text-neutral-500
                cursor-pointer
                hover:underline
                hidden
                md:block
                break-words
              "
            >
              @{data.user.username}
            </span>

            <span className="text-neutral-500 text-sm shrink-0">
              {createdAt}
            </span>
          </div>

          <div className="text-black mt-1 break-words whitespace-pre-wrap">
            {data.body}
          </div>

          <div className="flex flex-row items-center mt-3 gap-8">
            <div
              onClick={onReply}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-sky-500
              "
            >
              <AiOutlineMessage size={20} />
              <p>{replies.length}</p>
            </div>

            <div
              onClick={onLike}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-red-500
              "
            >
              <LikeIcon
                color={hasLiked ? "red" : ""}
                size={20}
              />
              <p>{data.likedIds?.length || 0}</p>
            </div>
          </div>

          {isReplying && (
            <div className="mt-4 w-full">
              <textarea
                value={replyBody}
                onChange={(event) =>
                  setReplyBody(event.target.value)
                }
                placeholder="Reply..."
                disabled={isLoading}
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

              <div className="flex flex-row justify-end mt-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyBody("");
                    setIsReplying(false);
                  }}
                  disabled={isLoading}
                  className="
                    text-black
                    cursor-pointer
                    hover:underline
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={submitReply}
                  disabled={isLoading || !replyBody.trim()}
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
                  {isLoading ? "Connecting..." : "Reply"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentItem;*/

/*import { useRouter } from "next/router";
import { useCallback, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
} from "react-icons/ai";
import axios from "axios";
import { toast } from "react-hot-toast";

import useCommentLike from "@/hooks/useCommentLike";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import Avatar from "../Avatar";

interface CommentItemProps {
  data: Record<string, any>;
}

const CommentItem: React.FC<CommentItemProps> = ({ data = {} }) => {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();
  const loginModal = useLoginModal();

  const [isReplying, setIsReplying] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const postId = data.postId;

  const { hasLiked, toggleLike } = useCommentLike({
    commentId: data.id,
    postId,
  });

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(new Date(data.createdAt));
  }, [data.createdAt]);

  const replies = data.replies || [];

  const onLike = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      if (!currentUser) {
        return loginModal.onOpen();
      }

      toggleLike();
    },
    [currentUser, loginModal, toggleLike]
  );

  const onReply = useCallback(() => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    setIsReplying((current) => !current);
  }, [currentUser, loginModal]);

  const submitReply = useCallback(async () => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    const trimmedBody = replyBody.trim();

    if (!trimmedBody) {
      return;
    }

    if (!postId || !data.id) {
      toast.error("Unable to reply");
      return;
    }

    try {
      setIsLoading(true);

      await axios.post(`/api/comments?postId=${postId}`, {
        body: trimmedBody,
        parentId: data.id,
      });

      setReplyBody("");
      setIsReplying(false);

      toast.success("Success");

      router.reload();
    } catch (error) {
      console.log(error);
      toast.error("Error");
    } finally {
      setIsLoading(false);
    }
  }, [
    currentUser,
    loginModal,
    replyBody,
    postId,
    data.id,
    router,
  ]);

  const LikeIcon = hasLiked
    ? AiFillHeart
    : AiOutlineHeart;

  return (
    <div
      className="
        border-b-[1px]
        border-neutral-800
        p-5
        transition
      "
    >
      <div className="flex flex-row items-start gap-3">
        <div className="shrink-0">
          <Avatar userId={data.user.id} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-row items-center gap-2">
            <p
              onClick={goToUser}
              className="
                text-black
                cursor-pointer
                hover:underline
              "
            >
              {data.user.name}
            </p>

            <span
              onClick={goToUser}
              className="
                text-neutral-500
                cursor-pointer
                hover:underline
                hidden
                md:block
              "
            >
              @{data.user.username}
            </span>

            <span className="text-neutral-500 text-sm">
              {createdAt}
            </span>
          </div>

          <div className="text-black mt-1 break-words">
            {data.body}
          </div>

          <div className="flex flex-row items-center mt-3 gap-8">
            <div
              onClick={onReply}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-sky-500
              "
            >
              <AiOutlineMessage size={20} />
              <p>{replies.length}</p>
            </div>

            <div
              onClick={onLike}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-red-500
              "
            >
              <LikeIcon
                color={hasLiked ? "red" : ""}
                size={20}
              />
              <p>{data.likedIds?.length || 0}</p>
            </div>
          </div>

          {isReplying && (
            <div className="mt-4">
              <textarea
                value={replyBody}
                onChange={(event) =>
                  setReplyBody(event.target.value)
                }
                placeholder="Reply..."
                disabled={isLoading}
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
                "
              />

              <div className="flex flex-row justify-end mt-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyBody("");
                    setIsReplying(false);
                  }}
                  disabled={isLoading}
                  className="
                    text-black
                    cursor-pointer
                    hover:underline
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={submitReply}
                  disabled={isLoading || !replyBody.trim()}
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
                  {isLoading ? "Connecting..." : "Reply"}
                </button>
              </div>
            </div>
          )}

          {replies.length > 0 && (
            <div className="mt-4 ml-5 border-l border-neutral-800">
              {replies.map((reply: Record<string, any>) => (
                <CommentItem
                  key={reply.id}
                  data={reply}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentItem;*/

/*import { useRouter } from "next/router";
import { useCallback, useMemo, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
} from "react-icons/ai";
import axios from "axios";
import { toast } from "react-hot-toast";

import useCommentLike from "@/hooks/useCommentLike";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import Avatar from "../Avatar";

interface CommentItemProps {
  data: Record<string, any>;
}

const CommentItem: React.FC<CommentItemProps> = ({ data = {} }) => {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();
  const loginModal = useLoginModal();

  const [isReplying, setIsReplying] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const postId = data.postId;

  const { hasLiked, toggleLike } = useCommentLike({
    commentId: data.id,
    postId,
  });

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(new Date(data.createdAt));
  }, [data.createdAt]);

  const replies = data.replies || [];

  const onLike = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      if (!currentUser) {
        return loginModal.onOpen();
      }

      toggleLike();
    },
    [currentUser, loginModal, toggleLike]
  );

  const onReply = useCallback(() => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    setIsReplying((current) => !current);
  }, [currentUser, loginModal]);

  const submitReply = useCallback(async () => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    const trimmedBody = replyBody.trim();

    if (!trimmedBody) {
      return;
    }

    if (
      !/^(Yes\.?|No\.?|M(?:\.{3}|aybe\.?)?)/i.test(
        trimmedBody
      )
    ) {
      toast.error(
        "Connect by answering question starting with a Yes, No, or M.../ Maybe"
      );
      return;
    }

    if (!postId || !data.id) {
      toast.error("Unable to reply");
      return;
    }

    try {
      setIsLoading(true);

      await axios.post(`/api/comments?postId=${postId}`, {
        body: trimmedBody,
        parentId: data.id,
      });

      setReplyBody("");
      setIsReplying(false);

      toast.success("Success");

      router.reload();
    } catch (error) {
      console.log(error);
      toast.error("Error");
    } finally {
      setIsLoading(false);
    }
  }, [
    currentUser,
    loginModal,
    replyBody,
    postId,
    data.id,
    router,
  ]);

  const LikeIcon = hasLiked
    ? AiFillHeart
    : AiOutlineHeart;

  return (
    <div
      className="
        border-b-[1px]
        border-neutral-800
        p-5
        transition
      "
    >
      <div className="flex flex-row items-start gap-3">
        <div className="shrink-0">
          <Avatar userId={data.user.id} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-row items-center gap-2">
            <p
              onClick={goToUser}
              className="
                text-black
                cursor-pointer
                hover:underline
              "
            >
              {data.user.name}
            </p>

            <span
              onClick={goToUser}
              className="
                text-neutral-500
                cursor-pointer
                hover:underline
                hidden
                md:block
              "
            >
              @{data.user.username}
            </span>

            <span className="text-neutral-500 text-sm">
              {createdAt}
            </span>
          </div>

          <div className="text-black mt-1 break-words">
            {data.body}
          </div>

          <div className="flex flex-row items-center mt-3 gap-8">
            <div
              onClick={onReply}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-sky-500
              "
            >
              <AiOutlineMessage size={20} />
              <p>{replies.length}</p>
            </div>

            <div
              onClick={onLike}
              className="
                flex
                flex-row
                items-center
                text-neutral-500
                gap-2
                cursor-pointer
                transition
                hover:text-red-500
              "
            >
              <LikeIcon
                color={hasLiked ? "red" : ""}
                size={20}
              />
              <p>{data.likedIds?.length || 0}</p>
            </div>
          </div>

          {isReplying && (
            <div className="mt-4">
              <textarea
                value={replyBody}
                onChange={(event) =>
                  setReplyBody(event.target.value)
                }
                placeholder="Reply..."
                disabled={isLoading}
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
                "
              />

              <div className="flex flex-row justify-end mt-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyBody("");
                    setIsReplying(false);
                  }}
                  disabled={isLoading}
                  className="
                    text-black
                    cursor-pointer
                    hover:underline
                  "
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={submitReply}
                  disabled={isLoading || !replyBody.trim()}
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
                  {isLoading ? "Connecting..." : "Reply"}
                </button>
              </div>
            </div>
          )}

          {replies.length > 0 && (
            <div className="mt-4 ml-5 border-l border-neutral-800">
              {replies.map((reply: Record<string, any>) => (
                <CommentItem
                  key={reply.id}
                  data={reply}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentItem;*/

/*import { useRouter } from 'next/router';
import { useCallback, useMemo } from 'react';
import { formatDistanceToNowStrict } from 'date-fns';

import Avatar from '../Avatar';

interface CommentItemProps {
  data: Record<string, any>;
}

const CommentItem: React.FC<CommentItemProps> = ({ data = {} }) => {
  const router = useRouter();

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(new Date(data.createdAt));
  }, [data.createdAt]);

  return (
    <div
      className="
        border-b-[1px]
        border-neutral-800
        p-5
        cursor-pointer
        transition
      "
    >
      <div className="flex flex-row items-start gap-3">
        <div className="shrink-0">
          <Avatar userId={data.user.id} />
        </div>

        <div className="min-w-0">
          <div className="flex flex-row items-center gap-2">
            <p
              onClick={goToUser}
              className="
                text-black
                cursor-pointer
                hover:underline
              "
            >
              {data.user.name}
            </p>

            <span
              onClick={goToUser}
              className="
                text-neutral-500
                cursor-pointer
                hover:underline
                hidden
                md:block
              "
            >
              @{data.user.username}
            </span>

            <span className="text-neutral-500 text-sm">
              {createdAt}
            </span>
          </div>

          <div className="text-black mt-1">
            {data.body}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommentItem;*/