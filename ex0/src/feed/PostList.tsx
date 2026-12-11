import { useState } from 'react';
import type { Post } from './schema';

function PostCard({ post }: { post: Post }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  return <article className="post-card" aria-label={`Bài đăng của ${post.username}`}>
    <header><strong>{post.username}</strong><time dateTime={post.createdAt}>
      {new Date(post.createdAt).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}</time></header>
    <img src={post.mediaUrl} alt={`Ảnh do ${post.username} chia sẻ`} loading="lazy" />
    <p>{post.caption}</p>
    <footer><button type="button" aria-label={`Thích bài ${post._id}`} aria-pressed={liked}
      onClick={() => setLiked(value => !value)}>{liked ? 'Đã thích' : 'Thích'}</button>
      <button type="button" aria-label={`Lưu bài ${post._id}`} aria-pressed={saved}
        onClick={() => setSaved(value => !value)}>{saved ? 'Đã lưu' : 'Lưu'}</button>
      <small>Lựa chọn lưu trên trang hiện tại.</small></footer>
  </article>;
}

export function PostList({ posts }: { posts: readonly Post[] }) {
  return <section aria-label="Bảng tin" className="feed">
    <h2>Bảng tin mới nhất</h2>
    {posts.length ? posts.map(post => <PostCard key={post._id} post={post} />)
      : <p>Chưa có bài đăng. Hãy chia sẻ góc nhìn đầu tiên.</p>}
  </section>;
}
