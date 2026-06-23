import React, { useState, useEffect } from 'react';
import { Plus, X, Calendar, User, FileText, Paperclip, Loader2 } from 'lucide-react';
import { TaskType } from './TaskCard';
import { UserProfile } from '../../context/AuthContext';
import api from '../../services/api';
import Modal from '../common/Modal';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: TaskType | null; // Null if creating a new task, task object if editing
  onSave: (taskData: any) => Promise<void>;
  usersList: UserProfile[];
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  task,
  onSave,
  usersList
}) => {
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [status, setStatus] = useState<'pending' | 'in_progress' | 'completed'>('pending');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [dueDate, setDueDate] = useState<string>('');
  const [assignedUser, setAssignedUser] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);
  const [attachments, setAttachments] = useState<any[]>([]);

  // Hydrate fields on mount / edit trigger
  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority);
      // Format YYYY-MM-DD
      const dateStr = task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '';
      setDueDate(dateStr);
      setAssignedUser(task.assignedUser?._id || '');
      setTags(task.tags || []);
      setAttachments(task.attachments || []);
    } else {
      // Defaults for creation
      setTitle('');
      setDescription('');
      setStatus('pending');
      setPriority('medium');
      setDueDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]); // Tomorrow default
      setAssignedUser('');
      setTags([]);
      setAttachments([]);
    }
  }, [task, isOpen]);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = newTag.trim().toLowerCase().replace(/#/g, '');
    if (tag && !tags.includes(tag)) {
      setTags((prev) => [...prev, tag]);
    }
    setNewTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !task) return;
    const file = e.target.files[0];
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post(`/tasks/${task._id}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (response.data.success) {
        setAttachments(response.data.attachments);
      }
    } catch (err) {
      console.error('File upload error:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !dueDate) return;

    setLoading(true);
    try {
      const taskData = {
        title,
        description,
        status,
        priority,
        dueDate,
        assignedUser: assignedUser || 'null',
        tags
      };
      await onSave(taskData);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit Workspace Task' : 'Create New Task'} size="lg">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5 pb-4">
        {/* Title */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
            Task Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            maxLength={100}
            placeholder="e.g. Redesign billing checkout interface"
            className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-slate-800 dark:text-slate-100"
          />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            rows={4}
            placeholder="Describe the goals and deliverables of this task..."
            className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-slate-800 dark:text-slate-100 resize-none"
          />
        </div>

        {/* Meta Grid (Status, Priority, Due Date, Assignee) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Status selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Status State
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-700 dark:text-slate-350 cursor-pointer"
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Priority selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Priority Class
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="w-full bg-slate-50 dark:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 px-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-700 dark:text-slate-350 cursor-pointer"
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
          </div>

          {/* Due date picker */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Due Date Limit
            </label>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
                className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 pl-11 pr-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all text-slate-700 dark:text-slate-350 cursor-pointer"
              />
            </div>
          </div>

          {/* Assignee selection */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              Assign Team Member
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
              <select
                value={assignedUser}
                onChange={(e) => setAssignedUser(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 dark:hover:bg-dark-900 border border-slate-100 dark:border-dark-700 rounded-2xl py-3 pl-11 pr-4 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-700 dark:text-slate-350 cursor-pointer"
              >
                <option value="">Unassigned</option>
                {usersList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tags input */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
            Tags / Categories
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              placeholder="e.g. backend (press Enter)"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag(e);
                }
              }}
              className="flex-grow bg-slate-50 hover:bg-slate-100/50 dark:bg-dark-900/50 border border-slate-100 dark:border-dark-700 rounded-2xl py-2 px-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500 text-slate-800 dark:text-slate-100"
            />
            <button
              onClick={handleAddTag}
              type="button"
              className="p-2.5 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors flex items-center justify-center"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* List of active tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-lg bg-slate-100 dark:bg-dark-900 border border-slate-200/50 dark:border-dark-700 text-slate-600 dark:text-slate-350"
                >
                  <span>#{tag}</span>
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    type="button"
                    className="text-slate-450 hover:text-rose-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Attachments Section (Visible during edit mode) */}
        {task && (
          <div className="flex flex-col gap-2.5 border-t border-slate-100 dark:border-dark-700 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                Attachments
              </label>
              
              {/* File upload input */}
              <label className="text-xs font-bold text-primary-500 hover:text-primary-600 hover:underline cursor-pointer flex items-center gap-1">
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Paperclip className="w-3.5 h-3.5" />
                )}
                <span>Upload attachment</span>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>

            {/* List of uploaded attachments */}
            {attachments.length === 0 ? (
              <p className="text-[11px] text-slate-400 font-semibold pl-1">No files attached to this task</p>
            ) : (
              <div className="flex flex-col gap-1.5 max-h-[100px] overflow-y-auto no-scrollbar">
                {attachments.map((file, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-dark-900/50 border border-slate-100 dark:border-dark-700/50 text-[11px] font-bold"
                  >
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 truncate max-w-[80%]">
                      <FileText className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{file.name}</span>
                    </div>
                    <a
                      href={`http://localhost:5000${file.url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-500 hover:text-primary-600 hover:underline"
                    >
                      Open file
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Buttons footer */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-dark-700 pt-4 flex-shrink-0">
          <button
            onClick={onClose}
            type="button"
            className="px-5 py-2.5 rounded-2xl border border-slate-100 dark:border-dark-700 hover:bg-slate-50 dark:hover:bg-dark-750 font-bold text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-extrabold text-xs shadow-md shadow-primary-500/10 flex items-center gap-1.5 disabled:opacity-50 transition-colors"
          >
            {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{task ? 'Update task' : 'Create task'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TaskModal;
