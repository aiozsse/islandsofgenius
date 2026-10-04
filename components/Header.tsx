import { useRouter } from "next/router";
import { useCallback } from "react";
import { BiArrowBack } from "react-icons/bi";

interface HeaderProps {
  showBackArrow?: boolean;
  label: string;
}

const Header: React.FC<HeaderProps> = ({ showBackArrow, label }) => {
  const router = useRouter();

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <div className="relative border-b-[1px] border-neutral-800 p-4">
      {showBackArrow && (
        <BiArrowBack
          onClick={handleBack}
          color="black"
          size={20}
          className="
            absolute
            left-5
            top-1/2
            -translate-y-1/2
            cursor-pointer
            hover:opacity-70
            transition
          "
        />
      )}

      <div className="text-center">
        <h1 className="text-black text-2xl text-center">
          {label}
        </h1>

        {label === "www.islandsofgeni.us 🏝️🧠" && (
          <p className="text-black text-xs text-center mt-1">
            An independent and private savant syndrome social media platform
          </p>
        )}
      </div>
    </div>
  );
};

export default Header;

/*import { useRouter } from "next/router";
import { useCallback } from "react";
import { BiArrowBack } from "react-icons/bi";

interface HeaderProps {
  showBackArrow?: boolean;
  label: string;
}

const Header: React.FC<HeaderProps> = ({showBackArrow, label }) => {
  const router = useRouter();

  const handleBack = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <div className="relative border-b-[1px] border-neutral-800 p-5">
        {showBackArrow && (
          <BiArrowBack 
            onClick={handleBack} 
            color="black" 
            size={20} 
            className="
              absolute
              left-5
              top-1/2
              -translate-y-1/2
              cursor-pointer 
              hover:opacity-70 
              transition
          "/>
        )}
        <h1 className="text-black text-xl font-semibold text-center">
          {label}
        </h1>
      </div>
  );
}

export default Header;*/