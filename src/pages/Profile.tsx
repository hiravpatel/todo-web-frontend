import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User as UserIcon, Save, KeyRound, Smartphone, Mail, Lock } from 'lucide-react';

export default function Profile() {
  const { user } = useAuth(); // We can trigger re-fetch or state update
  const [formData, setFormData] = useState({ name: '', mobileNumber: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        mobileNumber: user.mobileNumber || '',
        password: ''
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');
    
    try {
      const updateData: any = { name: formData.name, mobileNumber: formData.mobileNumber };
      if (formData.password) {
        updateData.password = formData.password;
      }
      await api.put('/user', updateData);
      
      // Update local storage or context if needed or just show success
      setSuccess('Profile updated successfully!');
      setFormData(prev => ({ ...prev, password: '' })); // clear password field
      
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <UserIcon className="w-8 h-8 text-blue-600"/>
          Account Profile
        </h1>
        <p className="text-gray-500 font-medium mt-1">Manage your personal information and security.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-8 border-b border-gray-50 flex items-center gap-6 bg-gradient-to-r from-blue-50 to-white">
          <div className="w-24 h-24 bg-blue-600 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-lg shadow-blue-200">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
            <p className="text-gray-500 text-lg flex items-center gap-2 mt-1">
              <Mail className="w-5 h-5"/>
              {user?.email}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {success && <div className="bg-green-50 text-green-700 p-4 rounded-xl text-sm font-bold flex items-center gap-2 border border-green-100">{success}</div>}
          {error && <div className="bg-red-50 text-red-700 p-4 rounded-xl text-sm font-bold flex items-center gap-2 border border-red-100">{error}</div>}
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-2">
                <UserIcon className="w-4 h-4 text-gray-400"/>
                Full Name
              </label>
              <input 
                type="text" 
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-2">
                <Smartphone className="w-4 h-4 text-gray-400"/>
                Mobile Number
              </label>
              <input 
                type="text" 
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                value={formData.mobileNumber}
                onChange={e => setFormData({ ...formData, mobileNumber: e.target.value })}
                placeholder="Not provided"
              />
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-gray-400"/>
              Security
            </h3>
            <div>
              <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-2">
                <Lock className="w-4 h-4 text-gray-400"/>
                New Password
              </label>
              <input 
                type="password" 
                className="w-full px-4 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all font-medium"
                value={formData.password}
                onChange={e => setFormData({ ...formData, password: e.target.value })}
                placeholder="Leave blank to keep current password"
              />
              <p className="text-xs text-gray-500 mt-2 font-medium">Entering a password will update your login credentials immediately.</p>
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <button 
              type="submit" 
              disabled={loading}
              className="px-8 py-3.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-md hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-5 h-5"/>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
