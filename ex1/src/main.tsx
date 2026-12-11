import { StrictMode, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '../../ex0/src/App';
import { createFirebaseAuth } from '../../ex0/src/auth/firebase';
import type { AuthService } from '../../ex0/src/auth/service';
import { createPusherFeed } from '../../ex0/src/feed/pusher';
import { createUploadAction } from './media/pipeline';
import { MediaUpload } from './media/MediaUpload';

function Composer({ auth, insert }: { auth: AuthService; insert: (post: unknown) => void }) {
  const upload = useMemo(() => createUploadAction(auth.getToken, insert), [auth, insert]);
  return <MediaUpload upload={upload} />;
}
const container = document.getElementById('root');
if (!container) throw new Error('Application root #root is missing.');
const root = createRoot(container);
try {
  const auth = createFirebaseAuth(), feed = createPusherFeed();
  root.render(<StrictMode><App auth={auth} feed={feed} renderComposer={context => <Composer {...context} />} /></StrictMode>);
} catch {
  root.render(<main><h1>Cấu hình Lab06</h1><p role="alert">Cần cấu hình Firebase hợp lệ trong ex1/.env rồi khởi động lại.</p></main>);
}
