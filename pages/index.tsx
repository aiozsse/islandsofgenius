import { useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";

import PostFeed from "@/components/posts/PostFeed";
import Header from "@/components/Header";
import Form from "@/components/Form";
import FeaturedVideo from "@/components/FeaturedVideo";
import Welcome from "@/components/Welcome";
import SearchBar from "@/components/SearchBar";
import useCurrentUser from "@/hooks/useCurrentUser";

export default function Home() {
  const router = useRouter();

  const { data: currentUser } = useCurrentUser();

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const { postId } = router.query;

    if (!postId || typeof postId !== "string") {
      return;
    }

    const scrollToPost = () => {
      const postElement = document.getElementById(
        `post-${postId}`
      );

      if (postElement) {
        postElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        return true;
      }

      return false;
    };

    const timeout = setTimeout(() => {
      scrollToPost();
    }, 300);

    return () => clearTimeout(timeout);
  }, [router.isReady, router.query.postId]);

  return (
    <>
      <Head>
        <title>www.islandsofgeni.us</title>

        <meta
          name="description"
          content="An independent and private savant syndrome social media platform"
        />

        <meta
          property="og:title"
          content="🏝️🧠 www.islandsofgeni.us"
        />

        <meta
          property="og:description"
          content="An independent and private savant syndrome social media platform"
        />

        <meta
          property="og:type"
          content="website"
        />

        <meta
          property="og:url"
          content="https://www.islandsofgeni.us"
        />

        <link
          rel="canonical"
          href="https://www.islandsofgeni.us"
        />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "www.islandsofgeni.us",
              alternateName: "Islands of Genius",
              url: "https://www.islandsofgeni.us",
              description:
                "An independent and private savant syndrome social media platform",
              keywords: [
                "islands of genius",
                "savant",
                "savant syndrome",
                "savant syndrome social media",
                "savant syndrome social media platform",
              ],
            }),
          }}
        />

        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E"
        />
      </Head>

      <Header label="www.islandsofgeni.us 🏝️🧠" />

      {currentUser && <SearchBar />}

      <FeaturedVideo />
      <Welcome />
      <Form placeholder='Connect by asking a question that ends with "?"...' />
      <PostFeed />
    </>
  );
}

/*import Head from 'next/head';
import PostFeed from "@/components/posts/PostFeed"
import Header from "@/components/Header"
import Form from "@/components/Form"
import FeaturedVideo from "@/components/FeaturedVideo"
import Welcome from "@/components/Welcome";
import SearchBar from "@/components/SearchBar";

export default function Home() {
  return (
    <>
      <Head>
        <title>🏝️🧠 www.islandsofgeni.us</title>
        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E"
        />
      </Head>
      <Header label="www.islandsofgeni.us 🏝️🧠"/>
      <SearchBar />
      <FeaturedVideo />
      <Welcome />
      <Form placeholder='Connect by asking a question that ends with "?"...' />
      <PostFeed />
    </>
  )
}*/
