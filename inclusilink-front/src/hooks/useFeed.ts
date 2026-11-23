import { useState, useEffect, useCallback } from "react";
import { PostApiService } from "../services/api/postService";
import { PostDataClass } from "../domain/models/PostDataClass";
import { CommentDataClass } from "../domain/models/CommentDataClass";
import { formatTimeAgo } from "../utils/date";
import type { BannerIconType, FeedPost, PostComment } from "../types";

export const useFeed = (autoFetch: boolean = true) => {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState<boolean>(autoFetch);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await PostApiService.getAll(signal ? { signal } : undefined);

      if (signal?.aborted) return;

      const mappedPosts: FeedPost[] = data.map((item: any) => {
        const comments: PostComment[] = Array.isArray(item.comments)
          ? item.comments.map((c: any) => ({
              id: String(c.id),
              authorName: c.authorName || "Membro",
              authorRole: c.authorRole || "Comunidade",
              timeAgo: c.createdAt ? formatTimeAgo(c.createdAt) : "recente",
              text: c.text || "",
            }))
          : [];

        let bannerIcon: BannerIconType = "tips";
        if (item.tag?.toLowerCase().includes("vaga")) bannerIcon = "laptop";
        else if (item.tag?.toLowerCase().includes("conquista")) bannerIcon = "award";
        else if (item.tag?.toLowerCase().includes("curso") || item.tag?.toLowerCase().includes("estudo"))
          bannerIcon = "school";

        return {
          id: String(item.id),
          authorId: item.authorId || (parseInt(String(item.id), 10) > 0 ? (parseInt(String(item.id), 10) % 3) + 1 : 1),
          authorName: item.authorName || "Comunidade InclusiLink",
          authorRole: item.location || "Membro da Comunidade",
          timeAgo: item.createdAt ? formatTimeAgo(item.createdAt) : "Recente",
          tag: item.tag || "Comunidade",
          title: item.name || "Publicação Inclusiva",
          content: item.description || item.content || "",
          fullDescription: item.content || item.description || "",
          location: item.location || "Brasil",
          accessibilityFeatures:
            Array.isArray(item.accessibilityFeatures) && item.accessibilityFeatures.length > 0
              ? item.accessibilityFeatures
              : ["Acessibilidade InclusiLink"],
          highlights:
            Array.isArray(item.highlights) && item.highlights.length > 0
              ? item.highlights
              : ["Compartilhado com a rede InclusiLink"],
          bannerIcon,
          bannerHighlight: item.bannerHighlight || item.name || "Destaque Inclusivo",
          initialLikes: item.likes ?? 0,
          isLiked: false,
          comments,
        };
      });

      setPosts(mappedPosts);
    } catch (err: any) {
      if (err?.name === "AbortError" || signal?.aborted) {
        return;
      }
      setError(err?.message || "Não foi possível carregar as publicações.");
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!autoFetch) return;

    const controller = new AbortController();
    fetchPosts(controller.signal);

    return () => {
      controller.abort();
    };
  }, [fetchPosts, autoFetch]);

  const toggleLike = useCallback(async (postId: string) => {
    const numericId = parseInt(postId, 10);
    // Atualização otimista
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.isLiked;
        return {
          ...p,
          isLiked: nextLiked,
          initialLikes: nextLiked ? p.initialLikes + 1 : Math.max(0, p.initialLikes - 1),
        };
      })
    );

    if (!isNaN(numericId)) {
      try {
        const currentPost = posts.find((p) => p.id === postId);
        if (currentPost?.isLiked) {
          await PostApiService.unlike(numericId);
        } else {
          await PostApiService.like(numericId);
        }
      } catch {
        // Ignora erro e mantém estado local
      }
    }
  }, [posts]);

  const addComment = useCallback(async (postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const numericId = parseInt(postId, 10);
    const newComment: PostComment = {
      id: `c_${Date.now()}`,
      authorName: "Você",
      authorRole: "Membro InclusiLink",
      timeAgo: "agora",
      text: trimmed,
    };

    // Atualização otimista local
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        return {
          ...p,
          comments: [...p.comments, newComment],
        };
      })
    );

    if (!isNaN(numericId)) {
      try {
        const commentData = new CommentDataClass({
          authorName: "Você",
          authorRole: "Membro InclusiLink",
          text: trimmed,
        });
        await PostApiService.addComment(numericId, commentData);
      } catch {
        // Mantém comentário local
      }
    }
  }, []);

  const addPost = useCallback(
    async (input: { title: string; tag: string; content: string; location: string }) => {
      try {
        const postData = new PostDataClass({
          name: input.title,
          description: input.content.slice(0, 200),
          content: input.content,
          tag: input.tag,
          location: input.location || "Brasil",
          bannerHighlight: input.title,
        });
        await PostApiService.create(postData);
        await fetchPosts();
      } catch {
        // Fallback local se a API falhar
        const newPost: FeedPost = {
          id: `post_${Date.now()}`,
          authorName: "Você",
          authorRole: "Membro InclusiLink",
          timeAgo: "agora",
          tag: input.tag,
          title: input.title,
          content: input.content,
          fullDescription: input.content,
          location: input.location || "São Paulo, SP",
          accessibilityFeatures: ["Publicação Acessível"],
          highlights: ["Compartilhado com a comunidade"],
          bannerIcon: "tips",
          bannerHighlight: input.title,
          initialLikes: 1,
          isLiked: true,
          comments: [],
        };
        setPosts((prev) => [newPost, ...prev]);
      }
    },
    [fetchPosts]
  );

  return {
    posts,
    loading,
    error,
    refetch: fetchPosts,
    toggleLike,
    addComment,
    addPost,
  };
};
