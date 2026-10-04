import axios from "axios";

import { useCallback, useState } from "react";

import { toast } from "react-hot-toast";

import useCurrentUser from "@/hooks/useCurrentUser";

import usePosts from "@/hooks/usePosts";

import usePost from "@/hooks/usePost";

import Avatar from "./Avatar";

import Button from "./Button";

interface FormProps {
  placeholder: string;
  isComment?: boolean;
  postId?: string;
}

const Form: React.FC<FormProps> = ({
  placeholder,
  isComment,
  postId,
}) => {
  const { data: currentUser } = useCurrentUser();

  const { mutate: mutatePosts } = usePosts();

  const { mutate: mutatePost } = usePost(postId as string);

  const [body, setBody] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = useCallback(async () => {
    const trimmedBody = body.trim();

    if (!trimmedBody) {
      return;
    }

    if (!isComment) {
      const questionMarkIndex = trimmedBody.lastIndexOf("?");

      if (questionMarkIndex === -1) {
        toast.error(
          "Connect by asking question ending with a ?"
        );
        return;
      }

      const textAfterQuestionMark = trimmedBody
        .slice(questionMarkIndex + 1)
        .trim();

      const isOnlyEmojiAfterQuestionMark =
        textAfterQuestionMark.length === 0 ||
        Array.from(textAfterQuestionMark).every(
          (character) => {
            const codePoint =
              character.codePointAt(0);

            if (codePoint === undefined) {
              return false;
            }

            return (
              (codePoint >= 0x1f000 &&
                codePoint <= 0x1faff) ||
              (codePoint >= 0x2600 &&
                codePoint <= 0x27bf) ||
              (codePoint >= 0x2300 &&
                codePoint <= 0x23ff) ||
              (codePoint >= 0x2b00 &&
                codePoint <= 0x2bff) ||
              (codePoint >= 0xfe00 &&
                codePoint <= 0xfe0f) ||
              (codePoint >= 0x1f1e6 &&
                codePoint <= 0x1f1ff) ||
              codePoint === 0x200d ||
              codePoint === 0x20e3
            );
          }
        );

      if (!isOnlyEmojiAfterQuestionMark) {
        toast.error(
          "Connect by asking question ending with a ?"
        );
        return;
      }
    }

    if (
      isComment &&
      !/^(Yes\.?|No\.?|M(?:\.{3}|aybe\.?)?)/i.test(
        trimmedBody
      )
    ) {
      toast.error(
        "Connect by answering question starting with a Yes, No, or M.../ Maybe"
      );
      return;
    }

    try {
      setIsLoading(true);

      const url = isComment
        ? `/api/comments?postId=${postId}`
        : "/api/posts";

      await axios.post(url, { body: trimmedBody });

      toast.success("Connection created");

      setBody("");

      mutatePosts();

      mutatePost();
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, [
    body,
    mutatePosts,
    isComment,
    postId,
    mutatePost,
  ]);

  if (!currentUser) {
    return null;
  }

  return (
    <div
      className="
        relative
        box-border
        border-b-[1px]
        border-neutral-800
        p-5
        h-[150px]
      "
    >
      <div className="flex flex-row items-start gap-3 h-full">
        <div className="shrink-0">
          <Avatar userId={currentUser.id} />
        </div>

        <div className="relative w-full min-w-0 h-full">
          {/* Placeholder / Input */}
          <div className="relative w-full">
            {!body && (
              <div
                className={`
                  absolute
                  top-0
                  left-0
                  w-full
                  pointer-events-none
                  text-neutral-500
                  ${
                    isComment
                      ? "text-[14px] leading-5 md:text-[20px] md:leading-7"
                      : "text-[16px] leading-6 md:text-[20px] md:leading-7"
                  }
                `}
              >
                {placeholder}
              </div>
            )}

            <textarea
              disabled={isLoading}
              onChange={(event) =>
                setBody(event.target.value)
              }
              value={body}
              aria-label={placeholder}
              className={`
                disabled:opacity-80
                peer
                relative
                z-10
                resize-none
                block
                w-full
                min-w-0
                h-[60px]
                p-0
                m-0
                bg-transparent
                ring-0
                outline-none
                border-0
                text-black
                ${
                  isComment
                    ? "text-[14px] leading-5 md:text-[20px] md:leading-7"
                    : "text-[16px] leading-6 md:text-[20px] md:leading-7"
                }
              `}
              placeholder=""
            />

            <hr
              className="
                opacity-0
                peer-focus:opacity-100
                h-[1px]
                w-full
                border-neutral-800
                transition
              "
            />
          </div>

          {/* Connect button */}
          <div className="absolute bottom-0 right-0">
            <Button
              disabled={isLoading || !body.trim()}
              onClick={onSubmit}
              label="Connect"
              secondary
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Form;

/*import axios from 'axios';

import { useCallback, useState } from 'react';

import { toast } from 'react-hot-toast';

import useCurrentUser from '@/hooks/useCurrentUser';

import usePosts from '@/hooks/usePosts';

import usePost from '@/hooks/usePost';

import Avatar from './Avatar';

import Button from './Button';

interface FormProps {
  placeholder: string;
  isComment?: boolean;
  postId?: string;
}

const Form: React.FC<FormProps> = ({ placeholder, isComment, postId }) => {
  const { data: currentUser } = useCurrentUser();

  const { mutate: mutatePosts } = usePosts();

  const { mutate: mutatePost } = usePost(postId as string);

  const [body, setBody] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = useCallback(async () => {
    const trimmedBody = body.trim();

    if (!trimmedBody) {
      return;
    }

    if (!isComment && !trimmedBody.endsWith('?')) {
      toast.error('Connect by asking question ending with a ?');
      return;
    }

    if (
      isComment &&
      !/^(Yes\.?|No\.?|M(?:\.{3}|aybe\.?)?)/i.test(trimmedBody)
    ) {
      toast.error(
        'Connect by answering question starting with a Yes, No, or M.../ Maybe'
      );
      return;
    }

    try {
      setIsLoading(true);

      const url = isComment
        ? `/api/comments?postId=${postId}`
        : '/api/posts';

      await axios.post(url, { body: trimmedBody });

      toast.success('Connection created');

      setBody('');

      mutatePosts();

      mutatePost();
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }, [body, mutatePosts, isComment, postId, mutatePost]);

  if (!currentUser) {
    return null;
  }

  return (
    <div className="border-b-[1px] border-neutral-800 p-5">
      <div className="flex flex-row gap-3">
        <div>
          <Avatar userId={currentUser.id} />
        </div>

        <div className="w-full">
          <textarea
            disabled={isLoading}
            onChange={(event) => setBody(event.target.value)}
            value={body}
            className="
              disabled:opacity-80
              peer
              resize-none
              w-full
              min-w-0
              min-h-[100px]
              ring-0
              outline-none
              placeholder-neutral-500
              text-black
              text-[16px]
              md:text-[20px]
            "
            placeholder={placeholder}
          />

          <hr
            className="
              opacity-0
              peer-focus:opacity-100
              h-[1px]
              w-full
              border-neutral-800
              transition
            "
          />

          <div className="mt-2 flex flex-row justify-end">
            <Button
              disabled={isLoading || !body.trim()}
              onClick={onSubmit}
              label="Connect"
              secondary
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Form;*/

/*import axios from 'axios';

import { useCallback, useState } from 'react';

import { toast } from 'react-hot-toast';

import useCurrentUser from '@/hooks/useCurrentUser';
import usePosts from '@/hooks/usePosts';
import usePost from '@/hooks/usePost';

import Avatar from './Avatar';
import Button from './Button';

interface FormProps {
  placeholder: string;
  isComment?: boolean;
  postId?: string;
}

const Form: React.FC<FormProps> = ({ placeholder, isComment, postId }) => {
  const { data: currentUser } = useCurrentUser();

  const { mutate: mutatePosts } = usePosts();

  const { mutate: mutatePost } = usePost(postId as string);

  const [body, setBody] = useState('');

  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = useCallback(async () => {
    const trimmedBody = body.trim();

    if (!trimmedBody) {
      return;
    }

    if (!isComment && !trimmedBody.endsWith('?')) {
      toast.error('Connect by asking question ending with a ?');
      return;
    }

    if (
      isComment &&
      !/^(Yes\.?|No\.?|M(?:\.{3}|aybe\.?)?)/i.test(trimmedBody)
    ) {
      toast.error(
        'Connect by answering question starting with a Yes, No, or M.../ Maybe'
      );
      return;
    }

    try {
      setIsLoading(true);

      const url = isComment
        ? `/api/comments?postId=${postId}`
        : '/api/posts';

      await axios.post(url, { body: trimmedBody });

      toast.success('Connection created');

      setBody('');

      mutatePosts();
      mutatePost();
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }, [body, mutatePosts, isComment, postId, mutatePost]);

  if (!currentUser) {
    return null;
  }

  return (
    <div className="border-b-[1px] border-neutral-800 px-5 py-2">
      <div className="flex flex-row gap-4">
        <div>
          <Avatar userId={currentUser.id} />
        </div>

        <div className="w-full">
          <textarea
            disabled={isLoading}
            onChange={(event) => setBody(event.target.value)}
            value={body}
            className="
              disabled:opacity-80
              peer
              resize-none
              mt-3
              w-full
              min-w-0
              min-h-[120px]
              ring-0
              outline-none
              placeholder-neutral-500
              text-black
              text-[20px]
            "
            placeholder={placeholder}
          />

          <hr
            className="
              opacity-0
              peer-focus:opacity-100
              h-[1px]
              w-full
              border-neutral-800
              transition
            "
          />

          <div className="mt-4 flex flex-row justify-end">
            <Button
              disabled={isLoading || !body.trim()}
              onClick={onSubmit}
              label="Connect"
              secondary
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Form;*/

/*import axios from 'axios';
import { useCallback, useState } from 'react';
import { toast } from 'react-hot-toast';

import useLoginModal from '@/hooks/useLoginModal';
import useRegisterModal from '@/hooks/useRegisterModal';
import useCurrentUser from '@/hooks/useCurrentUser';
import usePosts from '@/hooks/usePosts';
import usePost from '@/hooks/usePost';

import Avatar from './Avatar';
import Button from './Button';

interface FormProps {
  placeholder: string;
  isComment?: boolean;
  postId?: string;
}

const Form: React.FC<FormProps> = ({ placeholder, isComment, postId }) => {
  const registerModal = useRegisterModal();
  const loginModal = useLoginModal();

  const { data: currentUser } = useCurrentUser();
  const { mutate: mutatePosts } = usePosts();
  const { mutate: mutatePost } = usePost(postId as string);

  const [body, setBody] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = useCallback(async () => {
    if (!isComment && !body.trim().endsWith('?')) {
      toast.error('Please end your question with a question mark (?)');
      return;
    }

    try {
      setIsLoading(true);

      const url = isComment
        ? `/api/comments?postId=${postId}`
        : '/api/posts';

      await axios.post(url, { body });

      toast.success('Post created');
      setBody('');
      mutatePosts();
      mutatePost();
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }, [body, mutatePosts, isComment, postId, mutatePost]);

  return (
    <div className="border-b-[1px] border-neutral-800 px-5 py-2">
      {currentUser ? (
        <div className="flex flex-row gap-4">
          <div>
            <Avatar userId={currentUser?.id} />
          </div>

          <div className="w-full">
            <textarea
              disabled={isLoading}
              onChange={(event) => setBody(event.target.value)}
              value={body}
              className="
                disabled:opacity-80
                peer
                resize-none 
                mt-3 
                w-full 
                ring-0 
                outline-none 
                text-[20px] 
                placeholder-neutral-500 
                text-black
              "
              placeholder={placeholder}
            />

            <hr
              className="
                opacity-0 
                peer-focus:opacity-100 
                h-[1px] 
                w-full 
                border-neutral-800 
                transition
              "
            />

            <div className="mt-4 flex flex-row justify-end">
              <Button
                disabled={isLoading || !body}
                onClick={onSubmit}
                label="Connect"
                secondary
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="py-8">
          <h1 className="text-black text-2xl text-center mb-4 font-bold">
            Welcome to www.islandsofgeni.us
          </h1>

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
      )}
    </div>
  );
};

export default Form;*/

/*import axios from 'axios';
import { useCallback, useState } from 'react';
import { toast } from 'react-hot-toast';

import useLoginModal from '@/hooks/useLoginModal';
import useRegisterModal from '@/hooks/useRegisterModal';
import useCurrentUser from '@/hooks/useCurrentUser';
import usePosts from '@/hooks/usePosts';
import usePost from '@/hooks/usePost';

import Avatar from './Avatar';
import Button from './Button';

interface FormProps {
  placeholder: string;
  isComment?: boolean;
  postId?: string;
}

const Form: React.FC<FormProps> = ({ placeholder, isComment, postId }) => {
  const registerModal = useRegisterModal();
  const loginModal = useLoginModal();

  const { data: currentUser } = useCurrentUser();
  const { mutate: mutatePosts } = usePosts();
  const { mutate: mutatePost } = usePost(postId as string);

  const [body, setBody] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = useCallback(async () => {
    try {
      setIsLoading(true);

      const url = isComment ? `/api/comments?postId=${postId}` : '/api/posts';

      await axios.post(url, { body });

      toast.success('Post created');
      setBody('');
      mutatePosts();
      mutatePost();
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setIsLoading(false);
    }
  }, [body, mutatePosts, isComment, postId, mutatePost]);

  return (
    <div className="border-b-[1px] border-neutral-800 px-5 py-2">
      {currentUser ? (
        <div className="flex flex-row gap-4">
          <div>
            <Avatar userId={currentUser?.id} />
          </div>
          <div className="w-full">
            <textarea
              disabled={isLoading}
              onChange={(event) => setBody(event.target.value)}
              value={body}
              className="
                disabled:opacity-80
                peer
                resize-none 
                mt-3 
                w-full 
                ring-0 
                outline-none 
                text-[20px] 
                placeholder-neutral-500 
                text-black
              "
              placeholder={placeholder}>
            </textarea>
            <hr 
              className="
                opacity-0 
                peer-focus:opacity-100 
                h-[1px] 
                w-full 
                border-neutral-800 
                transition"
            />
            <div className="mt-4 flex flex-row justify-end">
              <Button disabled={isLoading || !body} onClick={onSubmit} label="Connect" secondary/>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-8">
          <h1 className="text-black text-2xl text-center mb-4 font-bold">Welcome to www.islandsofgeni.us</h1>
          <div className="flex flex-row items-center justify-center gap-4">
            <Button label="Login" onClick={loginModal.onOpen} secondary/>
            <Button label="Register" onClick={registerModal.onOpen} secondary />
          </div>
        </div>
      )}
    </div>
  );
};

export default Form;*/