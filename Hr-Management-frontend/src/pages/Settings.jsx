import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  accessibilityApi, ldapApi, outlookApi, tagsApi, 
  actionTypesApi, policiesApi, generalSettingsApi, 
  profileEditFeaturesApi, employeeApi 
} from '../api';
import Alert from '../components/Alert';
import Modal from '../components/Modal';
import { 
  Sliders, Link2, FileText, Settings, Tags, 
  Plus, Edit, Trash2, ShieldAlert, Loader2, Save
} from 'lucide-react';

const SettingsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'integrations';

  const [alertMsg, setAlertMsg] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  // Data states
  const [ldapList, setLdapList] = useState([]);
  const [outlookList, setOutlookList] = useState([]);
  const [accessibilityList, setAccessibilityList] = useState([]);
  const [policiesList, setPoliciesList] = useState([]);
  const [tagsList, setTagsList] = useState([]);
  const [actionTypesList, setActionTypesList] = useState([]);
  const [generalList, setGeneralList] = useState([]);
  const [profileFeatures, setProfileFeatures] = useState(null);
  const [employees, setEmployees] = useState([]); // Needed for selects

  // Modal Control
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'ldap', 'outlook', 'access', 'policy', 'tag', 'actionType'
  const [selectedItemId, setSelectedItemId] = useState(null);

  // Form states
  const [ldapForm, setLdapForm] = useState({ server_url: '', base_dn: '', bind_dn: '' });
  const [outlookForm, setOutlookForm] = useState({ outlook_client_id: '', outlook_email: '', outlook_display_name: '', is_primary: false });
  const [accessForm, setAccessForm] = useState({ feature: '', filter: '', exclude_all: false, is_enabled: true });
  const [policyForm, setPolicyForm] = useState({ title: '', body: '', is_visible_to_all: true });
  const [tagForm, setTagForm] = useState({ title: '', color: '#3B82F6' });
  const [actionTypeForm, setActionTypeForm] = useState({ title: '', action_type: 'disciplinary', block_option: false });

  // General Settings inputs
  const [generalForm, setGeneralForm] = useState({ badge_id_prefix: 'EMP', company_id: '' });
  const [profileFeatureEnabled, setProfileFeatureEnabled] = useState(false);

  const switchTab = (tabId) => {
    setSearchParams({ tab: tabId });
    setAlertMsg({ type: '', message: '' });
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // Load directory employees for general form dropdowns
      const empRes = await employeeApi.list(1, 1000);
      setEmployees(empRes.data.items || []);

      if (currentTab === 'integrations') {
        const ldapRes = await ldapApi.list(1, 100);
        setLdapList(ldapRes.data.items || []);
        const outRes = await outlookApi.list(1, 100);
        setOutlookList(outRes.data.items || []);
      } else if (currentTab === 'accessibility') {
        const accRes = await accessibilityApi.list(1, 100);
        setAccessibilityList(accRes.data.items || []);
      } else if (currentTab === 'policies') {
        const polRes = await policiesApi.list(1, 100);
        setPoliciesList(polRes.data.items || []);
      } else if (currentTab === 'general') {
        const genRes = await generalSettingsApi.list(1, 100);
        const list = genRes.data.items || [];
        setGeneralList(list);
        if (list.length > 0) {
          setGeneralForm({ badge_id_prefix: list[0].badge_id_prefix, company_id: list[0].company_id || '' });
        }
        const profRes = await profileEditFeaturesApi.list(1, 100);
        const profList = profRes.data.items || [];
        if (profList.length > 0) {
          setProfileFeatures(profList[0]);
          setProfileFeatureEnabled(profList[0].is_enabled);
        }
      } else if (currentTab === 'metadata') {
        const tagsRes = await tagsApi.list(1, 100);
        setTagsList(tagsRes.data.items || []);
        const actRes = await actionTypesApi.list(1, 100);
        setActionTypesList(actRes.data.items || []);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      setAlertMsg({ type: 'error', message: 'Failed to retrieve settings details.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentTab]);

  // --- DELETE ACTIONS ---
  const handleDelete = async (api, itemId, name) => {
    if (!window.confirm(`Are you sure you want to delete this ${name}?`)) return;
    try {
      await api.delete(itemId);
      setAlertMsg({ type: 'success', message: `Deleted ${name} successfully.` });
      loadData();
    } catch (err) {
      console.error(err);
      setAlertMsg({ type: 'error', message: `Failed to delete ${name}.` });
    }
  };

  // --- SUBMISSIONS ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalType === 'ldap') {
        if (selectedItemId) {
          await ldapApi.update(selectedItemId, ldapForm);
        } else {
          await ldapApi.create(ldapForm);
        }
      } else if (modalType === 'outlook') {
        if (selectedItemId) {
          await outlookApi.update(selectedItemId, outlookForm);
        } else {
          await outlookApi.create(outlookForm);
        }
      } else if (modalType === 'access') {
        const payload = { ...accessForm };
        if (typeof payload.filter === 'string') {
          try {
            payload.filter = payload.filter ? JSON.parse(payload.filter) : {};
          } catch (e) {
            setAlertMsg({ type: 'error', message: 'Filter field must be a valid JSON object or empty.' });
            return;
          }
        }
        if (selectedItemId) {
          await accessibilityApi.update(selectedItemId, payload);
        } else {
          await accessibilityApi.create(payload);
        }
      } else if (modalType === 'policy') {
        if (selectedItemId) {
          await policiesApi.update(selectedItemId, policyForm);
        } else {
          await policiesApi.create(policyForm);
        }
      } else if (modalType === 'tag') {
        if (selectedItemId) {
          await tagsApi.update(selectedItemId, tagForm);
        } else {
          await tagsApi.create(tagForm);
        }
      } else if (modalType === 'actionType') {
        if (selectedItemId) {
          await actionTypesApi.update(selectedItemId, actionTypeForm);
        } else {
          await actionTypesApi.create(actionTypeForm);
        }
      }

      setAlertMsg({ type: 'success', message: 'Settings saved successfully.' });
      setModalOpen(false);
      loadData();
    } catch (err) {
      console.error(err);
      setAlertMsg({ type: 'error', message: 'Failed to apply configurations.' });
    }
  };

  // --- SAVE GENERAL SETTINGS ---
  const saveGeneralSettings = async (e) => {
    e.preventDefault();
    try {
      const companyIdVal = generalForm.company_id === '' ? null : parseInt(generalForm.company_id, 10);
      if (generalList.length > 0) {
        await generalSettingsApi.update(generalList[0].id, {
          badge_id_prefix: generalForm.badge_id_prefix,
          company_id: companyIdVal
        });
      } else {
        await generalSettingsApi.create({
          badge_id_prefix: generalForm.badge_id_prefix,
          company_id: companyIdVal
        });
      }

      if (profileFeatures) {
        await profileEditFeaturesApi.update(profileFeatures.id, { is_enabled: profileFeatureEnabled });
      } else {
        await profileEditFeaturesApi.create({ is_enabled: profileFeatureEnabled });
      }

      setAlertMsg({ type: 'success', message: 'General settings updated.' });
      loadData();
    } catch (err) {
      console.error(err);
      setAlertMsg({ type: 'error', message: 'Failed to update settings.' });
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="text-left">
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">Settings & Integrations</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Configure security accesses, LDAP sync pools, outlook credentials, and policy directives.
        </p>
      </div>

      {alertMsg.message && (
        <Alert 
          type={alertMsg.type} 
          message={alertMsg.message} 
          onClose={() => setAlertMsg({ type: '', message: '' })} 
        />
      )}

      {/* Main Tabbed Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto gap-2">
        {[
          { id: 'integrations', name: 'Integrations (LDAP / Azure)', icon: Link2 },
          { id: 'accessibility', name: 'Accessibility Filters', icon: Sliders },
          { id: 'policies', name: 'Company Policies', icon: FileText },
          { id: 'metadata', name: 'System Metadata', icon: Tags },
          { id: 'general', name: 'General Settings', icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => switchTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-bold whitespace-nowrap transition-colors ${
                currentTab === tab.id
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

      {/* Card Content container */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 shadow-sm transition-colors text-left min-h-[400px]">
        
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-sky-600" />
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-semibold">Retrieving settings database...</p>
          </div>
        ) : (
          <>
            
            {/* INTEGRATIONS TAB */}
            {currentTab === 'integrations' && (
              <div className="space-y-8">
                
                {/* LDAP Services */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider">LDAP Directories</h3>
                    <button
                      onClick={() => {
                        setSelectedItemId(null);
                        setLdapForm({ server_url: '', base_dn: '', bind_dn: '' });
                        setModalType('ldap');
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      <Plus className="h-3 w-3" /> Add LDAP Pool
                    </button>
                  </div>

                  {ldapList.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-4">No LDAP connections set up.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {ldapList.map(item => (
                        <div key={item.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-950/25 flex justify-between items-start gap-4">
                          <div>
                            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.server_url}</p>
                            <p className="text-xxs text-slate-400 mt-1">Base DN: <code className="bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded">{item.base_dn}</code></p>
                            <p className="text-xxs text-slate-400 mt-1">Bind DN: <code className="bg-slate-100 dark:bg-slate-900 px-1 py-0.5 rounded">{item.bind_dn}</code></p>
                          </div>
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => {
                                setSelectedItemId(item.id);
                                setLdapForm({ server_url: item.server_url, base_dn: item.base_dn, bind_dn: item.bind_dn });
                                setModalType('ldap');
                                setModalOpen(true);
                              }}
                              className="rounded p-1 hover:bg-slate-150 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(ldapApi, item.id, 'LDAP Directory')}
                              className="rounded p-1 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-550 hover:text-red-650"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Outlook integration */}
                <div className="space-y-4 pt-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Outlook Azure Syncs</h3>
                    <button
                      onClick={() => {
                        setSelectedItemId(null);
                        setOutlookForm({ outlook_client_id: '', outlook_email: '', outlook_display_name: '', is_primary: false });
                        setModalType('outlook');
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      <Plus className="h-3 w-3" /> Add Azure Config
                    </button>
                  </div>

                  {outlookList.length === 0 ? (
                    <p className="text-xs text-slate-500 italic py-4">No Outlook integrations configure.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {outlookList.map(item => (
                        <div key={item.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-950/25 flex justify-between items-start gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{item.outlook_display_name}</p>
                              {item.is_primary && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-150 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-450 text-[10px] font-bold">
                                  Primary
                                </span>
                              )}
                            </div>
                            <p className="text-xxs text-slate-400 mt-1">Client ID: <span className="font-mono">{item.outlook_client_id || 'None'}</span></p>
                            <p className="text-xxs text-slate-400 mt-1">Email: <span className="font-medium text-slate-650 dark:text-slate-350">{item.outlook_email}</span></p>
                          </div>
                          <div className="flex gap-1.5 shrink-0">
                            <button
                              onClick={() => {
                                setSelectedItemId(item.id);
                                setOutlookForm({ outlook_client_id: item.outlook_client_id || '', outlook_email: item.outlook_email || '', outlook_display_name: item.outlook_display_name || '', is_primary: item.is_primary });
                                setModalType('outlook');
                                setModalOpen(true);
                              }}
                              className="rounded p-1 hover:bg-slate-150 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(outlookApi, item.id, 'Outlook Configuration')}
                              className="rounded p-1 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-550 hover:text-red-650"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* ACCESSIBILITY TAB */}
            {currentTab === 'accessibility' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Accessibility Feature Controls</h3>
                  <button
                    onClick={() => {
                      setSelectedItemId(null);
                      setAccessForm({ feature: '', filter: '', exclude_all: false, is_enabled: true });
                      setModalType('access');
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 text-xs font-bold transition-all shadow-sm shadow-sky-600/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Switch
                  </button>
                </div>

                {accessibilityList.length === 0 ? (
                  <p className="text-xs text-slate-550 italic py-10">No custom feature switches active.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {accessibilityList.map(item => (
                      <div key={item.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-850 bg-slate-50/10 dark:bg-slate-950/15 flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-bold text-slate-900 dark:text-white">{item.feature}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xxs font-bold ${
                              item.is_enabled 
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-450' 
                                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400'
                            }`}>
                              {item.is_enabled ? 'Enabled' : 'Disabled'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-450">
                            Exclude all: <strong className="text-slate-700 dark:text-slate-300 capitalize">{String(item.exclude_all)}</strong>
                          </p>
                          <div className="text-xxs text-slate-450">
                            Filter JSON: <code className="bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded font-mono block max-w-xs truncate">{JSON.stringify(item.filter)}</code>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedItemId(item.id);
                              setAccessForm({ 
                                feature: item.feature, 
                                filter: JSON.stringify(item.filter || {}), 
                                exclude_all: item.exclude_all, 
                                is_enabled: item.is_enabled 
                              });
                              setModalType('access');
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 transition-colors"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(accessibilityApi, item.id, 'Accessibility Switch')}
                            className="rounded-lg p-2 border border-slate-200 dark:border-slate-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-550 hover:text-red-650 transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* POLICIES TAB */}
            {currentTab === 'policies' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Company Guidelines & Policies</h3>
                  <button
                    onClick={() => {
                      setSelectedItemId(null);
                      setPolicyForm({ title: '', body: '', is_visible_to_all: true });
                      setModalType('policy');
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-3 py-1.5 text-xs font-bold transition-all shadow-sm shadow-sky-600/10"
                  >
                    <Plus className="h-3.5 w-3.5" /> Create Policy
                  </button>
                </div>

                {policiesList.length === 0 ? (
                  <p className="text-xs text-slate-550 italic py-10">No policies registered.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {policiesList.map(item => (
                      <div key={item.id} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-850 bg-slate-50/10 dark:bg-slate-950/15 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-base font-bold text-slate-900 dark:text-white">{item.title}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              item.is_visible_to_all 
                                ? 'bg-sky-100 text-sky-850 dark:bg-sky-950 dark:text-sky-400' 
                                : 'bg-amber-100 text-amber-850 dark:bg-amber-950 dark:text-amber-400'
                            }`}>
                              {item.is_visible_to_all ? 'Global' : 'Internal'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-3">
                            {item.body}
                          </p>
                        </div>

                        <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-850">
                          <button
                            onClick={() => {
                              setSelectedItemId(item.id);
                              setPolicyForm({ title: item.title, body: item.body || '', is_visible_to_all: item.is_visible_to_all });
                              setModalType('policy');
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 hover:bg-slate-150 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900"
                            title="Edit"
                          >
                            <Edit className="h-4.5 w-4.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(policiesApi, item.id, 'Policy')}
                            className="rounded-lg p-1.5 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-550 hover:text-red-650"
                            title="Delete"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SYSTEM METADATA TAB */}
            {currentTab === 'metadata' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* Employee Tags */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Employee Tags</h3>
                    <button
                      onClick={() => {
                        setSelectedItemId(null);
                        setTagForm({ title: '', color: '#3B82F6' });
                        setModalType('tag');
                        setModalOpen(true);
                      }}
                      className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      + Add Tag
                    </button>
                  </div>

                  {tagsList.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No tags defined.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2.5">
                      {tagsList.map(tag => (
                        <div 
                          key={tag.id} 
                          style={{ borderColor: tag.color + '40', backgroundColor: tag.color + '15' }}
                          className="flex items-center gap-2 border rounded-full pl-3 pr-1.5 py-1 text-xs font-bold"
                        >
                          <span style={{ backgroundColor: tag.color }} className="h-2 w-2 rounded-full" />
                          <span style={{ color: tag.color }}>{tag.title}</span>
                          <button 
                            onClick={() => handleDelete(tagsApi, tag.id, 'Employee Tag')}
                            className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 font-bold px-0.5 rounded"
                          >
                            &times;
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Disciplinary Action Types */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-455 uppercase tracking-wider">Disciplinary Types</h3>
                    <button
                      onClick={() => {
                        setSelectedItemId(null);
                        setActionTypeForm({ title: '', action_type: 'disciplinary', block_option: false });
                        setModalType('actionType');
                        setModalOpen(true);
                      }}
                      className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      + Add Type
                    </button>
                  </div>

                  {actionTypesList.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No custom action categories set up.</p>
                  ) : (
                    <div className="space-y-2">
                      {actionTypesList.map(item => (
                        <div key={item.id} className="p-3 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-950/25 flex justify-between items-center gap-4">
                          <div>
                            <span className="font-bold text-slate-800 dark:text-slate-200 text-xs">{item.title}</span>
                            <span className="text-[10px] uppercase font-bold text-slate-450 dark:text-slate-500 block mt-0.5">
                              Option Block: <strong className="font-bold text-slate-600 dark:text-slate-350">{String(item.block_option)}</strong>
                            </span>
                          </div>
                          <div className="flex gap-1.5">
                            <button
                              onClick={() => {
                                setSelectedItemId(item.id);
                                setActionTypeForm({ title: item.title, action_type: item.action_type || 'disciplinary', block_option: item.block_option });
                                setModalType('actionType');
                                setModalOpen(true);
                              }}
                              className="rounded p-1 hover:bg-slate-150 dark:hover:bg-slate-800 text-slate-500"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(actionTypesApi, item.id, 'Disciplinary Action Type')}
                              className="rounded p-1 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-550 hover:text-red-650"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* GENERAL SETTINGS TAB */}
            {currentTab === 'general' && (
              <form onSubmit={saveGeneralSettings} className="space-y-6 max-w-lg">
                <div className="pb-3 border-b border-slate-100 dark:border-slate-850">
                  <h3 className="text-sm font-bold text-slate-450 uppercase tracking-wider">Identity Prefixes & Permissions</h3>
                </div>

                <div className="space-y-5">
                  {/* Badge prefix */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">
                      Badge ID Prefix Format
                    </label>
                    <input
                      name="badge_id_prefix"
                      type="text"
                      required
                      value={generalForm.badge_id_prefix}
                      onChange={(e) => setGeneralForm({ ...generalForm, badge_id_prefix: e.target.value })}
                      placeholder="EMP"
                      className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                    />
                    <p className="text-xxs text-slate-400 dark:text-slate-500 mt-1.5 leading-normal">
                      This prefix is prepended when generating new employee badge serial keys automatically (e.g. EMP-004).
                    </p>
                  </div>

                  {/* Profile Edit switches */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-250">Allow Self Profile Edits</h4>
                      <p className="text-xxs text-slate-400 dark:text-slate-500 mt-1 max-w-xs">
                        Allow non-admin standard employee users to update their own address details, phones, and qualifications.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProfileFeatureEnabled(!profileFeatureEnabled)}
                      className={`relative inline-flex h-5.5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${profileFeatureEnabled ? 'bg-sky-600' : 'bg-slate-200 dark:bg-slate-800'}`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${profileFeatureEnabled ? 'translate-x-4.5' : 'translate-x-0'}`}
                      />
                    </button>
                  </div>

                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 hover:bg-sky-500 px-5 py-2.5 text-sm font-bold text-white transition-all shadow-md shadow-sky-600/20"
                  >
                    <Save className="h-4 w-4" />
                    Save General Settings
                  </button>
                </div>

              </form>
            )}

          </>
        )}

      </div>

      {/* Forms Modals Popup */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalType === 'ldap' ? (selectedItemId ? 'Edit LDAP Settings' : 'Create LDAP Settings') :
          modalType === 'outlook' ? (selectedItemId ? 'Edit Outlook Settings' : 'Create Outlook Settings') :
          modalType === 'access' ? (selectedItemId ? 'Edit Accessibility Switch' : 'Create Accessibility Switch') :
          modalType === 'policy' ? (selectedItemId ? 'Edit Policy Guideline' : 'Create Policy Guideline') :
          modalType === 'tag' ? (selectedItemId ? 'Edit Employee Tag' : 'Create Employee Tag') :
          'Edit Disciplinary Type'
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* LDAP CONFIG */}
          {modalType === 'ldap' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Server URL</label>
                <input
                  type="text"
                  required
                  value={ldapForm.server_url}
                  onChange={(e) => setLdapForm({ ...ldapForm, server_url: e.target.value })}
                  placeholder="ldap://ldap.company.com:389"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Base DN</label>
                <input
                  type="text"
                  required
                  value={ldapForm.base_dn}
                  onChange={(e) => setLdapForm({ ...ldapForm, base_dn: e.target.value })}
                  placeholder="dc=company,dc=com"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Bind DN (Access Credentials)</label>
                <input
                  type="text"
                  required
                  value={ldapForm.bind_dn}
                  onChange={(e) => setLdapForm({ ...ldapForm, bind_dn: e.target.value })}
                  placeholder="cn=admin,dc=company,dc=com"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
            </div>
          )}

          {/* OUTLOOK CONFIG */}
          {modalType === 'outlook' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Outlook Connection Name</label>
                <input
                  type="text"
                  required
                  value={outlookForm.outlook_display_name}
                  onChange={(e) => setOutlookForm({ ...outlookForm, outlook_display_name: e.target.value })}
                  placeholder="HR Sync Sync"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Outlook Email</label>
                <input
                  type="email"
                  required
                  value={outlookForm.outlook_email}
                  onChange={(e) => setOutlookForm({ ...outlookForm, outlook_email: e.target.value })}
                  placeholder="outlook-sync@company.com"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Outlook Client ID</label>
                <input
                  type="text"
                  value={outlookForm.outlook_client_id}
                  onChange={(e) => setOutlookForm({ ...outlookForm, outlook_client_id: e.target.value })}
                  placeholder="Azure Active Directory client key ID"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="is_primary"
                  checked={outlookForm.is_primary}
                  onChange={(e) => setOutlookForm({ ...outlookForm, is_primary: e.target.checked })}
                  className="rounded border-slate-350 dark:border-slate-800 text-sky-600 focus:ring-sky-600/50"
                />
                <label htmlFor="is_primary" className="text-xs font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                  Mark as primary system Outlook configuration
                </label>
              </div>
            </div>
          )}

          {/* ACCESSIBILITY FEATURE */}
          {modalType === 'access' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Feature Name</label>
                <input
                  type="text"
                  required
                  value={accessForm.feature}
                  onChange={(e) => setAccessForm({ ...accessForm, feature: e.target.value })}
                  placeholder="e.g. Salary Fields View"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Search Filter (JSON String)</label>
                <textarea
                  value={accessForm.filter}
                  onChange={(e) => setAccessForm({ ...accessForm, filter: e.target.value })}
                  placeholder='{"role": "admin"}'
                  rows="3"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessForm.exclude_all}
                    onChange={(e) => setAccessForm({ ...accessForm, exclude_all: e.target.checked })}
                    className="rounded border-slate-350 dark:border-slate-800 text-sky-600"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Exclude All</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={accessForm.is_enabled}
                    onChange={(e) => setAccessForm({ ...accessForm, is_enabled: e.target.checked })}
                    className="rounded border-slate-350 dark:border-slate-800 text-sky-600"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-350">Is Enabled</span>
                </label>
              </div>
            </div>
          )}

          {/* POLICY GUIDELINE */}
          {modalType === 'policy' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Policy Title</label>
                <input
                  type="text"
                  required
                  value={policyForm.title}
                  onChange={(e) => setPolicyForm({ ...policyForm, title: e.target.value })}
                  placeholder="e.g. Remote Work Regulations"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Policy Details (Body Text)</label>
                <textarea
                  required
                  value={policyForm.body}
                  onChange={(e) => setPolicyForm({ ...policyForm, body: e.target.value })}
                  placeholder="Describe details..."
                  rows="6"
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="is_visible_to_all"
                  checked={policyForm.is_visible_to_all}
                  onChange={(e) => setPolicyForm({ ...policyForm, is_visible_to_all: e.target.checked })}
                  className="rounded border-slate-350 dark:border-slate-800 text-sky-600"
                />
                <label htmlFor="is_visible_to_all" className="text-xs font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                  Publish to all employees (Global visibility)
                </label>
              </div>
            </div>
          )}

          {/* EMPLOYEE TAG */}
          {modalType === 'tag' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Tag Title</label>
                <input
                  type="text"
                  required
                  value={tagForm.title}
                  onChange={(e) => setTagForm({ ...tagForm, title: e.target.value })}
                  placeholder="e.g. Remote, Urgent..."
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Hex Color Theme</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={tagForm.color}
                    onChange={(e) => setTagForm({ ...tagForm, color: e.target.value })}
                    className="h-9 w-12 rounded cursor-pointer bg-transparent border-0"
                  />
                  <input
                    type="text"
                    value={tagForm.color}
                    onChange={(e) => setTagForm({ ...tagForm, color: e.target.value })}
                    className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ACTION TYPES */}
          {modalType === 'actionType' && (
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-350 block mb-1">Action Type Title</label>
                <input
                  type="text"
                  required
                  value={actionTypeForm.title}
                  onChange={(e) => setActionTypeForm({ ...actionTypeForm, title: e.target.value })}
                  placeholder="e.g. Written Warning, Audit Alert..."
                  className="block w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-600/50 transition-colors"
                />
              </div>
              <div className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  id="block_option"
                  checked={actionTypeForm.block_option}
                  onChange={(e) => setActionTypeForm({ ...actionTypeForm, block_option: e.target.checked })}
                  className="rounded border-slate-350 dark:border-slate-800 text-sky-600"
                />
                <label htmlFor="block_option" className="text-xs font-bold text-slate-700 dark:text-slate-350 cursor-pointer">
                  Block employee system access when action type is issued
                </label>
              </div>
            </div>
          )}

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
              Apply Settings
            </button>
          </div>

        </form>
      </Modal>

    </div>
  );
};

export default SettingsPage;
