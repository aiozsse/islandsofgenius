import useLoginModal from "@/hooks/useLoginModal";
import useRegisterModal from "@/hooks/useRegisterModal";
import useCurrentUser from "@/hooks/useCurrentUser";

import Button from "./Button";

const Welcome = () => {
  const registerModal = useRegisterModal();
  const loginModal = useLoginModal();

  const { data: currentUser, isLoading } = useCurrentUser();

  if (isLoading || currentUser) {
    return null;
  }

  return (
    <div className="border-b-[1px] border-neutral-800 px-5 py-2">
      <div className="py-8">
        <div className="flex flex-row items-center justify-center gap-4">
          <Button
            label="Login"
            onClick={loginModal.onOpen}
            secondary
          />

          <Button
            label="Register"
            onClick={registerModal.onOpen}
            secondary
          />
        </div>
      </div>
    </div>
  );
};

export default Welcome;