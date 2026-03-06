import { useState, useEffect, useCallback } from 'react';
import { getTodos, completeTodo, deleteTodo } from '../services/todoService';
import { getCategories, createCategory, deleteCategory } from '../services/categoryService';
import { format } from 'date-fns';
import { PlusCircle, CheckCircle2, Trash2, Edit2, Calendar, Bell, FolderPlus, Folder, X } from 'lucide-react';
import TodoForm from '../components/TodoForm';
import DeleteModal from '../components/DeleteModal';
import { onMessageListener, requestFirebaseNotificationPermission } from '../firebase';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const [todos, setTodos] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  
  const [showForm, setShowForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<any>(null);
  
  const [notification, setNotification] = useState<any>(null);
  const [showNotificationPrompt, setShowNotificationPrompt] = useState(Notification.permission === 'default');
  
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState('');

  const loadCategories = async () => {
    try {
      const data = await getCategories();
      setCategories(data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadTodos = useCallback(async () => {
    try {
      const data = await getTodos('PENDING', selectedCategoryId || undefined);
      setTodos(data);
    } catch (error) {
      console.error(error);
    }
  }, [selectedCategoryId]);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  useEffect(() => {
    onMessageListener().then((payload: any) => {
      setNotification({
        title: payload.notification.title,
        body: payload.notification.body
      });
      setTimeout(() => setNotification(null), 5000);
    });
  }, []);

  const handleRequestPermission = async () => {
    await requestFirebaseNotificationPermission();
    setShowNotificationPrompt(Notification.permission === 'default');
  };

  const handleCompleteTask = async (id: string) => {
    try {
      await completeTodo(id);
      toast.success('Task marked as complete!');
      loadTodos();
    } catch (error) {
      toast.error('Failed to complete task');
    }
  };

  const confirmDeleteTask = (id: string) => {
    setTodoToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleDeleteTask = async () => {
    if (!todoToDelete) return;
    try {
      await deleteTodo(todoToDelete);
      toast.success('Task deleted successfully!');
      loadTodos();
      setDeleteModalOpen(false);
      setTodoToDelete(null);
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleEditTask = (todo: any) => {
    setEditingTodo(todo);
    setShowForm(true);
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      await createCategory(newCategoryName);
      setNewCategoryName('');
      toast.success('Category created!');
      loadCategories();
    } catch (error) {
      toast.error('Failed to create category');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm('Are you sure you want to delete this category? All related tasks will lose their category.')) {
      try {
        await deleteCategory(id);
        toast.success('Category deleted!');
        if (selectedCategoryId === id) {
          setSelectedCategoryId('');
        }
        loadCategories();
        loadTodos(); // To reflect updated tasks list
      } catch (error) {
        toast.error('Failed to delete category');
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8">
      
      {/* Sidebar for Categories */}
      <div className="w-full md:w-64 shrink-0 space-y-6">
        <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 hidden md:block">
          <h2 className="text-lg font-black text-gray-900 mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
            <Folder className="w-5 h-5 text-blue-600" />
            Categories
          </h2>
          
          <div className="space-y-2 mb-6">
            <button
              onClick={() => setSelectedCategoryId('')}
              className={`w-full text-left px-3 py-2 rounded-xl transition-all font-bold text-sm flex items-center gap-2 ${selectedCategoryId === '' ? 'bg-blue-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              All Tasks
            </button>
            {categories.map((cat) => (
              <div key={cat.id} className={`group flex items-center justify-between px-3 py-2 rounded-xl transition-all font-medium text-sm border-2 ${selectedCategoryId === cat.id ? 'border-blue-600/20 bg-blue-50/50 text-blue-700' : 'border-transparent text-gray-600 hover:bg-gray-50'}`}>
                <button
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className="flex-1 text-left truncate"
                >
                  {cat.name}
                </button>
                <button
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  title="Delete category"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input 
              type="text" 
              placeholder="New category..." 
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 w-full px-3 py-2 bg-gray-50 rounded-lg text-sm border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            />
            <button type="submit" className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-all" title="Add category">
              <FolderPlus className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Mobile Category Dropdown */}
        <div className="md:hidden bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <select 
            className="w-full px-4 py-3 rounded-xl border border-gray-200 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all mb-4"
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
          >
            <option value="">All Tasks</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input 
              type="text" 
              placeholder="New category..." 
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 w-full px-4 py-2 border border-gray-200 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold">Add</button>
          </form>
        </div>
      </div>

      {/* Main Task Area */}
      <div className="flex-1">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900">Your Tasks</h1>
            <p className="text-gray-500 font-medium mt-1">
              {selectedCategoryId ? `Viewing tasks in ${categories.find(c => c.id === selectedCategoryId)?.name || 'category'}` : 'Stay productive and organized.'}
            </p>
          </div>
          {!showForm && (
            <button
              onClick={() => { setEditingTodo(null); setShowForm(true); }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md hover:shadow-lg"
            >
              <PlusCircle className="w-5 h-5" />
              Add Task
            </button>
          )}
        </div>

        {notification && (
          <div className="fixed top-4 right-4 z-50 bg-blue-600 text-white p-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-bounce">
            <Bell className="w-6 h-6"/>
            <div>
              <div className="font-bold">{notification.title}</div>
              <div className="text-sm opacity-90">{notification.body}</div>
            </div>
          </div>
        )}

        {showNotificationPrompt && (
          <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-2xl flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Bell className="w-6 h-6 text-yellow-600"/>
              <p className="text-yellow-800 font-medium text-sm">Enable notifications to receive timely task reminders.</p>
            </div>
            <button onClick={handleRequestPermission} className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-xl text-sm font-bold hover:bg-yellow-200 transition-all">
              Enable
            </button>
          </div>
        )}

        {showForm && (
          <TodoForm 
            todo={editingTodo}
            categories={categories}
            onCancel={() => { setShowForm(false); setEditingTodo(null); }}
            onSuccess={() => {
              setShowForm(false);
              setEditingTodo(null);
              toast.success(editingTodo ? 'Task updated!' : 'Task created!');
              loadTodos();
            }}
          />
        )}

        {!showForm && (
          <div className="grid gap-4">
            {todos.length === 0 ? (
              <div className="text-center py-16 bg-white flex flex-col items-center rounded-3xl border border-gray-100 shadow-sm">
                <div className="mx-auto w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">All caught up!</h3>
                <p className="text-gray-500 mt-2 font-medium">You don't have any pending tasks in this view.</p>
                <button onClick={() => setShowForm(true)} className="mt-6 text-blue-600 font-bold hover:underline flex items-center gap-2">
                  <PlusCircle className="w-5 h-5"/> Add your first task here
                </button>
              </div>
            ) : (
              todos.map(todo => (
                <div key={todo.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 justify-between transition-all hover:shadow-md group">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-gray-900">{todo.title}</h3>
                      <span className="bg-orange-100 text-orange-700 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">
                        {todo.status}
                      </span>
                      {todo.category && (
                        <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-1 rounded-md font-bold tracking-wider flex items-center gap-1">
                          <Folder className="w-3 h-3"/> {todo.category.name}
                        </span>
                      )}
                    </div>
                    {todo.description && (
                      <p className="text-gray-600 text-sm mb-3 limit-lines-2">{todo.description}</p>
                    )}
                    <div className="flex items-center text-gray-500 text-sm font-medium gap-1.5 bg-gray-50 w-max px-3 py-1.5 rounded-lg">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(todo.date), 'PPp')}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCompleteTask(todo.id)}
                      className="p-2.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all"
                      title="Mark Complete"
                    >
                      <CheckCircle2 className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => handleEditTask(todo)}
                      className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                      title="Edit Task"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => confirmDeleteTask(todo.id)}
                      className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                      title="Delete Task"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        <DeleteModal
          isOpen={deleteModalOpen}
          onClose={() => { setDeleteModalOpen(false); setTodoToDelete(null); }}
          onConfirm={handleDeleteTask}
          itemName="Task"
        />
      </div>
    </div>
  );
}
