import {
  type ActivityResponse,
  useFeedsClient,
} from '@stream-io/feeds-react-sdk';
import { useCallback } from 'react';

export const ToggleReaction = ({
  activity,
}: {
  activity: ActivityResponse;
}) => {
  const client = useFeedsClient();

  const toggleReaction = useCallback(async () => {
    try {
      if (activity.own_reactions.length > 0) {
        await client?.deleteActivityReaction({
          activity_id: activity.id,
          type: 'like',
        });
      } else {
        await client?.addActivityReaction({
          activity_id: activity.id,
          type: 'like',
        });
      }
    } catch (error) {
      console.error(error);
    }
  }, [client, activity.id, activity.own_reactions]);

  return (
    <button
      type="button"
      className={`btn ${activity.own_reactions.length > 0 ? 'bg-primary' : ''}`}
      onClick={toggleReaction}
    >
      ❤️&nbsp;
      {activity.reaction_groups['like']?.count ?? 0}
    </button>
  );
};
