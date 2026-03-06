import { useState, useEffect } from 'react';
import { createTodo, updateTodo } from '../services/todoService';
import { format } from 'date-fns';

export default function TodoForm({ onSuccess, onCancel, todo, categories }: any) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [categoryId, setCategoryId] = useState('');

  useEffect(() => {
    if (todo) {
      setTitle(todo.title);
      setDescription(todo.description || '');
      setDate(format(new Date(todo.date), "yyyy-MM-dd'T'HH:mm"));
      setCategoryId(todo.categoryId || '');
    } else {
      setTitle('');
      setDescription('');
      setDate(format(new Date(), "yyyy-MM-dd'T'HH:mm"));
      setCategoryId('');
    }
  }, [todo]);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      if (todo) {
        await updateTodo(todo.id, { title, description, date, categoryId: categoryId || undefined });
      } else {
        await createTodo({ title, description, date, categoryId: categoryId || undefined });
      }
      onSuccess();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="bg-white rounded-3xl w-full shadow-md border border-gray-100 p-6 space-y-5 mb-8">
      <h2 className="text-xl font-bold text-gray-900">{todo ? 'Edit Task' : 'New Task'}</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Task Title</label>
          <input 
            required
            type="text" 
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="What needs to be done?"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
          <select 
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm bg-white"
            value={categoryId}
            onChange={e => setCategoryId(e.target.value)}
          >
            <option value="">No Category</option>
            {categories.map((c: any) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Description / Notes</label>
          <textarea 
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm resize-none"
            rows={2}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Add some details..."
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">Due Date & Time</label>
          <input 
            type="datetime-local" 
            required
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>
        <div className="pt-2 flex gap-3">
          <button onClick={onCancel} type="button" className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-all">
            Cancel
          </button>
          <button type="submit" className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-md hover:shadow-lg transition-all">
            {todo ? 'Save Changes' : 'Add Task'}
          </button>
        </div>
      </form>
    </div>
  );
}
