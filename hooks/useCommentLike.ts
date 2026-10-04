import axios from "axios";
import { useCallback, useMemo } from "react";
import { toast } from "react-hot-toast";

import useCurrentUser from "./useCurrentUser";
import useLoginModal from "./useLoginModal";
import usePost from "./usePost";

const useCommentLike = ({
  commentId,
  postId,
}: {
  commentId: string;
  postId: string;
}) => {
  const { data: currentUser } = useCurrentUser();
  const { data: fetchedPost, mutate: mutateFetchedPost } = usePost(postId);

  const loginModal = useLoginModal();

  const comment = useMemo(() => {
    const findComment = (comments: any[]): any => {
      for (const comment of comments) {
        if (comment.id === commentId) {
          return comment;
        }

        if (comment.replies?.length) {
          const found = findComment(comment.replies);

          if (found) {
            return found;
          }
        }
      }

      return null;
    };

    return findComment(fetchedPost?.comments || []);
  }, [fetchedPost, commentId]);

  const hasLiked = useMemo(() => {
    const list = comment?.likedIds || [];

    return list.includes(currentUser?.id);
  }, [comment, currentUser]);

  const toggleLike = useCallback(async () => {
    if (!currentUser) {
      return loginModal.onOpen();
    }

    try {
      let request;

      if (hasLiked) {
        request = () =>
          axios.delete(`/api/comments/${commentId}/like`);
      } else {
        request = () =>
          axios.post(`/api/comments/${commentId}/like`);
      }

      await request();

      mutateFetchedPost();

      toast.success("Success");
    } catch (error) {
      toast.error("Error");
    }
  }, [
    currentUser,
    hasLiked,
    commentId,
    mutateFetchedPost,
    loginModal,
  ]);

  return {
    hasLiked,
    toggleLike,
  };
};

export default useCommentLike;