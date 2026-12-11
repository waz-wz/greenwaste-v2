'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Reply, Send, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { reviewService } from '@/services/reviewService';
import { errorMessage } from '@/lib/api';
import { ReviewEntry } from '@/types';
import { cn } from '@/lib/utils';

export function AdminReviews() {
  const [reviews, setReviews] = useState<ReviewEntry[]>([]);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  const loadReviews = useCallback(async () => {
    setIsLoadingReviews(true);
    try {
      setReviews(await reviewService.getReviews());
      setReviewError(null);
    } catch (err) {
      setReviewError(errorMessage(err, 'Gagal memuat ulasan dari server.'));
    } finally {
      setIsLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  const handleDeleteReview = async (id: string) => {
    try {
      const updated = await reviewService.deleteReview(id);
      setReviews(updated);
      setReviewError(null);
      if (replyingId === id) {
        setReplyingId(null);
        setReplyDraft('');
      }
    } catch (err) {
      setReviewError(errorMessage(err, 'Ulasan gagal dihapus.'));
    }
  };

  const handleOpenReply = (rev: ReviewEntry) => {
    setReplyingId(rev.id);
    setReplyDraft(rev.adminReply?.message ?? '');
  };

  const handleCancelReply = () => {
    setReplyingId(null);
    setReplyDraft('');
  };

  const handleSendReply = async (id: string) => {
    if (!replyDraft.trim()) return;
    try {
      const updated = await reviewService.replyReview(id, replyDraft);
      setReviews(updated);
      setReviewError(null);
      setReplyingId(null);
      setReplyDraft('');
    } catch (err) {
      setReviewError(errorMessage(err, 'Balasan gagal dikirim.'));
    }
  };

  return (
    <AdminShell>
      <section className="space-y-2" aria-label="Moderasi Ulasan Warga">
        <h2 className="text-[22px] sm:text-[28px] font-extrabold text-slate-900 dark:text-white tracking-tight">
          Ulasan Warga
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-400">
          Kelola ulasan dan masukan yang dikirim dari halaman publik ({reviews.length} ulasan).
        </p>
      </section>

      <section
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm space-y-4"
        aria-label="Daftar Ulasan Warga"
      >
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Moderasi Ulasan
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Balas atau hapus ulasan warga.
            </p>
          </div>
        </div>

        {reviewError && (
          <p className="text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30">
            {reviewError}
          </p>
        )}

        {isLoadingReviews ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-base text-slate-500 dark:text-slate-400">
            Memuat ulasan warga...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-base text-slate-500 dark:text-slate-400">
            Tidak ada ulasan warga saat ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {reviews.map((rev) => (
              <article
                key={rev.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white">
                        {rev.name}
                      </h4>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {rev.createdAt}
                      </span>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={cn(
                            'w-4 h-4',
                            star <= rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300 dark:text-slate-700'
                          )}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                    {rev.message}
                  </p>

                  {rev.adminReply && replyingId !== rev.id && (
                    <div className="ml-3 pl-3 py-2.5 pr-3 rounded-r-xl rounded-bl-xl border-l-4 border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/35 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-700 text-white">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Balasan Pengurus / Admin</span>
                        </span>
                        <span className="text-xs text-emerald-800/80 dark:text-emerald-300/80">
                          {rev.adminReply.repliedAt}
                        </span>
                      </div>
                      <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
                        {rev.adminReply.message}
                      </p>
                    </div>
                  )}

                  {replyingId === rev.id && (
                    <div className="mt-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 space-y-2.5">
                      <label
                        htmlFor={`reply-${rev.id}`}
                        className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
                      >
                        Balasan Pengurus / Admin
                      </label>
                      <textarea
                        id={`reply-${rev.id}`}
                        rows={2}
                        value={replyDraft}
                        onChange={(e) => setReplyDraft(e.target.value)}
                        placeholder="Tulis balasan untuk warga..."
                        className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={handleCancelReply}
                          className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={!replyDraft.trim()}
                          onClick={() => handleSendReply(rev.id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-bold text-white bg-emerald-700 hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Kirim Balasan</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenReply(rev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:border-emerald-500/30 transition-colors"
                  >
                    <Reply className="w-4 h-4" />
                    <span>{rev.adminReply ? 'Edit Balasan' : 'Balas'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(rev.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 dark:text-rose-300 dark:bg-rose-500/15 dark:hover:bg-rose-500/25 dark:border-rose-500/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}
