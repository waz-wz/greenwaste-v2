import { apiFetch } from '@/lib/api';
import { formatReviewTime } from '@/lib/format';
import { ReviewEntry } from '@/types';

interface ReviewDto {
  id: string;
  name: string;
  rating: number;
  message: string;
  created_at: string;
  admin_reply_message: string | null;
  admin_reply_at: string | null;
}

interface ReviewListDto {
  items: ReviewDto[];
  total: number;
  limit: number;
  offset: number;
}

function toReview(dto: ReviewDto): ReviewEntry {
  return {
    id: dto.id,
    name: dto.name,
    rating: dto.rating,
    message: dto.message,
    createdAt: formatReviewTime(dto.created_at),
    adminReply:
      dto.admin_reply_message && dto.admin_reply_at
        ? {
            message: dto.admin_reply_message,
            repliedAt: formatReviewTime(dto.admin_reply_at),
          }
        : undefined,
  };
}

async function listReviews(limit = 50): Promise<ReviewEntry[]> {
  const data = await apiFetch<ReviewListDto>(`/api/v1/reviews?limit=${limit}`);
  return data.items.map(toReview);
}

export const reviewService = {
  async getReviews(): Promise<ReviewEntry[]> {
    return listReviews();
  },

  async addReview(input: {
    name: string;
    rating: number;
    message: string;
  }): Promise<ReviewEntry[]> {
    await apiFetch<ReviewDto>('/api/v1/reviews', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name.trim(),
        rating: input.rating,
        message: input.message.trim(),
      }),
    });
    return listReviews();
  },

  async replyReview(id: string, replyMessage: string): Promise<ReviewEntry[]> {
    const trimmed = replyMessage.trim();
    if (!trimmed) return listReviews();

    await apiFetch<ReviewDto>(`/api/v1/reviews/${encodeURIComponent(id)}/reply`, {
      method: 'POST',
      body: JSON.stringify({ message: trimmed }),
    });
    return listReviews();
  },

  async deleteReview(id: string): Promise<ReviewEntry[]> {
    await apiFetch<void>(`/api/v1/reviews/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    return listReviews();
  },
};
