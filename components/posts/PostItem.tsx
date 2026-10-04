import { useRouter } from "next/router";
import { useCallback, useMemo, useState } from "react";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
} from "react-icons/ai";
import { formatDistanceToNowStrict } from "date-fns";

import useLoginModal from "@/hooks/useLoginModal";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLike from "@/hooks/useLike";

import Avatar from "../Avatar";
import LikesModal from "./LikesModal";

interface PostItemProps {
  data: Record<string, any>;
  userId?: string;
}

const PostItem: React.FC<PostItemProps> = ({
  data = {},
  userId,
}) => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { data: currentUser } = useCurrentUser();

  const { hasLiked, toggleLike } = useLike({
    postId: data.id,
    userId,
  });

  const [likesModal, setLikesModal] = useState(false);

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const goToPost = useCallback(() => {
    router.push(`/posts/${data.id}`);
  }, [router, data.id]);

  const onLike = useCallback(
    async (ev: any) => {
      ev.stopPropagation();

      if (!currentUser) {
        return loginModal.onOpen();
      }

      toggleLike();
    },
    [loginModal, currentUser, toggleLike]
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

  const LikeIcon = hasLiked
    ? AiFillHeart
    : AiOutlineHeart;

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(
      new Date(data.createdAt)
    );
  }, [data.createdAt]);

  return (
    <>
      <div
        id={`post-${data.id}`}
        onClick={goToPost}
        className="
          border-b-[1px]
          border-neutral-800
          p-5
          box-border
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

            <div className="flex flex-row items-center mt-3 gap-10">
              <div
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
                  {data.comments?.length || 0}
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
          </div>
        </div>
      </div>

      <LikesModal
        isOpen={likesModal}
        onClose={() => setLikesModal(false)}
        postId={data.id}
      />
    </>
  );
};

export default PostItem;

/*import { useRouter } from "next/router";
import { useCallback, useMemo, useState } from "react";
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
} from "react-icons/ai";
import { formatDistanceToNowStrict } from "date-fns";

import useLoginModal from "@/hooks/useLoginModal";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLike from "@/hooks/useLike";

import Avatar from "../Avatar";
import LikesModal from "./LikesModal";

interface PostItemProps {
  data: Record<string, any>;
  userId?: string;
}

const PostItem: React.FC<PostItemProps> = ({
  data = {},
  userId,
}) => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { data: currentUser } = useCurrentUser();

  const { hasLiked, toggleLike } = useLike({
    postId: data.id,
    userId,
  });

  const [likesModal, setLikesModal] = useState(false);

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();

      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const goToPost = useCallback(() => {
    router.push(`/posts/${data.id}`);
  }, [router, data.id]);

  const onLike = useCallback(
    async (ev: any) => {
      ev.stopPropagation();

      if (!currentUser) {
        return loginModal.onOpen();
      }

      toggleLike();
    },
    [loginModal, currentUser, toggleLike]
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

  const LikeIcon = hasLiked
    ? AiFillHeart
    : AiOutlineHeart;

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(
      new Date(data.createdAt)
    );
  }, [data.createdAt]);

  return (
    <>
      <div
        onClick={goToPost}
        className="
          border-b-[1px]
          border-neutral-800
          p-5
          box-border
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

            <div className="flex flex-row items-center mt-3 gap-10">
              <div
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
                  {data.comments?.length || 0}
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
          </div>
        </div>
      </div>

      <LikesModal
        isOpen={likesModal}
        onClose={() => setLikesModal(false)}
        postId={data.id}
      />
    </>
  );
};

export default PostItem;*/

/*import { useRouter } from 'next/router';
import { useCallback, useMemo } from 'react';
import {
  AiFillHeart,
  AiOutlineHeart,
  AiOutlineMessage,
} from 'react-icons/ai';
import { formatDistanceToNowStrict } from 'date-fns';

import useLoginModal from '@/hooks/useLoginModal';
import useCurrentUser from '@/hooks/useCurrentUser';
import useLike from '@/hooks/useLike';

import Avatar from '../Avatar';

interface PostItemProps {
  data: Record<string, any>;
  userId?: string;
}

const PostItem: React.FC<PostItemProps> = ({ data = {}, userId }) => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { data: currentUser } = useCurrentUser();

  const { hasLiked, toggleLike } = useLike({
    postId: data.id,
    userId,
  });

  const goToUser = useCallback(
    (ev: any) => {
      ev.stopPropagation();
      router.push(`/users/${data.user.id}`);
    },
    [router, data.user.id]
  );

  const goToPost = useCallback(() => {
    router.push(`/posts/${data.id}`);
  }, [router, data.id]);

  const onLike = useCallback(
    async (ev: any) => {
      ev.stopPropagation();

      if (!currentUser) {
        return loginModal.onOpen();
      }

      toggleLike();
    },
    [loginModal, currentUser, toggleLike]
  );

  const LikeIcon = hasLiked ? AiFillHeart : AiOutlineHeart;

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(new Date(data.createdAt));
  }, [data.createdAt]);

  return (
    <div
      onClick={goToPost}
      className="
        border-b-[1px]
        border-neutral-800
        p-5
        box-border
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

          <div className="flex flex-row items-center mt-3 gap-10">
            <div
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
                {data.comments?.length || 0}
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
                color={hasLiked ? 'red' : ''}
                size={20}
              />

              <p>
                {data.likedIds.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostItem;*/

/*import { useRouter } from 'next/router';
import { useCallback, useMemo } from 'react';
import { AiFillHeart, AiOutlineHeart, AiOutlineMessage } from 'react-icons/ai';
import { formatDistanceToNowStrict } from 'date-fns';

import useLoginModal from '@/hooks/useLoginModal';
import useCurrentUser from '@/hooks/useCurrentUser';
import useLike from '@/hooks/useLike';

import Avatar from '../Avatar';
interface PostItemProps {
  data: Record<string, any>;
  userId?: string;
}

const PostItem: React.FC<PostItemProps> = ({ data = {}, userId }) => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { data: currentUser } = useCurrentUser();
  const { hasLiked, toggleLike } = useLike({ postId: data.id, userId});

  const goToUser = useCallback((ev: any) => {
    ev.stopPropagation();
    router.push(`/users/${data.user.id}`)
  }, [router, data.user.id]);

  const goToPost = useCallback(() => {
    router.push(`/posts/${data.id}`);
  }, [router, data.id]);

  const onLike = useCallback(async (ev: any) => {
    ev.stopPropagation();

    if (!currentUser) {
      return loginModal.onOpen();
    }

    toggleLike();
  }, [loginModal, currentUser, toggleLike]);

  const LikeIcon = hasLiked ? AiFillHeart : AiOutlineHeart;

  const createdAt = useMemo(() => {
    if (!data?.createdAt) {
      return null;
    }

    return formatDistanceToNowStrict(new Date(data.createdAt));
  }, [data.createdAt])

  return (
    <div 
      onClick={goToPost}
      className="
        border-b-[1px] 
        border-neutral-800 
        p-5 
        cursor-pointer 
        transition
      ">
      <div className="flex flex-row items-start gap-3">
        <Avatar userId={data.user.id} />
        <div>
          <div className="flex flex-row items-center gap-2">
            <p 
              onClick={goToUser} 
              className="
                text-black 
                cursor-pointer 
                hover:underline
            ">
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
            ">
              @{data.user.username}
            </span>
            <span className="text-neutral-500 text-sm">
              {createdAt}
            </span>
          </div>
          <div className="text-black mt-1">
            {data.body}
          </div>
          <div className="flex flex-row items-center mt-3 gap-10">
            <div 
              className="
                flex 
                flex-row 
                items-center 
                text-neutral-500 
                gap-2 
                cursor-pointer 
                transition 
                hover:text-sky-500
            ">
              <AiOutlineMessage size={20} />
              <p>
                {data.comments?.length || 0}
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
            ">
              <LikeIcon color={hasLiked ? 'red' : ''} size={20} />
              <p>
                {data.likedIds.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PostItem;*/