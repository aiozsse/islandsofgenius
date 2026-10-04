import { useRouter } from "next/router";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";

import useUser from "@/hooks/useUser";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import PostFeed from "@/components/posts/PostFeed";
import Header from "@/components/Header";
import UserBio from "@/components/users/UserBio";
import UserHero from "@/components/users/UserHero";

const UserView = () => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { userId } = router.query;

  const {
    data: currentUser,
    isLoading: isUserLoading,
  } = useCurrentUser();

  const {
    data: fetchedUser,
    isLoading: isProfileLoading,
  } = useUser(userId as string);

  useEffect(() => {
    if (!isUserLoading && !currentUser) {
      loginModal.onOpen();
    }
  }, [currentUser, isUserLoading]);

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
          Please sign in to view this island.
        </p>
      </div>
    );
  }

  if (isProfileLoading || !fetchedUser) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    );
  }

  return (
    <>
      <Header showBackArrow label={fetchedUser.name} />

      <UserHero userId={userId as string} />

      <div className="pt-16 md:pt-0">
        <UserBio userId={userId as string} />
      </div>

      <PostFeed userId={userId as string} />
    </>
  );
};

export default UserView;

/*import { useRouter } from "next/router";
import { useEffect } from "react";
import { ClipLoader } from "react-spinners";

import useUser from "@/hooks/useUser";
import useCurrentUser from "@/hooks/useCurrentUser";
import useLoginModal from "@/hooks/useLoginModal";

import PostFeed from "@/components/posts/PostFeed";
import Header from "@/components/Header";
import UserBio from "@/components/users/UserBio";
import UserHero from "@/components/users/UserHero";

const UserView = () => {
  const router = useRouter();
  const loginModal = useLoginModal();

  const { userId } = router.query;

  const {
    data: currentUser,
    isLoading: isUserLoading,
  } = useCurrentUser();

  const {
    data: fetchedUser,
    isLoading: isProfileLoading,
  } = useUser(userId as string);

  useEffect(() => {
    if (!isUserLoading && !currentUser) {
      loginModal.onOpen();
    }
  }, [currentUser, isUserLoading]);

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
          Please sign in to view this island.
        </p>
      </div>
    );
  }

  if (isProfileLoading || !fetchedUser) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    );
  }

  return (
    <>
      <Header showBackArrow label={fetchedUser.name} />

      <UserHero userId={userId as string} />

      <UserBio userId={userId as string} />

      <PostFeed userId={userId as string} />
    </>
  );
};

export default UserView;*/

/*import { useRouter } from "next/router";
import { ClipLoader } from "react-spinners";

import useUser from "@/hooks/useUser";

import PostFeed from "@/components/posts/PostFeed";
import Header from "@/components/Header";
import UserBio from "@/components/users/UserBio";
import UserHero from "@/components/users/UserHero";

const UserView = () => {
  const router = useRouter();
  const { userId } = router.query;

  const { data: fetchedUser, isLoading } = useUser(userId as string);

  if (isLoading || !fetchedUser) {
    return (
      <div className="flex justify-center items-center h-full">
        <ClipLoader color="lightblue" size={80} />
      </div>
    )
  }

  return (
    <>
      <Header showBackArrow label={fetchedUser?.name} />
      <UserHero userId={userId as string} />
      <UserBio userId={userId as string} />
      <PostFeed userId={userId as string} />
    </>
   );
}
 
export default UserView;*/