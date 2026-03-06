import { useState, useEffect } from 'react';
import { getTodos, deleteTodo } from '../services/todoService';
import { format } from 'date-fns';
import { History as HistoryIcon, Trash2, Calendar } from 'lucide-react';
import DeleteModal from '../components/DeleteModal';
import toast from 'react-hot-toast';

export default function History() {
  const [todos, setTodos] = useState<any[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState<string | null>(null);

  const loadTodos = async () => {
    try {
      const data = await getTodos('COMPLETED');
      setTodos(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  const confirmDelete = (id: string) => {
    setTodoToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleDelete = async () => {
    if (!todoToDelete) return;
    try {
      await deleteTodo(todoToDelete);
      toast.success('Task permanently deleted!');
      loadTodos();
      setDeleteModalOpen(false);
      setTodoToDelete(null);
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <HistoryIcon className="w-8 h-8 text-blue-600"/>
          Task History
        </h1>
        <p className="text-gray-500 font-medium mt-1">Review your completed accomplishments.</p>
      </div>

      <div className="grid gap-4">
        {todos.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-gray-100 shadow-sm">
            <div className="mx-auto w-16 h-16 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mb-4">
              <HistoryIcon className="w-8 h-8"/>
            </div>
            <h3 className="text-xl font-bold text-gray-900">No history yet</h3>
            <p className="text-gray-500 mt-2 font-medium">Complete some tasks to see them here.</p>
          </div>
        ) : (
          todos.map(todo => (
            <div key={todo.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 justify-between transition-all hover:shadow-md group opacity-75 hover:opacity-100">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-bold text-gray-500 line-through">{todo.title}</h3>
                  <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-md font-bold uppercase tracking-wider">
                    {todo.status}
                  </span>
                </div>
                {todo.description && (
                  <p className="text-gray-500 text-sm mb-3 limit-lines-2">{todo.description}</p>
                )}
                <div className="flex items-center text-gray-400 text-sm font-medium gap-1.5 w-max px-3 py-1.5 rounded-lg border border-gray-100">
                  <Calendar className="w-4 h-4"/>
                  Completed: {format(new Date(todo.updatedAt), 'PPp')}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => confirmDelete(todo.id)}
                  className="p-3 bg-red-50 text-red-500 hover:text-white hover:bg-red-600 rounded-xl transition-all shadow-sm"
                  title="Delete Permanently"
                >
                  <Trash2 className="w-5 h-5"/>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => { setDeleteModalOpen(false); setTodoToDelete(null); }}
        onConfirm={handleDelete}
        itemName="Task"
      />
    </div>
  );
}
