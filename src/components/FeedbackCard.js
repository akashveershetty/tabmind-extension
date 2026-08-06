import React, { useState } from 'react';
import { Send, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { submitFeedbackToGoogleForms } from '../services/googleFormsService';
import analytics from '../services/analyticsService';

export default function FeedbackCard() {
    const [feedbackSent, setFeedbackSent] = useState(false);
    const [showComment, setShowComment] = useState(false);
    const [sentiment, setSentiment] = useState(null);
    const [comment, setComment] = useState('');
    const [email, setEmail] = useState('');

    const handleFeedback = (isHelpful) => {
        setSentiment(isHelpful);
        setShowComment(true);
        analytics.track('feedback_rating_clicked', { helpful: isHelpful });
    };

    const submitFeedback = async () => {
        analytics.track('feedback_submitted', { helpful: sentiment, has_comment: Boolean(comment.trim()) });
        await submitFeedbackToGoogleForms({
            projectName: 'Generic App Feedback',
            isHelpful: sentiment,
            comment: comment.trim(),
            email: email.trim()
        });
        setFeedbackSent(true);
        setShowComment(false);
    };

    return (
        <div className="p-4 bg-[var(--bg-surface)] text-[var(--text-main)] rounded-2xl border border-[var(--border-main)] shadow-sm transition-colors duration-200 mt-6">
            {feedbackSent ? (
                <div className="text-center py-2">
                    <p className="text-xs font-medium text-emerald-400 flex items-center justify-center gap-2">
                        <span>🎉</span> Thanks for your feedback!
                    </p>
                </div>
            ) : showComment ? (
                <div className="space-y-3">
                    <p className="text-xs text-[var(--text-main)] font-semibold">
                        {sentiment ? '😊 What do you love most?' : '😔 How can we improve?'}
                    </p>
                    <textarea
                        className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] text-[var(--text-main)] rounded-xl outline-none focus:border-indigo-500 resize-none font-sans"
                        rows={2}
                        placeholder="Tell us more..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), submitFeedback())}
                        autoFocus
                    />
                    <input
                        type="email"
                        className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] text-[var(--text-main)] rounded-xl outline-none focus:border-indigo-500 font-sans"
                        placeholder="Your email (optional)"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), submitFeedback())}
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={() => setShowComment(false)}
                            className="px-3 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)]"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={submitFeedback}
                            className="px-3 py-1 text-xs font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-lg shadow-sm flex items-center gap-1 active:scale-95 transition-all"
                        >
                            Send <Send className="w-3 h-3 ml-0.5" />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                            <MessageSquare className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-[var(--text-main)]">Enjoying Wren AI?</h4>
                            <p className="text-[10px] text-[var(--text-muted)]">Help us improve with feedback</p>
                        </div>
                    </div>
                    <div className="flex gap-1.5">
                        <button
                            onClick={() => handleFeedback(true)}
                            className="p-1.5 hover:bg-emerald-500/10 text-[var(--text-muted)] hover:text-emerald-400 rounded-lg border border-transparent hover:border-emerald-500/20 transition-all"
                            title="Helpful"
                        >
                            <ThumbsUp className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => handleFeedback(false)}
                            className="p-1.5 hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-rose-400 rounded-lg border border-transparent hover:border-rose-500/20 transition-all"
                            title="Needs Improvement"
                        >
                            <ThumbsDown className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
