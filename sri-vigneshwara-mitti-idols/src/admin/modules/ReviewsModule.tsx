import React, { useEffect, useState } from 'react';
import { Star, Check, Trash2, MessageCircle } from 'lucide-react';
import { Review } from '../../types';
import { getReviews, moderateReview } from '../../services/db';

export const ReviewsModule: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);

  const loadReviews = async () => {
    const res = await getReviews();
    setReviews(res);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleApprove = async (id: string, approved: boolean) => {
    await moderateReview(id, approved);
    loadReviews();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-serif font-bold text-amber-950">Customer Reviews Moderation</h1>
        <p className="text-xs text-amber-800">Approve or moderate customer ratings and photos</p>
      </div>

      <div className="space-y-4">
        {reviews.map((r) => (
          <div key={r.id} className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs space-y-2">
            <div className="flex justify-between items-center">
              <div>
                <span className="font-bold text-amber-950 text-xs">{r.userName}</span>
                <div className="flex text-amber-500 gap-0.5 mt-0.5">
                  {[...Array(r.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  r.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-200 text-amber-950'
                }`}
              >
                {r.isApproved ? 'Approved & Live' : 'Pending Approval'}
              </span>
            </div>

            <p className="text-xs text-amber-900/90 italic">"{r.comment}"</p>

            <div className="pt-2 flex justify-end gap-2 border-t border-amber-100 text-xs">
              {!r.isApproved ? (
                <button
                  onClick={() => handleApprove(r.id, true)}
                  className="px-3 py-1 bg-emerald-700 text-white font-bold rounded-lg"
                >
                  Approve Review
                </button>
              ) : (
                <button
                  onClick={() => handleApprove(r.id, false)}
                  className="px-3 py-1 bg-amber-100 text-amber-950 font-bold rounded-lg"
                >
                  Unpublish
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
