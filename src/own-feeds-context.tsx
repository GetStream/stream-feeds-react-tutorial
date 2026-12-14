import {
  Feed,
  useClientConnectedUser,
  useFeedsClient,
} from '@stream-io/feeds-react-sdk';
import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from 'react';

type OwnFeedsContextValue = {
  ownFeed: Feed | undefined;
  ownTimeline: Feed | undefined;
};

const OwnFeedsContext = createContext<OwnFeedsContextValue>({
  ownFeed: undefined,
  ownTimeline: undefined,
});

export const OwnFeedsContextProvider = ({ children }: PropsWithChildren) => {
  const [ownFeed, setOwnFeed] = useState<Feed>();
  const [ownTimeline, setOwnTimeline] = useState<Feed>();
  const client = useFeedsClient();
  const connectedUser = useClientConnectedUser();

  useEffect(() => {
    if (!connectedUser || !client) return;

    // React Strict Mode runs effects twice in development: ignore the result
    // of a cleaned-up run so the follow below is only sent once
    let cancelled = false;

    const feed = client.feed('user', connectedUser.id);
    setOwnFeed(feed);

    const timeline = client.feed('timeline', connectedUser.id);
    setOwnTimeline(timeline);

    Promise.all([
      feed.getOrCreate({ watch: true }),
      timeline.getOrCreate({ watch: true, limit: 10 }),
    ])
      .then(async () => {
        if (cancelled) return;
        // You typically create these relationships on your server-side, we do this here for simplicity
        const alreadyFollows = feed.currentState.own_follows?.find(
          (follow) => follow.source_feed.feed === timeline.feed,
        );
        if (!alreadyFollows) await timeline.follow(feed);
      })
      // The tutorial only logs failed requests, a real application should show them to the user
      .catch(console.error);

    return () => {
      cancelled = true;
      setOwnFeed(undefined);
      setOwnTimeline(undefined);
    };
  }, [connectedUser, client]);

  return (
    <OwnFeedsContext.Provider value={{ ownFeed, ownTimeline }}>
      {children}
    </OwnFeedsContext.Provider>
  );
};

export const useOwnFeedsContext = () => useContext(OwnFeedsContext);
