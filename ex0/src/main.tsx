import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { createFirebaseAuth } from './auth/firebase';
import { createPusherFeed } from './feed/pusher';

const container = document.getElementById('root');
if (!container) throw new Error('Application root #root is missing.');
const root = createRoot(container);
try {
  const auth = createFirebaseAuth();
  const feed = createPusherFeed();
  root.render(<StrictMode><App auth={auth} feed={feed} /></StrictMode>);
} catch {
  root.render(<main><h1>Cấu hình Lab06</h1><p role="alert">Cần cấu hình Firebase hợp lệ trong ex0/.env theo .env.example rồi khởi động lại.</p></main>);
}
