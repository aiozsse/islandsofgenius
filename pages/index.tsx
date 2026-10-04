import { useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";

import PostFeed from "@/components/posts/PostFeed";
import Header from "@/components/Header";
import Form from "@/components/Form";
import FeaturedVideo from "@/components/FeaturedVideo";
import Welcome from "@/components/Welcome";
import SearchBar from "@/components/SearchBar";

export default function Home() {
  const router = useRouter();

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
        <title>🏝️🧠 www.islandsofgeni.us</title>
        <link
          rel="icon"
          type="image/svg+xml"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3C/svg%3E"
        />
      </Head>

      <Header label="www.islandsofgeni.us 🏝️🧠" />
      <SearchBar />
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
