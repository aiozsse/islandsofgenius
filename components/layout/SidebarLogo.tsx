import { useRouter } from "next/router";
import { BsTwitter } from "react-icons/bs";

const SidebarLogo = () => {
  const router = useRouter();
  
  return (
    <div 
      onClick={() => router.push('/')}
      className="
        rounded-full 
        w-full
        p-4 
        flex
        flex-col
        items-center 
        justify-center 
        hover:bg-slate-300
        hover:bg-opacity-10
        cursor-pointer
    ">
      {/*<span className="text-2xl whitespace-nowrap">
        www.islandsofgeni.us 🏝️🧠
      </span>*/}

      {/*<BsTwitter size={28} color="black" />*/}
    </div>
  );
};

export default SidebarLogo;