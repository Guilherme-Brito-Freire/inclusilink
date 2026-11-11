import { ApiClient } from "./apiClient";
import { PostDataClass } from "../../domain/models/PostDataClass";
import { CommentDataClass } from "../../domain/models/CommentDataClass";

export class PostApiService {
  public static async getAll(options?: RequestInit): Promise<any[]> {
    return ApiClient.get<any[]>("/posts", options);
  }

  public static async getById(id: number): Promise<any> {
    return ApiClient.get<any>(`/posts/${id}`);
  }

  public static async getByAuthor(authorId: number): Promise<any[]> {
    return ApiClient.get<any[]>(`/posts/user/${authorId}`);
  }

  public static async create(post: PostDataClass): Promise<any> {
    return ApiClient.post<any>("/posts", post.toJSON());
  }

  public static async like(id: number): Promise<any> {
    return ApiClient.post<any>(`/posts/${id}/like`);
  }

  public static async unlike(id: number): Promise<any> {
    return ApiClient.delete<any>(`/posts/${id}/like`);
  }

  public static async addComment(postId: number, comment: CommentDataClass): Promise<any> {
    return ApiClient.post<any>(`/posts/${postId}/comments`, comment.toJSON());
  }

  public static async getComments(postId: number): Promise<any[]> {
    return ApiClient.get<any[]>(`/posts/${postId}/comments`);
  }
}
