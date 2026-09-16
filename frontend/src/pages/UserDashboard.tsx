import React, { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../store/slices/authSlice";
import { apiClient } from "../config/api";
import { FaChartBar, FaBullseye, FaMedal, FaTimes, FaFilter } from "react-icons/fa";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import MathRenderer from "../components/MathRenderer";
import SolutionExplanation from "../components/SolutionExplanation";

interface UserAnswer {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  points: number;
}

interface Question {
  _id: string;
  type: "MCQ" | "BLANK";
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  points: number;
  imageUrl?: string;
  solutionImageUrl?: string;
}

interface QuizHistoryItem {
  _id: string;
  quizId: {
    _id: string;
    module: string;
    chapter: string;
    questions: Question[]; // only the questions this student actually answered
  };
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  userAnswers: UserAnswer[];
  createdAt: string;
}

interface TopicStats {
  accuracy: number;
  completedQuizzes: number;
  totalQuizzes: number;
  totalAvailablePoints?: number;
  averageScore: number;
}

interface TopicStatsMap {
  [key: string]: TopicStats;
}

const UserDashboard = () => {
  const user = useSelector(selectCurrentUser);

  const [stats, setStats] = useState({
    totalPoints: 0,
    totalAvailablePoints: 0,
    totalQuizzes: 0,
    totalAvailableQuizzes: 0,
    accuracy: 0
  });
  const [topicStats, setTopicStats] = useState<TopicStatsMap>({});
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<QuizHistoryItem[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<QuizHistoryItem | null>(null);
  const [showReview, setShowReview] = useState(false);

  const [showFilters, setShowFilters] = useState(false);
  const [historyFilter, setHistoryFilter] = useState({
    topic: "all",
    sortBy: "date",
    searchTerm: "",
  });

  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const topicDisplayNames: { [key: string]: string } = {
    "vector-algebra": "Vector Algebra",
    "vector-calculus": "Vector Calculus",
    electrostatics: "Electrostatics",
    "maxwell-equations": "Maxwell Equations",
    "wave-propagation": "Wave Propagation",
    "transmission-lines": "Transmission Lines",
    "antennas": "Antennas",
  };

  useEffect(() => {
    if (!user?._id) return;

    const fetchStats = async () => {
      try {
        const res = await apiClient.get(`/api/quizresult/stats/${user._id}`);
        const data = res.data?.data;
        const overall = data?.overall || data;
        if (overall && typeof overall === "object") {
          setStats((prev) => ({
            ...prev,
            totalPoints: overall.totalPoints ?? prev.totalPoints,
            totalAvailablePoints: overall.totalAvailablePoints ?? prev.totalAvailablePoints,
            totalQuizzes: overall.totalQuizzes ?? prev.totalQuizzes,
            totalAvailableQuizzes: overall.totalAvailableQuizzes ?? prev.totalAvailableQuizzes,
            accuracy: overall.accuracy ?? overall.avgAccuracy ?? prev.accuracy,
          }));
        }
      } catch (err) {
        console.error("Error fetching stats", err);
      }
    };

    const fetchTopicStats = async () => {
      try {
        const res = await apiClient.get(`/api/quizresult/stats-by-topic/${user._id}`);
        setTopicStats(res.data.data);
      } catch (err) {
        console.error("Error fetching topic stats", err);
      }
    };

    const fetchHistory = async () => {
      try {
        const res = await apiClient.get(`/api/quizresult/user/${user._id}`);
        setHistory(res.data.data);
        setFilteredHistory(res.data.data);
      } catch (err) {
        console.error("Error fetching history", err);
      }
    };

    fetchStats();
    fetchTopicStats();
    fetchHistory();
  }, [user]);

  useEffect(() => {
    let filtered = [...history];

    if (historyFilter.topic !== "all") {
      filtered = filtered.filter((item) => item.quizId?.module === historyFilter.topic);
    }

    if (historyFilter.searchTerm) {
      const s = historyFilter.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.quizId?.module?.toLowerCase().includes(s) ||
          item.quizId?.chapter?.toLowerCase().includes(s)
      );
    }

    filtered.sort((a, b) => {
      switch (historyFilter.sortBy) {
        case "date":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case "score":
          return b.score - a.score;
        case "accuracy":
          return b.correctAnswers / b.totalQuestions - a.correctAnswers / a.totalQuestions;
        default:
          return 0;
      }
    });

    setFilteredHistory(filtered);
  }, [history, historyFilter]);

  const getCorrectAnswer = (question: Question): string =>
    Array.isArray(question.correctAnswer) ? question.correctAnswer[0] : question.correctAnswer;

  const handleReviewQuiz = (quizItem: QuizHistoryItem) => {
    setSelectedQuiz(quizItem);
    setShowReview(true);
  };

  // ── Topic Performance ──────────────────────────────────
  const renderTopicPerformance = () => {
    const topicKeys = Object.keys(topicStats);
    if (topicKeys.length === 0) return null;

    return (
      <section className="mb-8 lg:mb-12">
        <div className="max-w-7xl mx-auto">
          <div className="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl lg:text-3xl font-bold text-slate-950 tracking-tight">
                Topic Performance
              </h2>
            </div>
            <p className="text-sm text-slate-500">Best attempt is counted for each quiz.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6">
            {topicKeys.map((topic) => {
              const tStats = topicStats[topic];
              if (!tStats) return null;
              const displayName =
                topicDisplayNames[topic] ||
                topic.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
              const accuracy = Math.round(tStats.accuracy || 0);
              const totalQuizzes = tStats.totalQuizzes || 0;
              const completedQuizzes = tStats.completedQuizzes || 0;
              const attemptedPercent = totalQuizzes
                ? Math.round((completedQuizzes / totalQuizzes) * 100)
                : 0;
              let progressColor = "#ef4444";
              if (accuracy >= 80) progressColor = "#10b981";
              else if (accuracy >= 60) progressColor = "#f59e0b";

              return (
                <article
                  key={topic}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] transition hover:-translate-y-1 hover:shadow-[0_22px_50px_-24px_rgba(15,23,42,0.45)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-slate-950 leading-tight">
                        {displayName}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        {completedQuizzes} of {totalQuizzes} quizzes attempted
                      </p>
                    </div>
                    <div className="h-16 w-16 shrink-0">
                      <CircularProgressbar
                        value={accuracy}
                        text={`${accuracy}%`}
                        styles={buildStyles({
                          textSize: "20px",
                          pathColor: progressColor,
                          textColor: "#0f172a",
                          trailColor: "#e2e8f0",
                        })}
                      />
                    </div>
                  </div>

                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${Math.min(attemptedPercent, 100)}%` }}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Avg Score</p>
                      <p className="mt-1 font-bold text-slate-950">{Math.round(tStats.averageScore)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-xs text-slate-500">Points Pool</p>
                      <p className="mt-1 font-bold text-slate-950">{tStats.totalAvailablePoints || 0}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    );
  };
  const uniqueTopics = useMemo(
    () => [...new Set(history.map((item) => item.quizId?.module).filter(Boolean))],
    [history]
  );

  // ── History Filters ────────────────────────────────────
  const renderHistoryFilters = () => (
    <>
      <div className="lg:hidden mb-4">
        <button
          onClick={() => setShowFilters((s) => !s)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <FaFilter className="w-4 h-4" />
          <span>Filters</span>
        </button>
      </div>

      <div className={`mb-6 p-4 lg:p-6 bg-white rounded-lg border border-gray-200 transition-all ${showFilters || isDesktop ? "block" : "hidden"}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <div>
            <label className="block text-sm font-semibold mb-2 lg:mb-3 text-gray-700">Filter by Topic</label>
            <select
              value={historyFilter.topic}
              onChange={(e) => setHistoryFilter({ ...historyFilter, topic: e.target.value })}
              className="w-full p-2 lg:p-3 border border-gray-200 rounded-lg text-sm lg:text-base"
            >
              <option value="all">All Topics</option>
              {uniqueTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topicDisplayNames[topic] || topic.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 lg:mb-3 text-gray-700">Sort by</label>
            <select
              value={historyFilter.sortBy}
              onChange={(e) => setHistoryFilter({ ...historyFilter, sortBy: e.target.value })}
              className="w-full p-2 lg:p-3 border border-gray-200 rounded-lg text-sm lg:text-base"
            >
              <option value="date">Date (Newest)</option>
              <option value="score">Score (Highest)</option>
              <option value="accuracy">Accuracy (Highest)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2 lg:mb-3 text-gray-700">Search</label>
            <input
              type="text"
              placeholder="Search quizzes..."
              value={historyFilter.searchTerm}
              onChange={(e) => setHistoryFilter({ ...historyFilter, searchTerm: e.target.value })}
              className="w-full p-2 lg:p-3 h-10 lg:h-12 border border-gray-200 rounded-lg text-sm lg:text-base"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => { setHistoryFilter({ topic: "all", sortBy: "date", searchTerm: "" }); setShowFilters(false); }}
              className="w-full h-10 lg:h-12 p-2 lg:p-3 text-gray-700 rounded-lg border border-gray-200 font-medium hover:bg-gray-50 transition-colors text-sm lg:text-base"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>
    </>
  );

  // ── History Table ──────────────────────────────────────
  const renderHistoryTable = () => (
    <>
      {/* Desktop Table */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-100 text-gray-700 text-left">
            <tr>
              <th className="px-6 py-3 font-semibold">Module</th>
              <th className="px-6 py-3 font-semibold">Chapter</th>
              <th className="px-6 py-3 font-semibold">Score</th>
              <th className="px-6 py-3 font-semibold">Accuracy</th>
              <th className="px-6 py-3 font-semibold">Date</th>
              <th className="px-6 py-3 font-semibold">Correct</th>
              <th className="px-6 py-3 font-semibold text-center">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredHistory.length > 0 ? (
              filteredHistory.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    {topicDisplayNames[item.quizId?.module] ||
                      item.quizId?.module?.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </td>
                  <td className="px-6 py-4">{item.quizId?.chapter || "—"}</td>
                  <td className="px-6 py-4 font-medium">{item.score} pts</td>
                  <td className="px-6 py-4">
                    {Math.round((item.correctAnswers / item.totalQuestions) * 100)}%
                  </td>
                  <td className="px-6 py-4">{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4">{item.correctAnswers}/{item.totalQuestions}</td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => handleReviewQuiz(item)}
                      className="px-3 py-1 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                  No quiz history found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4">
        {filteredHistory.length > 0 ? (
          filteredHistory.map((item, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {topicDisplayNames[item.quizId?.module] ||
                      item.quizId?.module?.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </h3>
                  <p className="text-sm text-gray-600">{item.quizId?.chapter || "—"}</p>
                </div>
                <button
                  onClick={() => handleReviewQuiz(item)}
                  className="px-3 py-1 text-sm text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors ml-2"
                >
                  Review
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div><span className="text-gray-600">Score: </span><span className="font-medium">{item.score} pts</span></div>
                <div><span className="text-gray-600">Accuracy: </span><span className="font-medium">{Math.round((item.correctAnswers / item.totalQuestions) * 100)}%</span></div>
                <div><span className="text-gray-600">Date: </span><span className="font-medium">{new Date(item.createdAt).toLocaleDateString()}</span></div>
                <div><span className="text-gray-600">Correct: </span><span className="font-medium">{item.correctAnswers}/{item.totalQuestions}</span></div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">No quiz history found.</div>
        )}
      </div>
    </>
  );

  // ── Review Modal ───────────────────────────────────────
  // Fixed: matches userAnswers to questions using .toString() on both sides
  // Fixed: only shows questions the student actually answered (filtered on backend)
  const renderReviewModal = () => {
    if (!selectedQuiz || !showReview) return null;

    const questions = selectedQuiz.quizId?.questions || [];
    const userAnswers = selectedQuiz.userAnswers || [];

    // Build a fast lookup map: questionId string → UserAnswer
    const answerMap = new Map<string, UserAnswer>();
    userAnswers.forEach((ua) => {
      answerMap.set(ua.questionId.toString(), ua);
    });

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
          <div className="p-4 lg:p-8">

            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl lg:text-3xl font-bold text-gray-800">Quiz Review</h2>
              <button
                onClick={() => setShowReview(false)}
                className="text-gray-500 hover:text-gray-700 p-2"
                aria-label="Close review"
              >
                <FaTimes className="w-6 h-6" />
              </button>
            </div>

            {/* Summary */}
            <div className="mb-6 lg:mb-8 p-4 lg:p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
              <h3 className="font-bold text-lg mb-4 text-gray-800">Quiz Summary</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Module</p>
                  <p className="font-semibold text-gray-800 capitalize">
                    {topicDisplayNames[selectedQuiz.quizId?.module] ||
                      selectedQuiz.quizId?.module?.replace(/-/g, " ")}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Chapter</p>
                  <p className="font-semibold text-gray-800 capitalize">
                    {selectedQuiz.quizId?.chapter?.replace(/-/g, " ") || "Module Quiz"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Points</p>
                  <p className="font-semibold text-gray-800">{selectedQuiz.score}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Correct Answers</p>
                  <p className="font-semibold text-gray-800">
                    {selectedQuiz.correctAnswers} / {selectedQuiz.totalQuestions}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Accuracy</p>
                  <p className="font-semibold text-gray-800">
                    {Math.round((selectedQuiz.correctAnswers / selectedQuiz.totalQuestions) * 100)}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Date</p>
                  <p className="font-semibold text-gray-800">
                    {new Date(selectedQuiz.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            {/* Questions */}
            {questions.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                Question details are not available for this attempt.
              </p>
            ) : (
              <div className="space-y-6 lg:space-y-8">
                {questions.map((question, index) => {
                  // ── Fixed lookup: compare as strings ──
                  const userAnswer = answerMap.get(question._id.toString());
                  const correctAnswer = getCorrectAnswer(question);

                  return (
                    <div
                      key={question._id}
                      className="border border-gray-200 rounded-xl p-4 lg:p-6 bg-white shadow-sm"
                    >
                      {/* Question header */}
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-2">
                        <h4 className="font-bold text-lg lg:text-xl text-gray-800">
                          Question {index + 1}
                        </h4>
                        <div className="flex items-center gap-2">
                          {/* Difficulty badge */}
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            question.difficulty === 'EASY'
                              ? 'bg-green-100 text-green-800'
                              : question.difficulty === 'MEDIUM'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {question.difficulty}
                          </span>
                          {/* Result badge */}
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            userAnswer?.isCorrect
                              ? "bg-green-100 text-green-800"
                              : userAnswer?.selectedAnswer === "SKIPPED"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-red-100 text-red-800"
                          }`}>
                            {userAnswer?.selectedAnswer === "SKIPPED"
                              ? "Skipped"
                              : userAnswer?.isCorrect
                              ? "✓ Correct"
                              : "✗ Incorrect"}
                          </span>
                        </div>
                      </div>

                      <p className="mb-4 lg:mb-6 text-gray-700 text-base lg:text-lg leading-relaxed">
                        <MathRenderer text={question.question} />
                      </p>

                      {question.imageUrl && (
                        <div className="mb-4 lg:mb-6">
                          <img src={question.imageUrl} alt="Question" className="max-w-full h-auto rounded-lg shadow-md" />
                        </div>
                      )}

                      {/* Options */}
                      {question.type === "MCQ" && question.options && (
                        <div className="space-y-2 lg:space-y-3 mb-4 lg:mb-6">
                          {question.options.map((option, optIndex) => {
                            const isUserAnswer = userAnswer?.selectedAnswer === option;
                            const isCorrectOption = correctAnswer === option;

                            let optionClass = "p-3 lg:p-4 rounded-lg border-2 transition-all ";
                            if (isCorrectOption) optionClass += "bg-green-50 border-green-300";
                            else if (isUserAnswer && !isCorrectOption) optionClass += "bg-red-50 border-red-300";
                            else optionClass += "bg-gray-50 border-gray-200";

                            return (
                              <div key={optIndex} className={optionClass}>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                  <div className="flex items-start sm:items-center">
                                    <span className="font-bold text-gray-700 mr-3 mt-0.5 sm:mt-0">
                                      {String.fromCharCode(65 + optIndex)}.
                                    </span>
                                    <span className="text-gray-800 flex-1">
                                      <MathRenderer text={option} />
                                    </span>
                                  </div>
                                  <div className="flex items-center space-x-2 ml-6 sm:ml-0">
                                    {isUserAnswer && (
                                      <span className="text-blue-600 font-medium text-sm">(Your choice)</span>
                                    )}
                                    {isCorrectOption && (
                                      <span className="text-green-600 font-bold">✓</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Skipped notice */}
                      {userAnswer?.selectedAnswer === "SKIPPED" && (
                        <div className="mb-4 lg:mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
                          <p className="font-medium text-yellow-800">You skipped this question</p>
                          <p className="text-sm text-yellow-700 mt-1">
                            Correct answer: <strong><MathRenderer text={typeof correctAnswer === 'string' ? correctAnswer : String(correctAnswer)} /></strong>
                          </p>
                        </div>
                      )}

                      {/* No answer recorded fallback */}
                      {!userAnswer && (
                        <div className="mb-4 p-4 bg-gray-50 border-l-4 border-gray-300 rounded-r-lg">
                          <p className="text-gray-600 text-sm">No answer recorded for this question.</p>
                        </div>
                      )}

                      {/* Points */}
                      <div className="mb-4 lg:mb-6 p-4 bg-gray-50 rounded-lg">
                        <span className="font-semibold text-gray-700">Points earned: </span>
                        <span className={`font-bold ${userAnswer?.isCorrect ? "text-green-600" : "text-red-600"}`}>
                          {userAnswer?.points || 0} / {question.points}
                        </span>
                      </div>

                      {/* Explanation */}
                      {question.explanation && (
                        <div className="mb-4 lg:mb-6">
                          <SolutionExplanation explanation={question.explanation} />
                        </div>
                      )}

                      {/* Solution image */}
                      {question.solutionImageUrl && (
                        <div className="mb-4 lg:mb-6">
                          <p className="font-semibold text-gray-800 mb-3">Solution:</p>
                          <img src={question.solutionImageUrl} alt="Solution" className="max-w-full h-auto rounded-lg shadow-md" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ── Root render ────────────────────────────────────────
  const totalQuizzes = stats?.totalQuizzes || 0;
  const totalAvailableQuizzes = stats?.totalAvailableQuizzes || 0;
  const totalPoints = stats?.totalPoints || 0;
  const totalAvailablePoints = stats?.totalAvailablePoints || 0;
  const accuracy = Math.round(stats?.accuracy || 0);

  const quizzesAttemptedText = `${totalQuizzes} / ${totalAvailableQuizzes}`;
  const pointsText = totalAvailablePoints
    ? `${totalPoints} / ${totalAvailablePoints}`
    : `${totalPoints}`;
  const quizCompletion = totalAvailableQuizzes
    ? Math.round((totalQuizzes / totalAvailableQuizzes) * 100)
    : 0;
  const pointsCompletion = totalAvailablePoints
    ? Math.round((totalPoints / totalAvailablePoints) * 100)
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8fb]">
      <main className="flex-grow px-4 lg:px-8 py-8 lg:py-12">
        <div className="max-w-7xl mx-auto">
          <section className="mb-8 overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 px-5 py-7 text-white shadow-[0_24px_70px_-36px_rgba(15,23,42,0.7)] sm:px-8 lg:px-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-300">Analytics Dashboard</p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                  Welcome back, {user?.name?.split(" ")[0] || "Student"}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Track your quiz progress, accuracy, and topic strengths across the lab.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 backdrop-blur">
                <p className="text-sm text-slate-300">Overall progress</p>
                <p className="mt-1 text-2xl font-bold">{quizCompletion}%</p>
              </div>
            </div>
          </section>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 mb-8 lg:mb-10">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                  <FaChartBar className="text-lg" />
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {pointsCompletion}%
                </span>
              </div>
              <div className="mt-5">
                <p className="text-3xl font-extrabold text-slate-950 leading-tight">{pointsText}</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Total Points</p>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(pointsCompletion, 100)}%` }} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)]">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                  <FaBullseye className="text-lg" />
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                  {quizCompletion}%
                </span>
              </div>
              <div className="mt-5">
                <p className="text-3xl font-extrabold text-slate-950 leading-tight">{quizzesAttemptedText}</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Quizzes Attempted</p>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.min(quizCompletion, 100)}%` }} />
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_40px_-24px_rgba(15,23,42,0.35)] sm:col-span-2 lg:col-span-1">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                  <FaMedal className="text-lg" />
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Accuracy
                </span>
              </div>
              <div className="mt-5">
                <p className="text-3xl font-extrabold text-slate-950 leading-tight">{accuracy}%</p>
                <p className="mt-1 text-sm font-medium text-slate-500">Overall Accuracy</p>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(accuracy, 100)}%` }} />
              </div>
            </div>
          </div>

          {/* Topic Performance */}
          {renderTopicPerformance()}

          {/* Learning History */}
          <div className="max-w-[1280px] mx-auto">
            <div className="bg-white rounded-3xl shadow-[0_20px_60px_-34px_rgba(15,23,42,0.55)] p-4 lg:p-8 border border-slate-200 relative overflow-hidden">
              <div className="flex flex-col gap-1 mb-6 lg:mb-8">
                <h2 className="text-2xl lg:text-3xl font-bold text-slate-950">Learning History</h2>
              </div>
              {renderHistoryFilters()}
              {renderHistoryTable()}
              <div className="absolute bottom-4 right-4 w-20 h-20 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full opacity-5 blur-xl pointer-events-none" />
            </div>
          </div>

        </div>
      </main>

      {renderReviewModal()}
    </div>
  );
};

export default UserDashboard;
