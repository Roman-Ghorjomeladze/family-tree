import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import MDEditor from '@uiw/react-md-editor';
import rehypeSanitize from 'rehype-sanitize';
import { ThumbsUp, ThumbsDown, Heart, Laugh, Lightbulb } from 'lucide-react';
import { blogApi } from '@/services/blogApi';
import { useAuthStore } from '@/stores/authStore';
import styles from './BlogViewPage.module.css';

type ReactionKey = 'like' | 'dislike' | 'love' | 'laugh' | 'insightful';

const REACTIONS: { key: ReactionKey; Icon: typeof ThumbsUp; countField: string; label: string }[] = [
  { key: 'like', Icon: ThumbsUp, countField: 'likeCount', label: 'Like' },
  { key: 'dislike', Icon: ThumbsDown, countField: 'dislikeCount', label: 'Dislike' },
  { key: 'love', Icon: Heart, countField: 'loveCount', label: 'Love' },
  { key: 'laugh', Icon: Laugh, countField: 'laughCount', label: 'Laugh' },
  { key: 'insightful', Icon: Lightbulb, countField: 'insightfulCount', label: 'Insightful' },
];

export function BlogViewPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useTranslation('blog');
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const { data: post, isLoading } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: () => blogApi.getPost(slug!),
    enabled: !!slug,
  });

  const { data: commentsData } = useQuery({
    queryKey: ['blog-comments', post?.id],
    queryFn: () => blogApi.getComments(post.id),
    enabled: !!post?.id,
  });

  const { data: myReaction } = useQuery({
    queryKey: ['blog-reaction', post?.id],
    queryFn: () => blogApi.getMyReaction(post.id),
    enabled: !!post?.id && !!user,
  });

  const reactionMutation = useMutation({
    mutationFn: (type: ReactionKey) =>
      blogApi.toggleReaction(post.id, type),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-post', slug] });
      queryClient.invalidateQueries({ queryKey: ['blog-reaction', post?.id] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: () =>
      blogApi.createComment(post.id, commentText, replyTo || undefined),
    onSuccess: () => {
      setCommentText('');
      setReplyTo(null);
      queryClient.invalidateQueries({ queryKey: ['blog-comments', post?.id] });
      queryClient.invalidateQueries({ queryKey: ['blog-post', slug] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => blogApi.deletePost(post.id),
    onSuccess: () => navigate('/blog'),
  });

  if (isLoading) {
    return <div className={styles.loading}>{t('loading', 'Loading...')}</div>;
  }
  if (!post) {
    return <div className={styles.loading}>{t('postNotFound', 'Post not found')}</div>;
  }

  const isAuthor = user?.id === post.authorId;
  const comments = commentsData?.items || [];

  return (
    <div className={styles.page}>
      <Link to="/blog" className={styles.backLink}>
        &larr; {t('backToBlog', 'Back to Blog')}
      </Link>

      <article className={styles.article}>
        {post.coverImageUrl && (
          <img src={post.coverImageUrl} alt="" className={styles.coverImage} />
        )}

        <h1 className={styles.title}>{post.title}</h1>

        <div className={styles.meta}>
          <span className={styles.author}>{post.author?.displayName}</span>
          <span>
            {post.publishedAt &&
              new Date(post.publishedAt).toLocaleDateString()}
          </span>
          <span>{post.viewCount} {t('views', 'views')}</span>
        </div>

        {post.tags?.length > 0 && (
          <div className={styles.tags}>
            {post.tags.map((tag: string) => (
              <Link key={tag} to={`/blog?tag=${tag}`} className={styles.tag}>
                {tag}
              </Link>
            ))}
          </div>
        )}

        <div className={styles.content} data-color-mode="auto">
          <MDEditor.Markdown source={post.content} rehypePlugins={[rehypeSanitize]} />
        </div>

        {/* Reactions */}
        <div className={styles.reactions}>
          {REACTIONS.map(({ key, Icon, countField, label }) => (
            <button
              key={key}
              className={`${styles.reactionBtn} ${myReaction?.reactionType === key ? styles.active : ''}`}
              onClick={() => reactionMutation.mutate(key)}
              disabled={!user}
              title={label}
            >
              <Icon size={18} />
              <span>{(post as Record<string, unknown>)[countField] as number ?? 0}</span>
            </button>
          ))}
        </div>

        {isAuthor && (
          <div className={styles.authorActions}>
            <Link to={`/dashboard/blog/edit/${post.id}`} className={styles.editBtn}>
              {t('edit', 'Edit')}
            </Link>
            <button
              className={styles.deleteBtn}
              onClick={() => {
                if (confirm(t('confirmDelete', 'Delete this post?'))) {
                  deleteMutation.mutate();
                }
              }}
            >
              {t('delete', 'Delete')}
            </button>
          </div>
        )}
      </article>

      {/* Comments */}
      <section className={styles.commentsSection}>
        <h2>
          {t('comments', 'Comments')} ({post.commentCount})
        </h2>

        {user && (
          <div className={styles.commentForm}>
            {replyTo && (
              <div className={styles.replyIndicator}>
                {t('replyingTo', 'Replying to comment')}
                <button onClick={() => setReplyTo(null)}>&times;</button>
              </div>
            )}
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t('writeComment', 'Write a comment...')}
              rows={3}
            />
            <button
              onClick={() => commentMutation.mutate()}
              disabled={!commentText.trim() || commentMutation.isPending}
            >
              {t('postComment', 'Post Comment')}
            </button>
          </div>
        )}

        <div className={styles.commentList}>
          {comments.map((comment: any) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              userId={user?.id}
              onReply={(id: string) => setReplyTo(id)}
              postId={post.id}
              slug={slug!}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function CommentItem({
  comment,
  userId,
  onReply,
  postId,
  slug,
}: {
  comment: any;
  userId?: string;
  onReply: (id: string) => void;
  postId: string;
  slug: string;
}) {
  const { t } = useTranslation('blog');
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => blogApi.deleteComment(comment.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blog-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['blog-post', slug] });
    },
  });

  return (
    <div className={styles.comment}>
      <div className={styles.commentHeader}>
        <strong>{comment.author?.displayName}</strong>
        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
        {comment.isEdited && (
          <span className={styles.edited}>({t('edited', 'edited')})</span>
        )}
      </div>
      <p className={styles.commentContent}>{comment.content}</p>
      <div className={styles.commentActions}>
        {userId && (
          <button onClick={() => onReply(comment.id)}>
            {t('reply', 'Reply')}
          </button>
        )}
        {userId === comment.authorId && (
          <button onClick={() => deleteMutation.mutate()}>
            {t('delete', 'Delete')}
          </button>
        )}
      </div>
      {comment.replies?.map((reply: any) => (
        <div key={reply.id} className={styles.reply}>
          <div className={styles.commentHeader}>
            <strong>{reply.author?.displayName}</strong>
            <span>{new Date(reply.createdAt).toLocaleDateString()}</span>
          </div>
          <p className={styles.commentContent}>{reply.content}</p>
        </div>
      ))}
    </div>
  );
}
