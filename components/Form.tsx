import axios from "axios";
import { upload } from "@vercel/blob/client";
import { useCallback, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { AiOutlinePaperClip } from "react-icons/ai";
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

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
  "image/heif",
  "image/avif",
  "image/bmp",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
];

const MAX_FILE_SIZE = 50 * 1024 * 1024;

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
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const onSelectFile = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];

      if (!file) return;

      if (isComment) {
        toast.error("Attachments are only available in posts");
        event.target.value = "";
        return;
      }

      if (
        !ALLOWED_FILE_TYPES.includes(file.type) ||
        (!file.type.startsWith("image/") &&
          !file.type.startsWith("video/"))
      ) {
        toast.error("Please select a supported photo or video");
        event.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error("The file must be 50 MB or smaller");
        event.target.value = "";
        return;
      }

      setSelectedFile(file);
    },
    [isComment]
  );

  const onSubmit = useCallback(async () => {
    const trimmedBody = body.trim();

    if (!trimmedBody) return;

    if (!isComment) {
      const questionMarkIndex = trimmedBody.lastIndexOf("?");

      if (questionMarkIndex === -1) {
        toast.error("Connect by asking question ending with a ?");
        return;
      }

      const textAfterQuestionMark = trimmedBody
        .slice(questionMarkIndex + 1)
        .trim();

      const isOnlyEmojiAfterQuestionMark =
        textAfterQuestionMark === "" ||
        /^[\p{Extended_Pictographic}\p{Emoji_Component}\s\uFE0F\u200D]*$/u.test(
          textAfterQuestionMark
        );

      if (!isOnlyEmojiAfterQuestionMark) {
        toast.error("Connect by asking question ending with a ?");
        return;
      }
    }

    if (
      isComment &&
      !/^(Yes\.?|No\.?|M(?:\.{3}|aybe\.?)?)/i.test(trimmedBody)
    ) {
      toast.error(
        "Connect by answering question starting with a Yes, No, or M.../ Maybe"
      );
      return;
    }

    try {
      setIsLoading(true);

      let image: string | null = null;

      if (selectedFile && !isComment) {
        const blob = await upload(selectedFile.name, selectedFile, {
          access: "public",
          handleUploadUrl: "/api/upload",
        });

        image = blob.url;
      }

      const url = isComment
        ? `/api/comments?postId=${postId}`
        : "/api/posts";

      const payload = isComment
        ? { body: trimmedBody }
        : { body: trimmedBody, image };

      await axios.post(url, payload);

      toast.success("Connection created");

      setBody("");
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      mutatePosts();
      mutatePost();
    } catch (error) {
      console.error("Post submission error:", error);
      toast.error("Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, [
    body,
    isComment,
    postId,
    selectedFile,
    mutatePosts,
    mutatePost,
  ]);

  if (!currentUser) return null;

  return (
    <div className="relative box-border min-h-[150px] border-b-[1px] border-neutral-800 p-5">
      <div className="flex flex-row gap-4">
        <div>
          <Avatar userId={currentUser.id} />
        </div>

        <div className="w-full">
          <textarea
            disabled={isLoading}
            onChange={(event) => setBody(event.target.value)}
            value={body}
            placeholder={placeholder}
            className="w-full resize-none bg-transparent text-lg text-black outline-none placeholder-neutral-500 disabled:opacity-80"
            rows={2}
          />
        </div>
      </div>

      <hr className="border-neutral-800" />

      <div className="absolute bottom-3 right-5 flex items-center gap-3">
        {!isComment && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept={ALLOWED_FILE_TYPES.join(",")}
              onChange={onSelectFile}
              disabled={isLoading}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              aria-label="Attach a photo or video"
              title="Attach a photo or video"
              className="text-neutral-500 transition hover:text-black disabled:opacity-50"
            >
              <AiOutlinePaperClip size={22} />
            </button>
          </>
        )}

        <Button
          disabled={isLoading || !body.trim()}
          onClick={onSubmit}
          label="Connect"
          secondary
        />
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