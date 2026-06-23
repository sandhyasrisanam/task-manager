import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  List, 
  Kanban as KanbanIcon, 
  Activity, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  FileSpreadsheet
} from 'lucide-react';

// Contexts & Hooks
import { useAuth } from './context/AuthContext';
import { useSocket } from './context/SocketContext';
import { useNotifications } from './context/NotificationContext';
import api from './services/api';

// Components
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import MobileNav from './components/layout/MobileNav';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import Toast from './components/common/Toast';
import Skeleton from './components/common/Skeleton';
import StatCard from './components/dashboard/StatCard';
import AnalyticsCharts from './components/dashboard/AnalyticsCharts';
import ActivityFeed from './components/dashboard/ActivityFeed';
import KanbanBoard from './components/tasks/KanbanBoard';
import ListView from './components/tasks/ListView';
import CalendarView from './components/tasks/CalendarView';
import FilterBar, { FilterState } from './components/tasks/FilterBar';
import TaskModal from './components/tasks/TaskModal';
import BulkActions from './components/tasks/BulkActions';
import ProfileSettings from './components/profile/ProfileSettings';

export const App: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { socket } = useSocket();
  const { showToast } = useNotifications();

  // Navigation and views state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [authView, setAuthView] = useState<'login' | 'register' | 'forgot'>('login');
  const [tasksViewMode, setTasksViewMode] = useState<'kanban' | 'list'>('kanban');

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [filters, setFilters] = useState<FilterState>({
    status: '',
    priority: '',
    sortBy: 'newest',
    assignedUser: '',
    tag: ''
  });

  // Task lists and pagination data
  const [tasks, setTasks] = useState<any[]>([]);
  const [allTasksList, setAllTasksList] = useState<any[]>([]); // Copy for calendar mapping
  const [usersList, setUsersList] = useState<any[]>([]);
  const [tasksLoading, setTasksLoading] = useState<boolean>(false);
  const [pagination, setPagination] = useState({
    totalTasks: 0,
    totalPages: 1,
    currentPage: 1
  });
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Dashboard Aggregates state
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    overdue: 0
  });
  const [priorityDist, setPriorityDist] = useState<any[]>([]);
  const [weeklyProductivity, setWeeklyProductivity] = useState<any[]>([]);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [statsLoading, setStatsLoading] = useState<boolean>(false);

  // Selection states (for bulk actions)
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Task modal triggers
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<any | null>(null);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch Users List (for selectors)
  const fetchUsers = async () => {
    if (!user) return;
    try {
      const response = await api.get('/users');
      if (response.data.success) {
        setUsersList(response.data.users.map((u: any) => ({
          id: u._id,
          name: u.name,
          email: u.email,
          role: u.role,
          avatar: u.avatar || '',
          isVerified: u.isVerified
        })));
      }
    } catch (err) {
      console.error('Error fetching users directory:', err);
    }
  };

  // Fetch Dashboard aggregate statistics
  const fetchDashboardStats = async () => {
    if (!user) return;
    setStatsLoading(true);
    try {
      const response = await api.get('/dashboard/stats');
      if (response.data.success) {
        setStats(response.data.stats);
        setPriorityDist(response.data.priorityDistribution);
        setWeeklyProductivity(response.data.weeklyProductivity);
        setRecentActivities(response.data.recentActivity);
      }
    } catch (err) {
      console.error('Error fetching dashboard statistics:', err);
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch tasks with filter parameters
  const fetchTasks = async (silent = false) => {
    if (!user) return;
    if (!silent) setTasksLoading(true);
    
    try {
      const params: any = {
        page: currentPage,
        limit: 10,
        sortBy: filters.sortBy
      };

      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.assignedUser) params.assignedUser = filters.assignedUser;
      if (filters.tag) params.tag = filters.tag;
      if (debouncedSearch) params.search = debouncedSearch;

      const response = await api.get('/tasks', { params });
      if (response.data.success) {
        setTasks(response.data.tasks);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching tasks list:', err);
    } finally {
      setTasksLoading(false);
    }
  };

  // Fetch all tasks without pagination (for calendar mapping)
  const fetchAllTasksCalendar = async () => {
    if (!user) return;
    try {
      const response = await api.get('/tasks', { params: { limit: 100 } });
      if (response.data.success) {
        setAllTasksList(response.data.tasks);
      }
    } catch (err) {
      console.error('Error loading calendar tasks:', err);
    }
  };

  // Trigger loads when user logged in or filters change
  useEffect(() => {
    if (user) {
      fetchUsers();
      fetchDashboardStats();
      fetchAllTasksCalendar();
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, filters, debouncedSearch, currentPage]);

  // Bind WebSocket real-time synchronization listeners
  useEffect(() => {
    if (!socket) return;

    const handleTaskCreated = (newTask: any) => {
      fetchTasks(true);
      fetchDashboardStats();
      fetchAllTasksCalendar();
      showToast(`Task "${newTask.title}" was created by ${newTask.createdBy.name}`, 'info');
    };

    const handleTaskUpdated = (updatedTask: any) => {
      fetchTasks(true);
      fetchDashboardStats();
      fetchAllTasksCalendar();
      // If we are currently editing this task, refresh active inputs
      if (editingTask && editingTask._id === updatedTask._id) {
        setEditingTask(updatedTask);
      }
      showToast(`Task "${updatedTask.title}" details updated`, 'info');
    };

    const handleTaskStatusChanged = (updatedTask: any) => {
      fetchTasks(true);
      fetchDashboardStats();
      fetchAllTasksCalendar();
      showToast(`Task "${updatedTask.title}" status changed to "${updatedTask.status.replace('_', ' ')}"`, 'success');
    };

    const handleTaskDeleted = (deletedInfo: any) => {
      fetchTasks(true);
      fetchDashboardStats();
      fetchAllTasksCalendar();
      setSelectedIds(prev => prev.filter(id => id !== deletedInfo.id));
      showToast(`Task "${deletedInfo.title}" was deleted`, 'warning');
    };

    socket.on('task_created', handleTaskCreated);
    socket.on('task_updated', handleTaskUpdated);
    socket.on('status_changed', handleTaskStatusChanged);
    socket.on('task_deleted', handleTaskDeleted);

    return () => {
      socket.off('task_created', handleTaskCreated);
      socket.off('task_updated', handleTaskUpdated);
      socket.off('status_changed', handleTaskStatusChanged);
      socket.off('task_deleted', handleTaskDeleted);
    };
  }, [socket, editingTask]);

  // Reset selection on tab/view changes
  useEffect(() => {
    setSelectedIds([]);
  }, [currentTab, filters]);

  // Collect all unique tags for available dropdown choices
  const getAvailableTags = () => {
    const tagsSet = new Set<string>();
    allTasksList.forEach(t => {
      if (t.tags && Array.isArray(t.tags)) {
        t.tags.forEach((tag: string) => tagsSet.add(tag));
      }
    });
    return Array.from(tagsSet);
  };

  // Selection managers
  const handleSelectToggle = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllToggle = (tasksOnPage: any[]) => {
    const taskIdsOnPage = tasksOnPage.map(t => t._id);
    const allSelectedOnPage = taskIdsOnPage.every(id => selectedIds.includes(id));

    if (allSelectedOnPage) {
      // Remove all tasks of current page from selection
      setSelectedIds(prev => prev.filter(id => !taskIdsOnPage.includes(id)));
    } else {
      // Add all tasks of current page to selection
      setSelectedIds(prev => {
        const added = taskIdsOnPage.filter(id => !prev.includes(id));
        return [...prev, ...added];
      });
    }
  };

  // Task Actions
  const handleCreateTask = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleEditTask = (task: any) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const response = await api.delete(`/tasks/${id}`);
      if (response.data.success) {
        showToast('Task deleted successfully', 'success');
        setTasks(prev => prev.filter(t => t._id !== id));
        fetchDashboardStats();
        fetchAllTasksCalendar();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete task', 'error');
    }
  };

  const handleUpdateStatus = async (id: string, status: 'pending' | 'in_progress' | 'completed') => {
    try {
      const response = await api.put(`/tasks/${id}`, { status });
      if (response.data.success) {
        showToast('Status updated successfully', 'success');
        fetchTasks(true);
        fetchDashboardStats();
        fetchAllTasksCalendar();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleSaveTask = async (taskData: any) => {
    try {
      if (editingTask) {
        // Edit Mode
        const response = await api.put(`/tasks/${editingTask._id}`, taskData);
        if (response.data.success) {
          showToast('Task updated successfully', 'success');
          fetchTasks(true);
          fetchDashboardStats();
          fetchAllTasksCalendar();
        }
      } else {
        // Create Mode
        const response = await api.post('/tasks', taskData);
        if (response.data.success) {
          showToast('Task created successfully', 'success');
          fetchTasks(true);
          fetchDashboardStats();
          fetchAllTasksCalendar();
        }
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save task details', 'error');
      throw err;
    }
  };

  const handleBulkAction = async (action: 'delete' | 'status' | 'priority', value?: string) => {
    if (action === 'delete' && !window.confirm(`Delete all ${selectedIds.length} selected tasks?`)) return;
    
    try {
      const response = await api.post('/tasks/bulk', {
        taskIds: selectedIds,
        action,
        value
      });

      if (response.data.success) {
        showToast(response.data.message || 'Bulk operation completed', 'success');
        setSelectedIds([]);
        fetchTasks();
        fetchDashboardStats();
        fetchAllTasksCalendar();
      }
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to run bulk operations', 'error');
    }
  };

  // CSV Export utility
  const handleExportTasksCSV = () => {
    if (allTasksList.length === 0) {
      showToast('No tasks available to export', 'warning');
      return;
    }

    const headers = ['Task ID', 'Title', 'Description', 'Status', 'Priority', 'Due Date', 'Tags', 'Assignee', 'Created By', 'Created At'];
    const rows = allTasksList.map(t => [
      t._id,
      `"${t.title.replace(/"/g, '""')}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.status,
      t.priority,
      t.dueDate,
      t.tags.join('; '),
      t.assignedUser ? t.assignedUser.name : 'Unassigned',
      t.createdBy.name,
      t.createdAt
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `vortex_tasks_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV export started!', 'success');
  };

  if (authLoading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-dark-950">
        <Skeleton variant="circle" className="w-16 h-16 mb-4" />
        <Skeleton className="h-4 w-32" />
      </div>
    );
  }

  // Renders login / register / recover auth views when user session not established
  if (!user) {
    return (
      <div className="h-screen w-screen flex items-center justify-center p-4 bg-slate-50 dark:bg-dark-950 bg-gradient-to-tr from-slate-100 via-white to-primary-50 dark:from-dark-950 dark:via-dark-950 dark:to-primary-950/20 overflow-y-auto">
        {authView === 'login' && <Login onToggleView={(v) => setAuthView(v)} />}
        {authView === 'register' && <Register onToggleView={() => setAuthView('login')} />}
        {authView === 'forgot' && <ForgotPassword onToggleView={() => setAuthView('login')} />}
        <Toast />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-dark-950 font-sans">
      {/* 1. Sidebar Left */}
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* 2. Main Content Right */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Navbar 
          currentTab={currentTab} 
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Dashboard/Tab Shell Container */}
        <main className="flex-grow p-4 sm:p-6 overflow-y-auto pb-24 md:pb-8">
          
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {currentTab === 'dashboard' && (
            <div className="flex flex-col gap-6">
              {statsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} variant="card" className="h-32" />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <StatCard title="Total Tasks" value={stats.total} icon={TrendingUp} colorClass="text-slate-500 bg-slate-50 dark:bg-dark-900" />
                  <StatCard title="Completed" value={stats.completed} icon={CheckCircle2} colorClass="text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20" />
                  <StatCard title="In Progress" value={stats.inProgress} icon={Clock} colorClass="text-primary-500 bg-primary-50 dark:bg-primary-950/20" />
                  <StatCard title="Pending" value={stats.pending} icon={AlertCircle} colorClass="text-amber-500 bg-amber-50 dark:bg-amber-950/20" />
                  <StatCard title="Overdue Tasks" value={stats.overdue} icon={AlertCircle} colorClass="text-rose-500 bg-rose-50 dark:bg-rose-950/20" description="Due date exceeded" />
                </div>
              )}

              {/* Charts & Activity grids */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                <div className="lg:col-span-2">
                  <AnalyticsCharts
                    priorityDistribution={priorityDist}
                    weeklyProductivity={weeklyProductivity}
                    completionStats={{ completed: stats.completed, total: stats.total }}
                  />
                </div>
                <div>
                  <ActivityFeed activities={recentActivities} />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TASKS BOARD */}
          {currentTab === 'tasks' && (
            <div className="flex flex-col gap-6">
              {/* Filter controls and view switchers */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Secondary layout toggle buttons */}
                <div className="flex items-center gap-2 bg-white dark:bg-dark-800 border border-slate-100 dark:border-dark-700/80 rounded-2xl p-1 shadow-sm self-start">
                  <button
                    onClick={() => setTasksViewMode('kanban')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      tasksViewMode === 'kanban'
                        ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <KanbanIcon className="w-3.5 h-3.5" />
                    <span>Kanban</span>
                  </button>
                  <button
                    onClick={() => setTasksViewMode('list')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      tasksViewMode === 'list'
                        ? 'bg-primary-500 text-white shadow-md shadow-primary-500/10'
                        : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>List Table</span>
                  </button>
                </div>

                {/* Right utility buttons: Export and Add Task */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleExportTasksCSV}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-slate-100 dark:border-dark-700 hover:bg-slate-50 dark:hover:bg-dark-750 font-bold text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors shadow-sm bg-white dark:bg-dark-800"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Export CSV</span>
                  </button>

                  <button
                    onClick={handleCreateTask}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-primary-500 hover:bg-primary-600 text-white font-extrabold text-xs shadow-md shadow-primary-500/10 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Task</span>
                  </button>
                </div>
              </div>

              {/* Advanced Filter drawer */}
              <FilterBar
                filters={filters}
                setFilters={setFilters}
                usersList={usersList}
                availableTags={getAvailableTags()}
              />

              {/* Selected view layout content */}
              {tasksLoading ? (
                <Skeleton variant="list" className="mt-2" />
              ) : tasksViewMode === 'kanban' ? (
                <KanbanBoard
                  tasks={tasks}
                  onUpdateStatus={handleUpdateStatus}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  selectedIds={selectedIds}
                  onSelectToggle={handleSelectToggle}
                />
              ) : (
                <ListView
                  tasks={tasks}
                  onEdit={handleEditTask}
                  onDelete={handleDeleteTask}
                  selectedIds={selectedIds}
                  onSelectToggle={handleSelectToggle}
                  onSelectAllToggle={handleSelectAllToggle}
                  pagination={pagination}
                  onPageChange={setCurrentPage}
                />
              )}
            </div>
          )}

          {/* TAB 3: CALENDAR VIEW */}
          {currentTab === 'calendar' && (
            <CalendarView tasks={allTasksList} onEdit={handleEditTask} />
          )}

          {/* TAB 4: PROFILE SETTINGS */}
          {currentTab === 'profile' && (
            <ProfileSettings />
          )}

        </main>

        {/* 3. Mobile Bottom navigation bar */}
        <MobileNav currentTab={currentTab} setCurrentTab={setCurrentTab} />

        {/* Floating Bulk actions drawer */}
        <BulkActions
          selectedCount={selectedIds.length}
          onClearSelection={() => setSelectedIds([])}
          onBulkAction={handleBulkAction}
        />
      </div>

      {/* Global Task Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        onSave={handleSaveTask}
        usersList={usersList}
      />

      {/* Global Toast stack renderer */}
      <Toast />
    </div>
  );
};

export default App;
