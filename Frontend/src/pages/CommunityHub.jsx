import CreateProjectModal from '../components/community/CreateProjectModal';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { 
  Plus, 
  Search, 
  Users, 
  Clock, 
  Briefcase,
  Filter,
  TrendingUp
} from 'lucide-react';

const CommunityHub = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const categories = [
    { id: 'all', label: 'All Projects', icon: '🚀' },
    { id: 'freelance', label: 'Freelance', icon: '💼' },
    { id: 'startup', label: 'Startup', icon: '🌟' },
    { id: 'open-source', label: 'Open Source', icon: '💻' },
    { id: 'collaboration', label: 'Collaboration', icon: '🤝' }
  ];

  useEffect(() => {
    fetchProjects();
  }, [activeCategory]);

  const fetchProjects = async () => {
    try {
      const category = activeCategory === 'all' ? '' : activeCategory;
      const response = await api.get(`/projects?category=${category}&status=recruiting`);
      setProjects(response.data.data);
    } catch (error) {
      toast.error('Error loading projects');
    } finally {
      setLoading(false);
    }
  };

const handleProjectCreated = (newProject) => {
  setProjects(prev => [newProject, ...prev]);
  setShowCreateModal(false);
};

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Community Hub</h1>
              <p className="mt-2 text-gray-600">
                Discover projects, collaborate, and build together
              </p>
            </div>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Create Project
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={<Users className="w-6 h-6 text-blue-600" />}
            label="Active Projects"
            value="234"
            trend="+12%"
          />
          <StatCard
            icon={<Briefcase className="w-6 h-6 text-green-600" />}
            label="Opportunities"
            value="89"
            trend="+8%"
          />
          <StatCard
            icon={<Users className="w-6 h-6 text-purple-600" />}
            label="Collaborators"
            value="1.2K"
            trend="+15%"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6 text-pink-600" />}
            label="Success Rate"
            value="78%"
            trend="+5%"
          />
        </div>

        {/* Categories */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project._id} project={project} />
            ))}
          </div>
        )}

        {projects.length === 0 && !loading && (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <p className="text-gray-600">No projects found in this category</p>
          </div>
        )}
      </div>

      {/* Create Project Modal would go here */}
      <CreateProjectModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onProjectCreated={handleProjectCreated}
      />
    </div>
  );
};

// Stat Card Component
const StatCard = ({ icon, label, value, trend }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between mb-2">
      {icon}
      <span className="text-sm font-medium text-green-600">{trend}</span>
    </div>
    <p className="text-2xl font-bold text-gray-900">{value}</p>
    <p className="text-sm text-gray-600">{label}</p>
  </div>
);

// Project Card Component
const ProjectCard = ({ project }) => (
  <Link
    to={`/projects/${project._id}`}
    className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden"
  >
    <div className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-lg font-bold text-gray-900 line-clamp-2">
          {project.title}
        </h3>
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          project.category === 'freelance' ? 'bg-blue-100 text-blue-800' :
          project.category === 'startup' ? 'bg-purple-100 text-purple-800' :
          project.category === 'open-source' ? 'bg-green-100 text-green-800' :
          'bg-yellow-100 text-yellow-800'
        }`}>
          {project.category}
        </span>
      </div>

      {/* Description */}
      <p className="text-sm text-gray-600 mb-4 line-clamp-3">
        {project.description}
      </p>

      {/* Skills */}
      {project.skillsNeeded && project.skillsNeeded.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {project.skillsNeeded.slice(0, 3).map((skill, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
            >
              {skill}
            </span>
          ))}
          {project.skillsNeeded.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
              +{project.skillsNeeded.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="flex items-center space-x-4 text-sm text-gray-600">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-1" />
            {project.teamSize.current}/{project.teamSize.target}
          </div>
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            {project.duration}
          </div>
        </div>
        {project.creator && (
          <img
            src={project.creator.profilePicture}
            alt={project.creator.firstName}
            className="w-8 h-8 rounded-full object-cover"
          />
        )}
      </div>
    </div>
  </Link>
);

export default CommunityHub;