import { ReviewEntry } from '@/types';

const STORAGE_KEY = 'greenwaste-reviews-v1';

const DUMMY_REVIEWS: ReviewEntry[] = [
  {
    id: 'rev-1',
    name: 'Bu Siti - RT 02',
    rating: 5,
    message:
      'Alhamdulillah sangat membantu ibu-ibu pas kerja bakti! Sekarang tidak bingung lagi memisahkan botol plastik sama sisa sayur.',
    createdAt: 'Hari ini, 08:15',
  },
  {
    id: 'rev-2',
    name: 'Bu Rahma - Kader PKK RW 01',
    rating: 5,
    message:
      'Tampilannya gampang dibaca dari HP. Kalau tong plastik sudah penuh, kami bisa langsung tahu dan lapor ke petugas.',
    createdAt: 'Kemarin, 16:40',
    adminReply: {
      message:
        'Terima kasih Bu Rahma! Petugas kami siap langsung mengosongkan begitu indikator tong berwarna merah.',
      repliedAt: 'Kemarin, 17:05',
    },
  },
  {
    id: 'rev-3',
    name: 'Pak Hendra - Bank Sampah Desa',
    rating: 4,
    message:
      'Pemilahannya cepat dan rapi. Semoga nanti bisa ditambah satu unit lagi di pos ronda sebelah timur.',
    createdAt: '2 hari lalu',
  },
];

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function saveReviews(reviews: ReviewEntry[]): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

function formatNowLabel(): string {
  const now = new Date();
  const timeLabel = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `Hari ini, ${timeLabel}`;
}

/**
 * Service layer for community reviews.
 * Currently backed by localStorage with initial dummy data;
 * swap internals with fetch('/api/reviews') calls when backend REST API is ready.
 */
export const reviewService = {
  getReviews(): ReviewEntry[] {
    if (!isBrowser()) return DUMMY_REVIEWS;

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      saveReviews(DUMMY_REVIEWS);
      return DUMMY_REVIEWS;
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : DUMMY_REVIEWS;
    } catch {
      saveReviews(DUMMY_REVIEWS);
      return DUMMY_REVIEWS;
    }
  },

  addReview(input: { name: string; rating: number; message: string }): ReviewEntry[] {
    const current = this.getReviews();
    const newReview: ReviewEntry = {
      id: `rev-${Date.now()}`,
      name: input.name.trim(),
      rating: Math.max(1, Math.min(5, input.rating)),
      message: input.message.trim(),
      createdAt: formatNowLabel(),
    };

    const updated = [newReview, ...current];
    saveReviews(updated);
    return updated;
  },

  replyReview(id: string, replyMessage: string): ReviewEntry[] {
    const trimmed = replyMessage.trim();
    const current = this.getReviews();
    if (!trimmed) return current;

    const updated = current.map((item) =>
      item.id === id
        ? {
            ...item,
            adminReply: {
              message: trimmed,
              repliedAt: formatNowLabel(),
            },
          }
        : item
    );
    saveReviews(updated);
    return updated;
  },

  deleteReview(id: string): ReviewEntry[] {
    const current = this.getReviews();
    const updated = current.filter((item) => item.id !== id);
    saveReviews(updated);
    return updated;
  },
};
