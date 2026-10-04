import Image from 'next/image';

const FeaturedVideo = () => {
  return (
    <div className="border-b-[1px] border-neutral-800 p-5">
      <div className="relative w-full overflow-hidden rounded-xl aspect-video lg:aspect-auto lg:h-[310px]">
        <Image
          src="/images/photo.jpeg"
          alt="Photo"
          fill
          className="object-cover"
          priority
        />
      </div>
    </div>
  );
};

export default FeaturedVideo;

/*const FeaturedVideo = () => {
  return (
    <div className="border-b-[1px] border-neutral-800 p-5">
      <div className="relative w-full overflow-hidden rounded-xl aspect-video lg:aspect-auto lg:h-[310px]">
        <iframe
          src="https://www.youtube.com/embed/z-geL_Wnv20"
          className="absolute inset-0 w-full h-full"
          style={{
            border: "none",
          }}
          allow="autoplay; fullscreen"
          allowFullScreen
          title="Featured YouTube Video"
        />
      </div>
    </div>
  );
};

export default FeaturedVideo;*/

/*const FeaturedVideo = () => {
  return (
    <div className="border-b-[1px] border-neutral-800 p-5">
      <div className="relative w-full overflow-hidden rounded-xl">
        <iframe
          src="https://www.tiktok.com/player/v1/7504063279271005470?autoplay=0&muted=0&controls=1&volume_control=1"
          className="w-full"
          style={{
            height: "700px",
            border: "none",
          }}
          allow="autoplay; fullscreen"
          allowFullScreen
          title="Featured TikTok Video"
        />
      </div>
    </div>
  );
};

export default FeaturedVideo;*/

/*const FeaturedVideo = () => {
  return (
    <div className="border-b-[1px] border-neutral-800 p-5">
      <div className="relative w-full overflow-hidden rounded-xl">
        <iframe
          src="https://www.tiktok.com/player/v1/7504063279271005470"
          className="w-full"
          style={{
            height: "700px",
            border: "none",
          }}
          allow="autoplay; fullscreen"
          allowFullScreen
          title="Featured TikTok Video"
        />
      </div>
    </div>
  );
};

export default FeaturedVideo;*/
