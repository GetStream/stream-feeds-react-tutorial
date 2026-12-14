import {
  type ActivityResponse,
  useFeedsClient,
} from '@stream-io/feeds-react-sdk';
import { useState, useCallback } from 'react';

export const CommentComposer = ({
  activity,
}: {
  activity: ActivityResponse;
}) => {
  const client = useFeedsClient();
  const [commentDraft, setCommentDraft] = useState('');

  const addComment = useCallback(async () => {
    try {
      await client?.addComment({
        object_id: activity.id,
        object_type: 'activity',
        comment: commentDraft,
      });
      setCommentDraft('');
    } catch (error) {
      console.error(error);
    }
  }, [client, activity.id, commentDraft]);

  return (
    <div className="w-full flex flex-row gap-2">
      <input
        className="input w-full"
        placeholder="Post your reply"
        value={commentDraft}
        onChange={(e) => setCommentDraft(e.target.value)}
      />
      <button
        className="btn btn-primary"
        onClick={addComment}
        disabled={!commentDraft.trim()}
      >
        Reply
      </button>
    </div>
  );
};
