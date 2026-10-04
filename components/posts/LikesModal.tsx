import axios from "axios";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { AiOutlineClose } from "react-icons/ai";

import Avatar from "../Avatar";

interface LikeUser {
  id: string;
  name?: string | null;
  username?: string | null;
  image?: string | null;
  profileImage?: string | null;
}

interface LikesModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId?: string;
  commentId?: string;
}

const LikesModal: React.FC<LikesModalProps> = ({
  isOpen,
  onClose,
  postId,
  commentId,
}) => {
  const router = useRouter();

  const [users, setUsers] = useState<LikeUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const fetchUsers = async () => {
      try {
        setIsLoading(true);

        const params = postId
          ? `postId=${postId}`
          : `commentId=${commentId}`;

        const response = await axios.get(
          `/api/likes?${params}`
        );

        setUsers(response.data.users || []);
      } catch (error) {
        console.log(error);
        setUsers([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [isOpen, postId, commentId]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const goToUser = (userId: string) => {
    onClose();
    router.push(`/users/${userId}`);
  };

  return (
    <div
      className="
        fixed
        inset-0
        z-50
        flex
        items-center
        justify-center
        bg-black/50
        p-4
      "
      onClick={onClose}
    >
      <div
        className="
          w-full
          max-w-md
          max-h-[80vh]
          overflow-hidden
          rounded-xl
          border
          border-black
          bg-white
        "
        onClick={(event) =>
          event.stopPropagation()
        }
      >
        <div
          className="
            relative
            flex
            items-center
            justify-center
            border-b
            border-neutral-800
            p-4
          "
        >
          <h2 className="text-black text-xl">
            Likes
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="
              absolute
              right-4
              text-black
              cursor-pointer
              transition
              hover:opacity-60
            "
          >
            <AiOutlineClose size={24} />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto">
          {isLoading ? (
            <div className="p-5 text-center text-neutral-500">
              Loading...
            </div>
          ) : users.length === 0 ? (
            <div className="p-5 text-center text-neutral-500">
              No likes yet.
            </div>
          ) : (
            users.map((user) => (
              <button
                key={user.id}
                type="button"
                onClick={() =>
                  goToUser(user.id)
                }
                className="
                  flex
                  w-full
                  flex-row
                  items-center
                  gap-4
                  border-b
                  border-neutral-800
                  p-4
                  text-left
                  cursor-pointer
                  transition
                  hover:bg-neutral-100
                "
              >
                <div className="shrink-0">
                  <Avatar userId={user.id} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-black text-sm">
                    {user.name}
                  </p>

                  <p className="text-neutral-500 text-sm break-words">
                    @{user.username}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LikesModal;