import { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, GraduationCap, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const ProfileEducation = ({ education, isOwnProfile, onUpdate }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    school: '',
    degree: '',
    field: '',
    startDate: '',
    endDate: '',
    current: false,
    description: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.post('/users/education', formData);
      onUpdate();
      setShowForm(false);
      setFormData({
        school: '',
        degree: '',
        field: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ''
      });
      toast.success('Education added!');
    } catch (error) {
      toast.error('Error adding education');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eduId) => {
    if (!window.confirm('Are you sure you want to delete this education?')) return;

    try {
      await api.delete(`/users/education/${eduId}`);
      onUpdate();
      toast.success('Education deleted');
    } catch (error) {
      toast.error('Error deleting education');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Education</h2>
        {isOwnProfile && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center text-blue-600 hover:text-blue-700"
          >
            <Plus className="w-5 h-5 mr-1" />
            Add
          </button>
        )}
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
          <input
            type="text"
            placeholder="School"
            required
            value={formData.school}
            onChange={(e) => setFormData({ ...formData, school: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Degree"
              required
              value={formData.degree}
              onChange={(e) => setFormData({ ...formData, degree: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Field of Study"
              value={formData.field}
              onChange={(e) => setFormData({ ...formData, field: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">End Date</label>
              <input
                type="date"
                disabled={formData.current}
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              />
            </div>
          </div>

          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.current}
              onChange={(e) => setFormData({ ...formData, current: e.target.checked })}
              className="mr-2"
            />
            <span className="text-sm">I currently study here</span>
          </label>

          <textarea
            placeholder="Description"
            rows="3"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex space-x-2">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {education && education.length > 0 ? (
          education.map((edu) => (
            <div key={edu._id} className="flex">
              <GraduationCap className="w-5 h-5 text-gray-400 mr-3 mt-1 flex-shrink-0" />
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{edu.school}</h3>
                    <p className="text-gray-600">
                      {edu.degree}{edu.field && ` in ${edu.field}`}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(edu.startDate), 'yyyy')} -{' '}
                      {edu.current ? 'Present' : format(new Date(edu.endDate), 'yyyy')}
                    </p>
                    {edu.description && (
                      <p className="text-gray-700 mt-2">{edu.description}</p>
                    )}
                  </div>
                  {isOwnProfile && (
                    <button
                      onClick={() => handleDelete(edu._id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No education added yet</p>
        )}
      </div>
    </div>
  );
};

export default ProfileEducation;