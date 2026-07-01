import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { employeeApi, workInfoApi, bankDetailsApi } from '../api';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import { ArrowLeft, User, Briefcase, Landmark, AlertTriangle, ShieldCheck, Trophy, Edit, Trash2, Plus, Loader2, Calendar } from 'lucide-react';

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // Core employee state
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState({ type: '', message: '' });

  // Tab State: 'overview', 'workInfo', 'bankDetails', 'disciplinary', 'bonus'
  const [activeTab, setActiveTab] = useState('overview');

  // Sub-items states
  const [workInfoList, setWorkInfoList] = useState([]);
  const [bankDetailsList, setBankDetailsList] = useState([]);
  const [disciplinaryList, setDisciplinaryList] = useState([]);
  const [bonusPoints, setBonusPoints] = useState(null);

  // Sub-items loading states
  const [itemsLoading, setItemsLoading] = useState(false);

  // Modal Controls
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'workCreate', 'workEdit', 'bankCreate', 'bankEdit'
  const [selectedItemId, setSelectedItemId] = useState(null);

  // Sub-forms states
  const [workForm, setWorkForm] = useState({
    department: '',
    job_position: '',
    date_joined: '',
    contract_type: 'Full-time',
    salary: '',
  });

  const [bankForm, setBankForm] = useState({
    bank_name: '',
    account_number: '',
    routing_number: '',
    account_holder_name: '',
  });

  const fetchEmployeeData = async () => {
    setLoading(true);
    try {
      const res = await employeeApi.get(id);
      setEmployee(res.data);
    } catch (err) {
      console.error('Error fetching employee detail:', err);
      setAlertMsg({ type: 'error', message: 'Failed to retrieve employee data. Profile may not exist.' });
    } finally {
      setLoading(false);
    }
  };

  const fetchTabItems = async () => {
    setItemsLoading(true);
    try {
      if (activeTab === 'workInfo') {
        const res = await workInfoApi.list(1, 100);
        const filtered = (res.data.items || []).filter(item => item.employee_id === Number(id));
        setWorkInfoList(filtered);
      } else if (activeTab === 'bankDetails') {
        const res = await bankDetailsApi.list(1, 100);
        const filtered = (res.data.items || []).filter(item => item.employee_id === Number(id));
        setBankDetailsList(filtered);
      } else if (activeTab === 'disciplinary') {
        const res = await employeeApi.getEmployeeDisciplinaryActions(id);
        setDisciplinaryList(res.data || []);
      } else if (activeTab === 'bonus') {
        const res = await employeeApi.getEmployeeBonusPoints(id);
        setBonusPoints(res.data);
      }
    } catch (err) {
      console.error(`Error fetching data for tab ${activeTab}:`, err);
    } finally {
      setItemsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeeData();
  }, [id]);

  useEffect(() => {
    if (employee) {
      fetchTabItems();
    }
  }, [employee, activeTab]);

  // --- Work Information Actions ---
  const handleWorkInputChange = (e) => {
    setWorkForm({ ...workForm, [e.target.name]: e.target.value });
  };

  const openWorkCreate = () => {
    setSelectedItemId(null);
    setWorkForm({ department: '', job_position: '', date_joined: '', contract_type: 'Full-time', salary: '' });
    setModalType('workCreate');
    setModalOpen(true);
  };

  const openWorkEdit = (item) => {
    setSelectedItemId(item.id);
    setWorkForm({
      department: item.department || '',
      job_position: item.job_position || '',
      date_joined: item.date_joined || '',
      contract_type: item.contract_type || 'Full-time',
      salary: item.salary || '',
    });
    setModalType('workEdit');
    setModalOpen(true);
  };

  const handleWorkSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...workForm, employee_id: Number(id) };
      if (payload.salary !== '') payload.salary = parseFloat(payload.salary);
      else payload.salary = null;

      if (modalType === 'workEdit') {
        await workInfoApi.update(selectedItemId, payload);
        setAlertMsg({ type: 'success', message: 'Work information updated.' });
      } else {
        await workInfoApi.create(payload);
        setAlertMsg({ type: 'success', message: 'Work information created.' });
      }
      setModalOpen(false);
      fetchTabItems();
    } catch (err) {
      console.error('Error saving work information:', err);
      setAlertMsg({ type: 'error', message: 'Failed to save work information.' });
    }
  };

  const handleWorkDelete = async (itemId) => {
    if (!window.confirm('Delete this work contract information?')) return;
    try {
      await workInfoApi.delete(itemId);
      setAlertMsg({ type: 'success', message: 'Work details deleted.' });
      fetchTabItems();
    } catch (err) {
      console.error('Error deleting work info:', err);
      setAlertMsg({ type: 'error', message: 'Failed to delete work details.' });
    }
  };

  // --- Bank Details Actions ---
  const handleBankInputChange = (e) => {
    setBankForm({ ...bankForm, [e.target.name]: e.target.value });
  };

  const openBankCreate = () => {
    setSelectedItemId(null);
    setBankForm({ bank_name: '', account_number: '', routing_number: '', account_holder_name: `${employee?.employee_first_name} ${employee?.employee_last_name || ''}`.trim() });
    setModalType('bankCreate');
    setModalOpen(true);
  };

  const openBankEdit = (item) => {
    setSelectedItemId(item.id);
    setBankForm({
      bank_name: item.bank_name || '',
      account_number: item.account_number || '',
      routing_number: item.routing_number || '',
      account_holder_name: item.account_holder_name || '',
    });
    setModalType('bankEdit');
    setModalOpen(true);
  };

  const handleBankSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...bankForm, employee_id: Number(id) };
      if (modalType === 'bankEdit') {
        await bankDetailsApi.update(selectedItemId, payload);
        setAlertMsg({ type: 'success', message: 'Bank account updated.' });
      } else {
        await bankDetailsApi.create(payload);
        setAlertMsg({ type: 'success', message: 'Bank account added.' });
      }
      setModalOpen(false);
      fetchTabItems();
    } catch (err) {
      console.error('Error saving bank account:', err);
      setAlertMsg({ type: 'error', message: 'Failed to save bank account details.' });
    }
  };

  const handleBankDelete = async (itemId) => {
    if (!window.confirm('Delete this bank account?')) return;
    try {
      await bankDetailsApi.delete(itemId);
      setAlertMsg({ type: 'success', message: 'Bank details deleted.' });
      fetchTabItems();
    } catch (err) {
      console.error('Error deleting bank info:', err);
      setAlertMsg({ type: 'error', message: 'Failed to delete bank info.' });
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-sky-600" />
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 font-semibold">Retrieving employee file...</p>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="py-20 text-left space-y-6">
        <button onClick={() => navigate('/employees')} className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </button>
        <Alert type="error" message="Employee profile not found or server connection failed." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Top Navigation Row */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4 text-left">
        <button 
          onClick={() => navigate('/employees')} 
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 dark:text-slate-450 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
          Back to Directory
        </button>

        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${
            employee.is_active
              ? 'bg-emerald-100/65 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-450 dark:border-emerald-900/30'
              : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800'
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${employee.is_active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            {employee.is_active ? 'Active Profile' : 'Inactive'}
          </span>
        </div>
      </div>

      {alertMsg.message && (
        <Alert 
          type={alertMsg.type} 
          message={alertMsg.message} 
          onClose={() => setAlertMsg({ type: '', message: '' })} 
        />
      )}

      {/* Profile Header Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6 transition-colors text-left">
        <div className="h-20 w-20 rounded-full bg-sky-100 dark:bg-sky-950 flex items-center justify-center text-sky-700 dark:text-sky-300 font-extrabold text-3xl border border-sky-200 dark:border-sky-800 shadow-sm shrink-0">
          {employee.employee_first_name[0].toUpperCase()}
        </div>
        <div className="flex-1 space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-none">
            {employee.employee_first_name} {employee.employee_last_name || ''}
          </h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">{employee.email}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500 font-semibold pt-1">
            <span>Badge: <strong className="text-slate-600 dark:text-slate-350">{employee.badge_id || 'N/A'}</strong></span>
            <span>•</span>
            <span>Phone: <strong className="text-slate-600 dark:text-slate-350">{employee.phone}</strong></span>
          </div>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
        {[
          { id: 'overview', name: 'Personal Overview', icon: User },
          { id: 'workInfo', name: 'Work Info', icon: Briefcase },
          { id: 'bankDetails', name: 'Bank Accounts', icon: Landmark },
          { id: 'disciplinary', name: 'Disciplinary Records', icon: AlertTriangle },
          { id: 'bonus', name: 'Bonus points', icon: Trophy }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setAlertMsg({ type: '', message: '' }); }}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-bold whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-sky-600 text-sky-600 dark:text-sky-400 dark:border-sky-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-250'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Active Tab Contents */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm transition-colors text-left">
        
        {/* LOADING SUBTAB */}
        {itemsLoading && (
          <div className="py-12 flex flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-semibold">Updating tab entries...</p>
          </div>
        )}

        {!itemsLoading && (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                
                {/* Personal Information */}
                <div>
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Identity Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Date of Birth</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.dob ? new Date(employee.dob).toLocaleDateString() : 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Gender</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block capitalize">
                        {employee.gender || 'male'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Marital Status</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block capitalize">
                        {employee.marital_status || 'single'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Children Count</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.children !== null && employee.children !== undefined ? employee.children : '0'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Highest Qualification</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.qualification || 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Experience (Years)</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.experience ? `${employee.experience} Years` : '0 Years'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Location Information */}
                <div className="pt-4">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Address Location
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="sm:col-span-2">
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Street Address</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.address || 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">City</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.city || 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">State / Province</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.state || 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Country</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.country || 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Zip / Postal Code</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.zip || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Emergency Contact */}
                <div className="pt-4">
                  <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">
                    Emergency Contact
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Contact Name</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.emergency_contact_name || 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Relationship</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.emergency_contact_relation || 'Unspecified'}
                      </span>
                    </div>
                    <div>
                      <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Phone Number</span>
                      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 block">
                        {employee.emergency_contact || 'Unspecified'}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* WORK INFORMATION TAB */}
            {activeTab === 'workInfo' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Contracts & Work Info</h3>
                  <button
                    onClick={openWorkCreate}
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 text-xs font-bold transition-all shadow-sm shadow-sky-600/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Work Info
                  </button>
                </div>

                {workInfoList.length === 0 ? (
                  <div className="py-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20">
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold">No work information profile exists for this employee.</p>
                    <button 
                      onClick={openWorkCreate} 
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      Create first record &rarr;
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {workInfoList.map((item) => (
                      <div key={item.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/10 flex flex-col sm:flex-row justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold text-slate-900 dark:text-white">{item.job_position}</span>
                            <span className="px-2 py-0.5 rounded-full text-xxs font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-400">
                              {item.contract_type}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-6 text-xs text-slate-500 dark:text-slate-400">
                            <div>
                              <span className="text-xxs font-bold text-slate-400 dark:text-slate-550 block">Department</span>
                              <strong className="text-slate-700 dark:text-slate-300 font-bold">{item.department}</strong>
                            </div>
                            <div>
                              <span className="text-xxs font-bold text-slate-400 dark:text-slate-550 block">Date Joined</span>
                              <strong className="text-slate-700 dark:text-slate-300 font-bold">
                                {item.date_joined ? new Date(item.date_joined).toLocaleDateString() : 'N/A'}
                              </strong>
                            </div>
                            <div>
                              <span className="text-xxs font-bold text-slate-400 dark:text-slate-550 block">Base Salary</span>
                              <strong className="text-slate-700 dark:text-slate-300 font-bold">
                                {item.salary ? `$${item.salary.toLocaleString()}` : 'Hidden/Unset'}
                              </strong>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => openWorkEdit(item)}
                            className="rounded-lg p-2 border border-slate-255 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-550 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleWorkDelete(item.id)}
                            className="rounded-lg p-2 border border-slate-255 hover:bg-red-50 dark:border-slate-800 dark:hover:bg-red-950/20 text-slate-550 hover:text-red-650 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BANK DETAILS TAB */}
            {activeTab === 'bankDetails' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-455 uppercase tracking-wider">Bank Accounts & Routing</h3>
                  <button
                    onClick={openBankCreate}
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 text-xs font-bold transition-all shadow-sm shadow-sky-600/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Bank account
                  </button>
                </div>

                {bankDetailsList.length === 0 ? (
                  <div className="py-10 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20">
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold">No bank account details registered.</p>
                    <button 
                      onClick={openBankCreate} 
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      Register account &rarr;
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {bankDetailsList.map((item) => (
                      <div key={item.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/10 flex flex-col sm:flex-row justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-slate-900 dark:text-white">{item.bank_name}</span>
                          </div>
                          
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-2 gap-x-6 text-xs text-slate-500 dark:text-slate-400">
                            <div>
                              <span className="text-xxs font-bold text-slate-400 dark:text-slate-550 block">Account Holder</span>
                              <strong className="text-slate-700 dark:text-slate-300 font-bold">{item.account_holder_name}</strong>
                            </div>
                            <div>
                              <span className="text-xxs font-bold text-slate-400 dark:text-slate-550 block">Account Number</span>
                              <strong className="text-slate-700 dark:text-slate-300 font-bold font-mono">{item.account_number}</strong>
                            </div>
                            <div>
                              <span className="text-xxs font-bold text-slate-400 dark:text-slate-550 block">Routing Number</span>
                              <strong className="text-slate-700 dark:text-slate-300 font-bold font-mono">{item.routing_number || 'N/A'}</strong>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => openBankEdit(item)}
                            className="rounded-lg p-2 border border-slate-255 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 text-slate-555 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleBankDelete(item.id)}
                            className="rounded-lg p-2 border border-slate-255 hover:bg-red-50 dark:border-slate-800 dark:hover:bg-red-950/20 text-slate-555 hover:text-red-650 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* DISCIPLINARY ACTIONS TAB */}
            {activeTab === 'disciplinary' && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-455 uppercase tracking-wider">Disciplinary Actions History</h3>
                </div>

                {disciplinaryList.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 flex flex-col items-center">
                    <ShieldCheck className="h-10 w-10 text-emerald-500 mb-2" />
                    <p className="text-sm text-slate-900 dark:text-white font-semibold">No disciplinary violations</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">This employee has a clean performance and attendance ledger record.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {disciplinaryList.map((action) => (
                      <div key={action.id} className="p-4 rounded-xl border border-red-200/60 dark:border-red-900/35 bg-red-500/5 flex items-start gap-4">
                        <AlertTriangle className="h-5 w-5 text-red-550 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-x-3">
                            <span className="font-bold text-red-800 dark:text-red-400 text-sm">
                              {action.action_type_title}
                            </span>
                            <span className="text-xxs text-slate-400 dark:text-slate-500">
                              Issued: {new Date(action.created_at || Date.now()).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-350">{action.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BONUS POINTS TAB */}
            {activeTab === 'bonus' && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-455 uppercase tracking-wider">Employee Loyalty & Bonus Points</h3>
                </div>

                <div className="max-w-md mx-auto rounded-2xl border border-slate-200 dark:border-slate-800 p-6 bg-slate-50/30 dark:bg-slate-950/10 flex items-center gap-6">
                  <div className="h-16 w-16 rounded-full bg-amber-500/10 dark:bg-amber-500/5 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-sm shrink-0">
                    <Trophy className="h-8 w-8" />
                  </div>
                  <div className="text-left space-y-1">
                    <span className="text-xxs font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">Accrued Points</span>
                    <h3 className="text-3xl font-black text-slate-900 dark:text-white leading-none">
                      {bonusPoints?.points || 0}
                    </h3>
                    <p className="text-xxs text-slate-500 dark:text-slate-400 pt-1">
                      Condition: <strong className="text-slate-700 dark:text-slate-300">{bonusPoints?.encashment_condition || 'No conditions'}</strong>
                    </p>
                    {bonusPoints?.reason && (
                      <p className="text-xxs text-slate-400 dark:text-slate-500 italic">
                        Reason: "{bonusPoints.reason}"
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

      </div>

      {/* Popups & Modals */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalType.startsWith('work')
            ? (modalType === 'workCreate' ? 'Add Contract Work Information' : 'Edit Work Information')
            : (modalType === 'bankCreate' ? 'Add Bank Account Details' : 'Edit Bank Account Details')
        }
      >
        {/* WORK INFO FORM */}
        {modalType.startsWith('work') && (
          <form onSubmit={handleWorkSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Department</label>
                <input
                  name="department"
                  required
                  value={workForm.department}
                  onChange={handleWorkInputChange}
                  placeholder="Engineering, Sales, etc."
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Job Position</label>
                <input
                  name="job_position"
                  required
                  value={workForm.job_position}
                  onChange={handleWorkInputChange}
                  placeholder="Software Engineer, Manager..."
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Contract Type</label>
                <select
                  name="contract_type"
                  value={workForm.contract_type}
                  onChange={handleWorkInputChange}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Base Salary (USD)</label>
                <input
                  name="salary"
                  type="number"
                  value={workForm.salary}
                  onChange={handleWorkInputChange}
                  placeholder="95000"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Date Joined</label>
                <input
                  name="date_joined"
                  type="date"
                  required
                  value={workForm.date_joined}
                  onChange={handleWorkInputChange}
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-850 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-850 px-4 py-2 text-sm font-semibold text-slate-750 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2 text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20"
              >
                Save Details
              </button>
            </div>
          </form>
        )}

        {/* BANK INFO FORM */}
        {modalType.startsWith('bank') && (
          <form onSubmit={handleBankSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Account Holder Name</label>
                <input
                  name="account_holder_name"
                  required
                  value={bankForm.account_holder_name}
                  onChange={handleBankInputChange}
                  placeholder="Sarah Connor"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Bank Name</label>
                <input
                  name="bank_name"
                  required
                  value={bankForm.bank_name}
                  onChange={handleBankInputChange}
                  placeholder="Chase Bank, Wells Fargo, etc."
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Account Number</label>
                <input
                  name="account_number"
                  required
                  value={bankForm.account_number}
                  onChange={handleBankInputChange}
                  placeholder="1234567890"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors font-mono"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Routing Number</label>
                <input
                  name="routing_number"
                  required
                  value={bankForm.routing_number}
                  onChange={handleBankInputChange}
                  placeholder="987654321"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors font-mono"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-850 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-855 px-4 py-2 text-sm font-semibold text-slate-755 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-855 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2 text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20"
              >
                Save Details
              </button>
            </div>
          </form>
        )}
      </Modal>

    </div>
  );
};

export default EmployeeDetail;
