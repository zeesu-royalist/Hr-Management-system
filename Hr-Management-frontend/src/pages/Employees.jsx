import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeeApi } from '../api';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import { Search, Plus, Mail, ToggleLeft, ToggleRight, Trash2, Eye, MailCheck, Edit, ShieldAlert, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

const Employees = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'active', 'inactive'
  
  // Pagination
  const [page, setPage] = useState(1);
  const [pageSize] = useState(8);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal Controls
  const [modalOpen, setModalOpen] = useState(false);
  const [editEmployeeId, setEditEmployeeId] = useState(null);
  const [alertMsg, setAlertMsg] = useState({ type: '', message: '' });

  // Form State
  const initialFormState = {
    employee_first_name: '',
    employee_last_name: '',
    email: '',
    phone: '',
    badge_id: '',
    address: '',
    country: '',
    state: '',
    city: '',
    zip: '',
    dob: '',
    gender: 'male',
    qualification: '',
    experience: '',
    marital_status: 'single',
    children: '',
    emergency_contact: '',
    emergency_contact_name: '',
    emergency_contact_relation: '',
    password: '',
  };

  const [formData, setFormData] = useState(initialFormState);
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      let isAct = null;
      if (activeFilter === 'active') isAct = true;
      if (activeFilter === 'inactive') isAct = false;

      const res = await employeeApi.list(page, pageSize, isAct);
      let itemsList = res.data.items || [];
      
      // Perform local search filtering since listing API doesn't support backend queries search parameters
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        itemsList = itemsList.filter(e => 
          e.employee_first_name?.toLowerCase().includes(query) ||
          e.employee_last_name?.toLowerCase().includes(query) ||
          e.email?.toLowerCase().includes(query) ||
          e.badge_id?.toLowerCase().includes(query)
        );
      }

      setEmployees(itemsList);
      setTotalCount(res.data.total || 0);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      console.error('Error listing employees:', err);
      setAlertMsg({ type: 'error', message: 'Failed to retrieve employee listing.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, activeFilter, searchQuery]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openCreateModal = () => {
    setEditEmployeeId(null);
    setFormData(initialFormState);
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditEmployeeId(emp.id);
    setFormData({
      employee_first_name: emp.employee_first_name || '',
      employee_last_name: emp.employee_last_name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      badge_id: emp.badge_id || '',
      address: emp.address || '',
      country: emp.country || '',
      state: emp.state || '',
      city: emp.city || '',
      zip: emp.zip || '',
      dob: emp.dob || '',
      gender: emp.gender || 'male',
      qualification: emp.qualification || '',
      experience: emp.experience || '',
      marital_status: emp.marital_status || 'single',
      children: emp.children || '',
      emergency_contact: emp.emergency_contact || '',
      emergency_contact_name: emp.emergency_contact_name || '',
      emergency_contact_relation: emp.emergency_contact_relation || '',
      password: '', // Clear password field
    });
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.employee_first_name.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setAlertMsg({ type: 'error', message: 'Please fill in all required fields (First name, Email, Phone).' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = { ...formData };
      
      // Clean nullable numeric fields
      if (payload.experience === '') payload.experience = null;
      else payload.experience = parseInt(payload.experience, 10);

      if (payload.children === '') payload.children = null;
      else payload.children = parseInt(payload.children, 10);

      if (editEmployeeId) {
        delete payload.password; // Do not send password on update
        await employeeApi.update(editEmployeeId, payload);
        setAlertMsg({ type: 'success', message: 'Employee updated successfully!' });
      } else {
        await employeeApi.create(payload);
        setAlertMsg({ type: 'success', message: 'New employee created successfully!' });
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      console.error('Error saving employee:', err);
      setAlertMsg({ type: 'error', message: err.response?.data?.detail || 'Failed to save employee records.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await employeeApi.toggleStatus(id);
      setAlertMsg({ type: 'success', message: 'Employee status changed successfully.' });
      fetchEmployees();
    } catch (err) {
      console.error('Error toggling status:', err);
      setAlertMsg({ type: 'error', message: 'Failed to update employee status.' });
    }
  };

  const handleSendInvite = async (id) => {
    try {
      await employeeApi.sendInvitation(id);
      setAlertMsg({ type: 'success', message: 'System onboarding invitation sent to employee.' });
    } catch (err) {
      console.error('Error sending invitation:', err);
      setAlertMsg({ type: 'error', message: 'Failed to dispatch invitation email.' });
    }
  };

  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this employee? This action is irreversible.')) return;
    try {
      await employeeApi.delete(id);
      setAlertMsg({ type: 'success', message: 'Employee record successfully deleted.' });
      fetchEmployees();
    } catch (err) {
      console.error('Error deleting employee:', err);
      setAlertMsg({ type: 'error', message: 'Failed to delete employee record.' });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-left">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Employees Directory</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Browse corporate identity records, toggle service access, and add details.
          </p>
        </div>
        <div>
          <button 
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-4 py-2.5 text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20"
          >
            <Plus className="h-4.5 w-4.5" />
            Add Employee
          </button>
        </div>
      </div>

      {alertMsg.message && (
        <Alert 
          type={alertMsg.type} 
          message={alertMsg.message} 
          onClose={() => setAlertMsg({ type: '', message: '' })} 
        />
      )}

      {/* Filters and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 transition-colors">
        
        {/* Search */}
        <div className="relative flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Search by name, email, or badge ID..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent pl-10 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 focus:border-sky-600 transition-colors"
          />
        </div>

        {/* Tab filters */}
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl self-start md:self-auto border border-slate-150 dark:border-slate-850">
          {['all', 'active', 'inactive'].map((filt) => (
            <button
              key={filt}
              onClick={() => { setActiveFilter(filt); setPage(1); }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                activeFilter === filt
                  ? 'bg-white dark:bg-slate-850 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {filt}
            </button>
          ))}
        </div>

      </div>

      {/* Main Roster List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-colors text-left">
        
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-sky-600" />
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 font-semibold">Loading employees records...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center px-4">
            <Users className="h-12 w-12 text-slate-350 dark:text-slate-700" />
            <h3 className="mt-4 text-base font-bold text-slate-800 dark:text-slate-200">No employees found</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 max-w-xs">
              No matching database profiles exist. Try editing filters or adding a new employee.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-250 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xxs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Badge ID</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4">Gender</th>
                  <th className="px-6 py-4">Exp (Yrs)</th>
                  <th className="px-6 py-4">Access Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10 transition-colors">
                    {/* Employee Profile Name */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-800">
                          {emp.employee_first_name[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white leading-none">
                            {emp.employee_first_name} {emp.employee_last_name || ''}
                          </p>
                          <p className="text-xxs text-slate-400 dark:text-slate-550 mt-1">Registered {new Date(emp.created_at || Date.now()).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </td>
                    
                    {/* Badge ID */}
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-xs font-bold text-slate-650 dark:text-slate-350">
                      {emp.badge_id || 'N/A'}
                    </td>

                    {/* Contact details */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-xs text-slate-800 dark:text-slate-200">{emp.email}</p>
                      <p className="text-xxs text-slate-400 dark:text-slate-500 mt-1">{emp.phone}</p>
                    </td>

                    {/* Gender */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs capitalize text-slate-700 dark:text-slate-300">
                      {emp.gender || 'male'}
                    </td>

                    {/* Experience */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-700 dark:text-slate-300">
                      {emp.experience !== null && emp.experience !== undefined ? `${emp.experience} yrs` : '0 yrs'}
                    </td>

                    {/* Status Toggle */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleToggleStatus(emp.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xxs font-bold border leading-none transition-colors ${
                          emp.is_active
                            ? 'bg-emerald-100/60 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                            : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-750'
                        }`}
                      >
                        {emp.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right text-xs font-medium">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* View Details */}
                        <button
                          onClick={() => navigate(`/employees/${emp.id}`)}
                          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                          title="View Details"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => openEditModal(emp)}
                          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-sky-600 dark:text-slate-400 dark:hover:text-sky-400"
                          title="Edit Profile"
                        >
                          <Edit className="h-4.5 w-4.5" />
                        </button>

                        {/* Send Invitation */}
                        <button
                          onClick={() => handleSendInvite(emp.id)}
                          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-450"
                          title="Send Email Invite"
                        >
                          <Mail className="h-4.5 w-4.5" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDeleteEmployee(emp.id)}
                          className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-red-650 dark:text-slate-400 dark:hover:text-red-400"
                          title="Delete Employee"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination controls */}
        {!loading && employees.length > 0 && (
          <div className="px-6 py-4 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({totalCount} total)
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>
              <button
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Create / Edit Employee Modal Dialogue */}
      <Modal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        title={editEmployeeId ? 'Edit Employee Details' : 'Create New Employee Profile'}
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          
          <div className="flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-850">
            <span className="h-2 w-2 rounded-full bg-sky-500" />
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Personal Information</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                First Name <span className="text-red-500">*</span>
              </label>
              <input
                name="employee_first_name"
                required
                value={formData.employee_first_name}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Last Name */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Last Name
              </label>
              <input
                name="employee_last_name"
                value={formData.employee_last_name}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Email Address <span className="text-red-500">*</span>
              </label>
              <input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                name="phone"
                required
                value={formData.phone}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Badge ID */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Badge ID (Emp Prefix)
              </label>
              <input
                name="badge_id"
                value={formData.badge_id}
                onChange={handleInputChange}
                placeholder="Leave blank for auto-generate"
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* DOB */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Date of Birth
              </label>
              <input
                name="dob"
                type="date"
                value={formData.dob}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Gender */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Gender
              </label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Marital Status */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Marital Status
              </label>
              <select
                name="marital_status"
                value={formData.marital_status}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              >
                <option value="single">Single</option>
                <option value="married">Married</option>
                <option value="divorced">Divorced</option>
                <option value="widowed">Widowed</option>
              </select>
            </div>

          </div>

          <div className="flex items-center gap-1.5 pb-2 pt-4 border-b border-slate-100 dark:border-slate-850">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Professional & Location</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Qualification */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Highest Qualification
              </label>
              <input
                name="qualification"
                value={formData.qualification}
                onChange={handleInputChange}
                placeholder="B.Sc, MBA, etc."
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Work Experience (Years)
              </label>
              <input
                name="experience"
                type="number"
                min="0"
                value={formData.experience}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Street Address
              </label>
              <input
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Country */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Country
              </label>
              <input
                name="country"
                value={formData.country}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* State */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                State / Province
              </label>
              <input
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* City */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                City
              </label>
              <input
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Zip */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Zip / Postal Code
              </label>
              <input
                name="zip"
                value={formData.zip}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 pb-2 pt-4 border-b border-slate-100 dark:border-slate-850">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Emergency Contact & Credentials</h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Contact Name */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Emergency Contact Name
              </label>
              <input
                name="emergency_contact_name"
                value={formData.emergency_contact_name}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Relation */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Emergency Relation
              </label>
              <input
                name="emergency_contact_relation"
                value={formData.emergency_contact_relation}
                onChange={handleInputChange}
                placeholder="Spouse, Parent, Friend"
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Emergency Phone */}
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                Emergency Phone Number
              </label>
              <input
                name="emergency_contact"
                value={formData.emergency_contact}
                onChange={handleInputChange}
                className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
              />
            </div>

            {/* Password (Only on create) */}
            {!editEmployeeId && (
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                  Access Password
                </label>
                <input
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-850 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 dark:border-slate-800 px-4 py-2 text-sm font-semibold text-slate-750 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2 text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20 disabled:opacity-50"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save Employee'}
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
};

export default Employees;
