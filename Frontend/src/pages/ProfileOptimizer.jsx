import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { 
  TrendingUp, 
  Target, 
  CheckCircle, 
  AlertCircle,
  Lightbulb,
  BarChart3,
  Eye,
  Users,
  MessageSquare,
  ThumbsUp
} from 'lucide-react';

const ProfileOptimizer = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const response = await api.get('/profile-optimizer/dashboard');
      setData(response.data.data);
    } catch (error) {
      toast.error('Error loading dashboard');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!data) {
    return <div>Error loading data</div>;
  }

  const { profileScore, actionPlan, keywordSuggestions, analytics } = data;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Profile Optimizer</h1>
          <p className="mt-2 text-gray-600">
            Your AI-powered career optimization toolkit
          </p>
        </div>

        {/* Profile Strength Score */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Profile Strength</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              profileScore.level === 'All-Star' ? 'bg-green-100 text-green-800' :
              profileScore.level === 'Expert' ? 'bg-blue-100 text-blue-800' :
              profileScore.level === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
              'bg-gray-100 text-gray-800'
            }`}>
              {profileScore.level}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Your Score: {profileScore.score}/{profileScore.maxScore}
              </span>
              <span className="text-sm text-gray-600">
                {profileScore.percentage}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className={`h-4 rounded-full transition-all duration-500 ${
                  profileScore.percentage >= 80 ? 'bg-green-500' :
                  profileScore.percentage >= 60 ? 'bg-blue-500' :
                  profileScore.percentage >= 40 ? 'bg-yellow-500' :
                  'bg-red-500'
                }`}
                style={{ width: `${profileScore.percentage}%` }}
              />
            </div>
          </div>

          <p className="text-sm text-gray-600">
            {profileScore.percentage >= 80 
              ? '🌟 Outstanding! Your profile is highly optimized.'
              : profileScore.percentage >= 60 
              ? '👍 Good progress! A few more improvements to reach All-Star status.'
              : profileScore.percentage >= 40
              ? '📈 You\'re on the right track. Complete the actions below to boost your score.'
              : '🚀 Let\'s get started! Complete your profile to stand out.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Action Plan */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personalized Action Plan */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b">
                <div className="flex items-center">
                  <Target className="w-6 h-6 text-blue-600 mr-2" />
                  <h2 className="text-xl font-bold">Your Action Plan</h2>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Complete these steps to optimize your profile
                </p>
              </div>

              <div className="divide-y">
                {actionPlan.map((action) => (
                  <ActionItem key={action.id} action={action} />
                ))}
              </div>
            </div>

            {/* Keyword Suggestions */}
            {keywordSuggestions.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center mb-4">
                  <Lightbulb className="w-6 h-6 text-yellow-500 mr-2" />
                  <h2 className="text-xl font-bold">Keyword Suggestions</h2>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Add these keywords to improve your searchability
                </p>
                <div className="space-y-3">
                  {keywordSuggestions.map((suggestion, index) => (
                    <div key={index} className="flex items-start">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">
                          {suggestion.keyword}
                        </p>
                        <p className="text-sm text-gray-600">
                          {suggestion.reason}
                        </p>
                      </div>
                      <button className="ml-4 px-3 py-1 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 text-sm">
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Analytics */}
          <div className="space-y-6">
            {/* Analytics Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center mb-4">
                <BarChart3 className="w-6 h-6 text-purple-600 mr-2" />
                <h2 className="text-xl font-bold">Profile Analytics</h2>
              </div>

              <div className="space-y-4">
                <AnalyticCard
                  icon={<Eye className="w-5 h-5" />}
                  label="Profile Views"
                  value={analytics.profileViews}
                  color="blue"
                />
                <AnalyticCard
                  icon={<Users className="w-5 h-5" />}
                  label="Search Appearances"
                  value={analytics.searchAppearances}
                  color="green"
                />
                <AnalyticCard
                  icon={<MessageSquare className="w-5 h-5" />}
                  label="Posts Created"
                  value={analytics.postsCount}
                  color="purple"
                />
                <AnalyticCard
                  icon={<ThumbsUp className="w-5 h-5" />}
                  label="Engagement Rate"
                  value={analytics.engagementRate}
                  suffix="%"
                  color="pink"
                />
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow p-6">
              <h3 className="font-bold text-gray-900 mb-3">💡 Pro Tips</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>• Profiles with photos get 14x more views</li>
                <li>• Add 5+ skills to rank higher in searches</li>
                <li>• Post regularly to stay top-of-mind</li>
                <li>• Engage with others' content daily</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Action Item Component
const ActionItem = ({ action }) => {
  const [completed, setCompleted] = useState(action.completed);

  const priorityColors = {
    high: 'border-l-red-500',
    medium: 'border-l-yellow-500',
    low: 'border-l-blue-500'
  };

  return (
    <div className={`p-4 border-l-4 ${priorityColors[action.priority]} hover:bg-gray-50`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center">
            {completed ? (
              <CheckCircle className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" />
            ) : (
              <AlertCircle className={`w-5 h-5 mr-2 flex-shrink-0 ${
                action.priority === 'high' ? 'text-red-500' :
                action.priority === 'medium' ? 'text-yellow-500' :
                'text-blue-500'
              }`} />
            )}
            <h3 className="font-semibold text-gray-900">{action.title}</h3>
          </div>
          <p className="text-sm text-gray-600 mt-1 ml-7">{action.description}</p>
          {action.example && (
            <p className="text-xs text-gray-500 mt-1 ml-7 italic">
              Example: {action.example}
            </p>
          )}
          <div className="flex items-center ml-7 mt-2 space-x-4">
            <span className="text-xs font-medium text-green-600">
              Impact: {action.impact}
            </span>
            {action.currentProgress !== undefined && (
              <span className="text-xs text-gray-500">
                Progress: {action.currentProgress}/{action.targetProgress}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={() => setCompleted(!completed)}
          className={`ml-4 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            completed 
              ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {completed ? 'Completed' : action.actionText}
        </button>
      </div>
    </div>
  );
};

// Analytic Card Component
const AnalyticCard = ({ icon, label, value, suffix = '', color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    pink: 'bg-pink-50 text-pink-600'
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        <span className="ml-3 text-sm text-gray-600">{label}</span>
      </div>
      <span className="text-lg font-bold text-gray-900">
        {value}{suffix}
      </span>
    </div>
  );
};

export default ProfileOptimizer;