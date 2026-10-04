import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";

import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import Avatar from "@/components/Avatar";

interface UserResult {
  id: string;
  name?: string | null;
  username?: string | null;
  image?: string | null;
  profileImage?: string | null;
}

interface PostResult {
  id: string;
  body: string;
  createdAt: string;
  user: UserResult;
}

interface CommentResult {
  id: string;
  body: string;
  createdAt: string;
  user: UserResult;
  post: {
    id: string;
    body: string;
  };
}

interface ReplyResult {
  id: string;
  body: string;
  createdAt: string;
  user: UserResult;
  post: {
    id: string;
    body: string;
  };
  parent?: {
    id: string;
    body: string;
    user: {
      id: string;
      name?: string | null;
      username?: string | null;
    };
  } | null;
}

const Search = () => {
  const router = useRouter();

  const { q } = router.query;

  const query = typeof q === "string" ? q : "";

  const [users, setUsers] = useState<UserResult[]>([]);
  const [posts, setPosts] = useState<PostResult[]>([]);
  const [comments, setComments] = useState<CommentResult[]>([]);
  const [replies, setReplies] = useState<ReplyResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!router.isReady || !query.trim()) {
      setUsers([]);
      setPosts([]);
      setComments([]);
      setReplies([]);
      return;
    }

    const fetchResults = async () => {
      try {
        setIsLoading(true);

        const response = await axios.get(
          `/api/search?q=${encodeURIComponent(query)}`
        );

        setUsers(response.data.users || []);
        setPosts(response.data.posts || []);
        setComments(response.data.comments || []);
        setReplies(response.data.replies || []);
      } catch (error) {
        console.log(error);
        setUsers([]);
        setPosts([]);
        setComments([]);
        setReplies([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [router.isReady, query]);

  const goToUser = (userId: string) => {
    router.push(`/users/${userId}`);
  };

  const goToPost = (postId: string) => {
    router.push(`/posts/${postId}`);
  };

  return (
    <>
      <Head>
        <title>Search | www.islandsofgeni.us</title>
      </Head>

      <Header label="Search" />

      <SearchBar />

      <div className="p-5">
        {!query ? (
          <p className="text-neutral-500">
            Search for users, posts, comments, or replies...
          </p>
        ) : isLoading ? (
          <p className="text-neutral-500">
            Searching...
          </p>
        ) : (
          users.length === 0 &&
          posts.length === 0 &&
          comments.length === 0 &&
          replies.length === 0
        ) ? (
          <p className="text-neutral-500">
            No results found for &quot;{query}&quot;.
          </p>
        ) : (
          <div className="flex flex-col">
            {users.length > 0 && (
              <div>
                <h2 className="text-black text-xl mb-4">
                  Users
                </h2>

                <div className="flex flex-col">
                  {users.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => goToUser(user.id)}
                      className="
                        flex
                        flex-row
                        items-center
                        gap-4
                        w-full
                        text-left
                        border-b-[1px]
                        border-neutral-800
                        py-4
                        cursor-pointer
                        transition
                        hover:bg-neutral-100
                      "
                    >
                      <div className="shrink-0">
                        <Avatar userId={user.id} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-black">
                          {user.name}
                        </p>

                        <p className="text-neutral-500 break-words">
                          @{user.username}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {posts.length > 0 && (
              <div className="mt-6">
                <h2 className="text-black text-xl mb-4">
                  Posts
                </h2>

                <div className="flex flex-col">
                  {posts.map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => goToPost(post.id)}
                      className="
                        w-full
                        text-left
                        border-b-[1px]
                        border-neutral-800
                        py-4
                        cursor-pointer
                        transition
                        hover:bg-neutral-100
                      "
                    >
                      <div className="flex flex-row items-start gap-4">
                        <div className="shrink-0">
                          <Avatar userId={post.user.id} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-black">
                            {post.user.name}
                          </p>

                          <p className="text-neutral-500 break-words">
                            @{post.user.username}
                          </p>

                          <p className="text-black mt-2 break-words">
                            {post.body}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {comments.length > 0 && (
              <div className="mt-6">
                <h2 className="text-black text-xl mb-4">
                  Comments
                </h2>

                <div className="flex flex-col">
                  {comments.map((comment) => (
                    <button
                      key={comment.id}
                      type="button"
                      onClick={() => goToPost(comment.post.id)}
                      className="
                        w-full
                        text-left
                        border-b-[1px]
                        border-neutral-800
                        py-4
                        cursor-pointer
                        transition
                        hover:bg-neutral-100
                      "
                    >
                      <div className="flex flex-row items-start gap-4">
                        <div className="shrink-0">
                          <Avatar userId={comment.user.id} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-black">
                            {comment.user.name}
                          </p>

                          <p className="text-neutral-500 break-words">
                            @{comment.user.username}
                          </p>

                          <p className="text-black mt-2 break-words">
                            {comment.body}
                          </p>

                          <p className="text-neutral-500 mt-2 break-words">
                            On: {comment.post.body}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {replies.length > 0 && (
              <div className="mt-6">
                <h2 className="text-black text-xl mb-4">
                  Replies
                </h2>

                <div className="flex flex-col">
                  {replies.map((reply) => (
                    <button
                      key={reply.id}
                      type="button"
                      onClick={() => goToPost(reply.post.id)}
                      className="
                        w-full
                        text-left
                        border-b-[1px]
                        border-neutral-800
                        py-4
                        cursor-pointer
                        transition
                        hover:bg-neutral-100
                      "
                    >
                      <div className="flex flex-row items-start gap-4">
                        <div className="shrink-0">
                          <Avatar userId={reply.user.id} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-black">
                            {reply.user.name}
                          </p>

                          <p className="text-neutral-500 break-words">
                            @{reply.user.username}
                          </p>

                          <p className="text-black mt-2 break-words">
                            {reply.body}
                          </p>

                          {reply.parent?.user && (
                            <p className="text-neutral-500 mt-2 break-words">
                              Reply to {reply.parent.user.name}:{" "}
                              {reply.parent.body}
                            </p>
                          )}

                          <p className="text-neutral-500 mt-2 break-words">
                            On: {reply.post.body}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default Search;

/*import Head from "next/head";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import axios from "axios";

import Header from "@/components/Header";
import SearchBar from "@/components/SearchBar";
import Avatar from "@/components/Avatar";

interface UserResult {
  id: string;
  name?: string | null;
  username?: string | null;
  image?: string | null;
  profileImage?: string | null;
}

interface PostResult {
  id: string;
  body: string;
  createdAt: string;
  user: UserResult;
}

const Search = () => {
  const router = useRouter();

  const { q } = router.query;

  const query = typeof q === "string" ? q : "";

  const [users, setUsers] = useState<UserResult[]>([]);
  const [posts, setPosts] = useState<PostResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!router.isReady || !query.trim()) {
      setUsers([]);
      setPosts([]);
      return;
    }

    const fetchResults = async () => {
      try {
        setIsLoading(true);

        const response = await axios.get(
          `/api/search?q=${encodeURIComponent(query)}`
        );

        setUsers(response.data.users || []);
        setPosts(response.data.posts || []);
      } catch (error) {
        console.log(error);
        setUsers([]);
        setPosts([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [router.isReady, query]);

  const goToUser = (userId: string) => {
    router.push(`/users/${userId}`);
  };

  const goToPost = (postId: string) => {
    router.push(`/posts/${postId}`);
  };

  return (
    <>
      <Head>
        <title>Search | www.islandsofgeni.us</title>
      </Head>

      <Header label="Search" />

      <SearchBar />

      <div className="p-5">
        {!query ? (
          <p className="text-neutral-500">
            Search for users or posts...
          </p>
        ) : isLoading ? (
          <p className="text-neutral-500">
            Searching...
          </p>
        ) : users.length === 0 && posts.length === 0 ? (
          <p className="text-neutral-500">
            No results found for &quot;{query}&quot;.
          </p>
        ) : (
          <div className="flex flex-col">
            {users.length > 0 && (
              <div>
                <h2 className="text-black text-xl mb-4">
                  Users
                </h2>

                <div className="flex flex-col">
                  {users.map((user) => (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => goToUser(user.id)}
                      className="
                        flex
                        flex-row
                        items-center
                        gap-4
                        w-full
                        text-left
                        border-b-[1px]
                        border-neutral-800
                        py-4
                        cursor-pointer
                        transition
                        hover:bg-neutral-100
                      "
                    >
                      <div className="shrink-0">
                        <Avatar userId={user.id} />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-black">
                          {user.name}
                        </p>

                        <p className="text-neutral-500 break-words">
                          @{user.username}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {posts.length > 0 && (
              <div className="mt-6">
                <h2 className="text-black text-xl mb-4">
                  Posts
                </h2>

                <div className="flex flex-col">
                  {posts.map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => goToPost(post.id)}
                      className="
                        w-full
                        text-left
                        border-b-[1px]
                        border-neutral-800
                        py-4
                        cursor-pointer
                        transition
                        hover:bg-neutral-100
                      "
                    >
                      <div className="flex flex-row items-start gap-4">
                        <div className="shrink-0">
                          <Avatar userId={post.user.id} />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-black">
                            {post.user.name}
                          </p>

                          <p className="text-neutral-500 break-words">
                            @{post.user.username}
                          </p>

                          <p className="text-black mt-2 break-words">
                            {post.body}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default Search;*/

/*import Header from "@/components/Header";

const Search = () => {
  return ( 
    <>
      <Header label="Search" />
    </>
   );
}
 
export default Search;*/