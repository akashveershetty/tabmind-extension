import React, { useState } from 'react';
import SettingsMenu from './SettingsMenu';
import { Button } from './ui/button';
import { Send, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { submitFeedbackToGoogleForms } from '../services/googleFormsService';

export default function InsightsCard({ projects, onClearData }) {
    if (!projects || projects.length === 0) return null;

    const totalTabs = projects.reduce((sum, p) => sum + (p.tabs ? p.tabs.length : 0), 0);
    // User considers each project card a "Category", so we count projects.
    const totalCategories = projects.length;
    const totalTasks = projects.reduce((sum, p) => sum + (p.nextSteps ? p.nextSteps.length : 0), 0);

    // Feedback State
    const [feedbackSent, setFeedbackSent] = useState(false);
    const [showComment, setShowComment] = useState(false);
    const [sentiment, setSentiment] = useState(null);
    const [comment, setComment] = useState('');
    const [email, setEmail] = useState('');

    const handleFeedback = (isHelpful) => {
        setSentiment(isHelpful);
        setShowComment(true);
    };

    const submitFeedback = async () => {
        await submitFeedbackToGoogleForms({
            projectName: 'Generic App Feedback', // Special name for this card
            isHelpful: sentiment,
            comment: comment.trim(),
            email: email.trim()
        });
        setFeedbackSent(true);
        setShowComment(false);
    };

    return (
        <div className="mb-6 space-y-4">
            {/* Main Insights Card */}
            <div className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                        <span className="text-base">📊</span> Your Tab Insights
                    </h3>
                    <SettingsMenu onClearData={onClearData} />
                </div>

                <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Total Saved Tabs:</span>
                        <span className="font-bold text-gray-900">{totalTabs}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Total Categories:</span>
                        <span className="font-bold text-gray-900">{totalCategories}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Total Tasks:</span>
                        <span className="font-bold text-gray-900">{totalTasks}</span>
                    </div>
                </div>
            </div>

            {/* Generic Feedback Card */}
            <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                {feedbackSent ? (
                    <div className="text-center py-2">
                        <p className="text-sm font-medium text-green-600 flex items-center justify-center gap-2">
                            <span>🎉</span> Thanks for your feedback!
                        </p>
                    </div>
                ) : showComment ? (
                    <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                        <p className="text-sm text-gray-600 font-medium">
                            {sentiment ? 'What do you love most?' : 'How can we improve?'}
                        </p>
                        <textarea
                            className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none resize-none"
                            rows={2}
                            placeholder="Tell us more..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), submitFeedback())}
                            autoFocus
                        />
                        <input
                            type="email"
                            className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none"
                            placeholder="Your email (optional)"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), submitFeedback())}
                        />
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setShowComment(false)} className="text-xs h-7 text-gray-500">
                                Cancel
                            </Button>
                            <Button size="sm" onClick={submitFeedback} className="h-7 text-xs bg-blue-600 text-white hover:bg-blue-700">
                                Send <Send className="w-3 h-3 ml-1" />
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                                <MessageSquare className="w-4 h-4" />
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-900">Enjoying Wren AI?</h4>
                                <p className="text-xs text-gray-500">Help us improve with feedback</p>
                            </div>
                        </div>
                        <div className="flex gap-1">
                            <button
                                onClick={() => handleFeedback(true)}
                                className="p-2 hover:bg-green-50 text-gray-400 hover:text-green-600 rounded-lg transition-colors"
                            >
                                <ThumbsUp className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => handleFeedback(false)}
                                className="p-2 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition-colors"
                            >
                                <ThumbsDown className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
