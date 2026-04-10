import { useState } from "react";
import { Link } from "wouter";
import { Plus, Edit, Trash2, Eye, FileImage, X, ExternalLink } from "lucide-react";
import { useListBlogPosts, useDeleteBlogPost } from "@workspace/api-client-react";
import { toast } from "sonner";

type PostRow = {
  id: string;
  title: string;
  slug: string;
  featured_image?: string | null;
  views?: number | null;
  published_at?: string | null;
  published?: boolean | null;
};

function ImageModal({ post, onClose }: { post: PostRow; onClose: () => void }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-2xl overflow-hidden shadow-2xl max-w-xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <p className="font-bold text-sm line-clamp-1">{post.title}</p>
          <div className="flex items-center gap-2">
            {post.featured_image && !imgError && (
              <a
                href={post.featured_image}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open
              </a>
            )}
            <button onClick={onClose} className="p-1.5 hover:bg-muted rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="bg-muted/30 flex items-center justify-center min-h-[160px] max-h-[60vh]">
          {!post.featured_image || imgError ? (
            <div className="flex flex-col items-center gap-2 py-12 text-muted-foreground">
              <FileImage className="w-10 h-10 opacity-30" />
              <p className="text-sm">No image set</p>
            </div>
          ) : (
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full max-h-[60vh] object-contain"
              loading="eager"
              onError={() => setImgError(true)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminBlog() {
  const [page, setPage] = useState(1);
  const [previewPost, setPreviewPost] = useState<PostRow | null>(null);
  const { data, refetch } = useListBlogPosts({ page, limit: 20 });
  const deletePost = useDeleteBlogPost();

  function handleDelete(slug: string) {
    if (!confirm("Delete this post?")) return;
    deletePost.mutate({ slug }, {
      onSuccess: () => { toast.success("Post deleted"); refetch(); },
    });
  }

  return (
    <div className="space-y-4">
      {previewPost && <ImageModal post={previewPost} onClose={() => setPreviewPost(null)} />}

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Blog Posts</h1>
        <Link href="/admin/blog/add"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" />
          New Post
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Title</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Views</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Status</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">Date</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data?.posts.length === 0 ? (
              <tr><td colSpan={5} className="text-center py-10 text-muted-foreground text-sm">No posts yet</td></tr>
            ) : data?.posts.map(post => (
              <tr key={post.id} className="hover:bg-muted/20 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    {post.featured_image ? (
                      <button
                        type="button"
                        onClick={() => setPreviewPost(post as PostRow)}
                        className="relative w-10 h-10 rounded-lg overflow-hidden border border-border hover:border-primary/60 hover:ring-2 hover:ring-primary/20 transition-all group flex-shrink-0"
                        title="Preview image"
                      >
                        <img src={post.featured_image} alt="" className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <FileImage className="w-3.5 h-3.5 text-white" />
                        </div>
                      </button>
                    ) : (
                      <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileImage className="w-4 h-4 text-muted-foreground/40" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium line-clamp-1">{post.title}</p>
                      <p className="text-xs text-muted-foreground">/blog/{post.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />{post.views ?? 0}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    post.published ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                  }`}>
                    {post.published ? "Published" : "Draft"}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {post.published_at ? new Date(post.published_at).toLocaleDateString() : "—"}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    {post.featured_image && (
                      <button
                        onClick={() => setPreviewPost(post as PostRow)}
                        className="p-1.5 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
                        title="Preview image"
                      >
                        <FileImage className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <Link href={`/admin/blog/${post.slug}/edit`}
                      className="p-1.5 hover:bg-muted rounded-lg transition-colors text-muted-foreground">
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <button onClick={() => handleDelete(post.slug)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors text-muted-foreground hover:text-destructive">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && (data as any).totalPages > 1 && (
          <div className="flex justify-center gap-3 p-4 border-t border-border">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 text-xs border border-border rounded-lg disabled:opacity-40">Previous</button>
            <span className="text-xs text-muted-foreground px-2 py-1.5">Page {page}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={!data?.posts.length || data.posts.length < 20}
              className="px-3 py-1.5 text-xs border border-border rounded-lg disabled:opacity-40">Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
