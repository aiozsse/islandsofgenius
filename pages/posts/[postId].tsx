import { useRouter } from "next/router";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";

import usePost from "@/hooks/usePost";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import Header from "@/components/Header";
import Form from "@/components/Form";
import PostItem from "@/components/posts/PostItem";
import CommentFeed from "@/components/posts/CommentFeed";

const PostView = () => {
  const router = useRouter();
  const onOpen = useLoginModal((state) => state.onOpen);

  const { postId } = router.query;

  const {
    data: currentUser,
    isLoading: isUserLoading,
  } = useCurrentUser();

  const {
    data: fetchedPost,
    isLoading: isPostLoading,
  } = usePost(postId as string);

  useEffect(() => {
    if (!isUserLoading && !currentUser) {
      onOpen();
    }
  }, [currentUser, isUserLoading, onOpen]);

  if (isUserLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-black">
          Please sign in to view this connection.
        </p>
      </div>
    );
  }

  if (isPostLoading || !fetchedPost) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    );
  }

  return (
    <>
      <Header showBackArrow label="Connection" />

      <PostItem data={fetchedPost} />

      <CommentFeed
        comments={fetchedPost.comments}
        postId={postId as string}
      />

      <Form
        postId={postId as string}
        isComment
        placeholder='Connect by answering a question that starts with "Yes", "No", or "M..." ("Maybe")...'
      />
    </>
  );
};

export default PostView;

/*import { useRouter } from "next/router";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";

import usePost from "@/hooks/usePost";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import Header from "@/components/Header";
import Form from "@/components/Form";
import PostItem from "@/components/posts/PostItem";
import CommentFeed from "@/components/posts/CommentFeed";

const PostView = () => {
  const router = useRouter();
  const onOpen = useLoginModal((state) => state.onOpen);

  const { postId } = router.query;

  const {
    data: currentUser,
    isLoading: isUserLoading,
  } = useCurrentUser();

  const {
    data: fetchedPost,
    isLoading: isPostLoading,
  } = usePost(postId as string);

  useEffect(() => {
    if (!isUserLoading && !currentUser) {
      onOpen();
    }
  }, [currentUser, isUserLoading, onOpen]);

  if (isUserLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex justify-center items-center h-full">
        <p className="text-black">
          Please sign in to view this connection.
        </p>
      </div>
    );
  }

  if (isPostLoading || !fetchedPost) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    );
  }

  return (
    <>
      <Header showBackArrow label="Connection" />

      <PostItem data={fetchedPost} />

      <CommentFeed comments={fetchedPost.comments} />

      <Form
        postId={postId as string}
        isComment
        placeholder='Connect by answering a question that starts with "Yes", "No", or "M..." ("Maybe")...'
      />
    </>
  );
};

export default PostView;*/

/*import { useRouter } from "next/router";
import { ClipLoader } from "react-spinners";

import usePost from "@/hooks/usePost";

import Header from "@/components/Header";
import Form from "@/components/Form";
import PostItem from "@/components/posts/PostItem";
import CommentFeed from "@/components/posts/CommentFeed";


const PostView = () => {
  const router = useRouter();
  const { postId } = router.query;

  const { data: fetchedPost, isLoading } = usePost(postId as string);

  if (isLoading || !fetchedPost) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    )
  }

  return ( 
    <>
      <Header showBackArrow label="Connection" />
      <PostItem data={fetchedPost} />
      <CommentFeed comments={fetchedPost?.comments} />
      <Form postId={postId as string} isComment placeholder='Connect by answering a question that starts with "Yes", "No", or "M..." ("Maybe")...' />
    </>
   );
}
 
export default PostView;*/