import CommentItem from "./CommentItem";

interface CommentFeedProps {
  comments?: Record<string, any>[];
  postId: string;
}

interface FlattenedComment {
  comment: Record<string, any>;
  depth: number;
}

const CommentFeed: React.FC<CommentFeedProps> = ({
  comments = [],
  postId,
}) => {
  const flattenedComments: FlattenedComment[] = [];

  const flattenComments = (
    commentList: Record<string, any>[],
    depth: number
  ) => {
    commentList.forEach((comment) => {
      flattenedComments.push({
        comment: {
          ...comment,
          postId,
        },
        depth,
      });

      if (comment.replies?.length) {
        flattenComments(comment.replies, depth + 1);
      }
    });
  };

  flattenComments(comments, 0);

  return (
    <>
      {flattenedComments.map(({ comment, depth }) => (
        <CommentItem
          key={comment.id}
          data={comment}
          depth={depth}
        />
      ))}
    </>
  );
};

export default CommentFeed;

/*import CommentItem from "./CommentItem";

interface CommentFeedProps {
  comments?: Record<string, any>[];
  postId: string;
}

const CommentFeed: React.FC<CommentFeedProps> = ({
  comments = [],
  postId,
}) => {
  return (
    <>
      {comments.map((comment: Record<string, any>) => (
        <CommentItem
          key={comment.id}
          data={{
            ...comment,
            postId,
          }}
        />
      ))}
    </>
  );
};

export default CommentFeed;*/

/*import CommentItem from './CommentItem';

interface CommentFeedProps {
  comments?: Record<string, any>[];
}

const CommentFeed: React.FC<CommentFeedProps> = ({ comments = [] }) => {
  return (
    <>
      {comments.map((comment: Record<string, any>,) => (
        <CommentItem key={comment.id} data={comment} />
      ))}
    </>
  );
};

export default CommentFeed;*/