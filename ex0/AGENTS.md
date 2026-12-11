# ex0 web rules

Root rules apply. ex1 reuses this App/auth/feed, so exported contracts affect both clients.

- Run `npm.cmd run typecheck -w ex0`, `npm.cmd test -w ex0`, `npm.cmd run build -w ex0` from root for web changes. Also typecheck ex1 when shared exports change.
- Keep AuthService/FeedServices stable, unsubscribe/abort on cleanup and use functional updates for realtime deltas. Do not add socket-driven full-feed reloads.
- Native dialog focus, visible labels, field errors and keyboard dismissal are required behavior. Use accessible role/label tests; fixture auth is not real OAuth verification.
- Public Firebase/Pusher values belong in ignored local .env. Never import API storage/admin/AI modules into browser source.
