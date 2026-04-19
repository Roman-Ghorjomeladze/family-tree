import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import MDEditor from '@uiw/react-md-editor';
import rehypeSanitize from 'rehype-sanitize';
import { blogApi } from '@/services/blogApi';
import styles from './BlogEditorPage.module.css';

export function BlogEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation('blog');
  const isEditing = !!id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [tags, setTags] = useState('');
  const [status, setStatus] = useState('draft');

  const { data: existingPost } = useQuery({
    queryKey: ['blog-post-edit', id],
    queryFn: async () => {
      const posts = await blogApi.getMyPosts(1, 100);
      return posts.items.find((p: any) => p.id === id);
    },
    enabled: isEditing,
  });

  useEffect(() => {
    if (existingPost) {
      setTitle(existingPost.title);
      setContent(existingPost.content);
      setExcerpt(existingPost.excerpt || '');
      setTags(existingPost.tags?.join(', ') || '');
      setStatus(existingPost.status);
    }
  }, [existingPost]);

  const createMutation = useMutation({
    mutationFn: (data: any) => blogApi.createPost(data),
    onSuccess: (post: any) => navigate(`/blog/${post.slug}`),
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => blogApi.updatePost(id!, data),
    onSuccess: (post: any) => navigate(`/blog/${post.slug}`),
  });

  const handleSubmit = (publishStatus: string) => {
    const data = {
      title,
      content,
      excerpt: excerpt || undefined,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: publishStatus,
    };

    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>
          {isEditing
            ? t('editPost', 'Edit Post')
            : t('newPost', 'New Post')}
        </h1>
        <div className={styles.actions}>
          <button
            className={styles.draftBtn}
            onClick={() => handleSubmit('draft')}
            disabled={!title.trim() || isPending}
          >
            {t('saveDraft', 'Save Draft')}
          </button>
          <button
            className={styles.publishBtn}
            onClick={() => handleSubmit('published')}
            disabled={!title.trim() || !content.trim() || isPending}
          >
            {t('publish', 'Publish')}
          </button>
        </div>
      </div>

      <div className={styles.form}>
        <input
          type="text"
          className={styles.titleInput}
          placeholder={t('titlePlaceholder', 'Post title...')}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          className={styles.excerptInput}
          placeholder={t('excerptPlaceholder', 'Short excerpt (optional)...')}
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
        />

        <input
          type="text"
          className={styles.tagsInput}
          placeholder={t('tagsPlaceholder', 'Tags (comma separated)...')}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />

        <div className={styles.editor} data-color-mode="auto">
          <MDEditor
            value={content}
            onChange={(val) => setContent(val || '')}
            height={500}
            preview="live"
            previewOptions={{ rehypePlugins: [[rehypeSanitize]] }}
          />
        </div>
      </div>
    </div>
  );
}
