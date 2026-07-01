import axios from 'axios';

// API Base URL config
const BASE_URL = 'http://192.168.1.41';

// Axios instance
const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Configure mock state
// If backend health check fails, or API requests fail with network errors, we switch to Mock Mode.
let isMockMode = localStorage.getItem('app_mock_mode') === 'true';

export const setMockMode = (value) => {
  isMockMode = value;
  localStorage.setItem('app_mock_mode', String(value));
};

export const getMockMode = () => isMockMode;

// Add Authorization interceptor
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Request interceptor to catch network errors and prompt mock mode fallback
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Switch to mock mode if network/connection error
    if (!error.response && !originalRequest._retry) {
      console.warn('Network error: Switching to localStorage Mock Database mode.');
      setMockMode(true);
      // Reload page or let application handle state change
      window.dispatchEvent(new Event('mock-mode-changed'));
    }

    // Token refresh flow
    if (error.response && error.response.status === 401 && !originalRequest._retry && !isMockMode) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${BASE_URL}/api/v1/auth/refresh?refresh_token=${refreshToken}`);
          if (res.data && res.data.access_token) {
            localStorage.setItem('access_token', res.data.access_token);
            if (res.data.refresh_token) {
              localStorage.setItem('refresh_token', res.data.refresh_token);
            }
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${res.data.access_token}`;
            originalRequest.headers['Authorization'] = `Bearer ${res.data.access_token}`;
            return apiClient(originalRequest);
          }
        } catch (refreshError) {
          console.error('Refresh token expired or invalid', refreshError);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// ----------------------------------------------------
// LOCALSTORAGE MOCK DATABASE SEED & INTERACTION
// ----------------------------------------------------
const initializeMockDB = () => {
  if (!localStorage.getItem('db_initialized')) {
    const defaultUser = {
      id: 1,
      username: 'admin',
      email: 'admin@horilla.com',
      first_name: 'System',
      last_name: 'Administrator',
      is_staff: true,
      is_superuser: true,
      is_active: true,
      last_login: new Date().toISOString(),
    };

    const employees = [
      {
        id: 101,
        badge_id: 'EMP-001',
        employee_first_name: 'Sarah',
        employee_last_name: 'Connor',
        email: 'sarah.connor@sky.net',
        phone: '+1 (555) 123-4567',
        address: '123 Cyberdyne Way',
        city: 'Los Angeles',
        state: 'California',
        country: 'USA',
        zip: '90001',
        dob: '1985-05-12',
        gender: 'female',
        qualification: 'B.Sc. Computer Engineering',
        experience: 8,
        marital_status: 'single',
        children: 1,
        emergency_contact: '+1 (555) 987-6543',
        emergency_contact_name: 'John Connor',
        emergency_contact_relation: 'Son',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: 102,
        badge_id: 'EMP-002',
        employee_first_name: 'James',
        employee_last_name: 'Smith',
        email: 'james.smith@horilla.com',
        phone: '+1 (555) 234-5678',
        address: '456 Tech Boulevard',
        city: 'San Francisco',
        state: 'California',
        country: 'USA',
        zip: '94103',
        dob: '1990-11-23',
        gender: 'male',
        qualification: 'M.Sc. Human Resource Management',
        experience: 5,
        marital_status: 'married',
        children: 2,
        emergency_contact: '+1 (555) 765-4321',
        emergency_contact_name: 'Mary Smith',
        emergency_contact_relation: 'Wife',
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
        id: 103,
        badge_id: 'EMP-003',
        employee_first_name: 'Arvind',
        employee_last_name: 'Kumar',
        email: 'arvind.kumar@horilla.com',
        phone: '+91 98765 43210',
        address: '78 Ring Road',
        city: 'Bangalore',
        state: 'Karnataka',
        country: 'India',
        zip: '560001',
        dob: '1993-02-15',
        gender: 'male',
        qualification: 'B.Tech Information Technology',
        experience: 4,
        marital_status: 'single',
        children: 0,
        emergency_contact: '+91 98000 12345',
        emergency_contact_name: 'Raj Kumar',
        emergency_contact_relation: 'Father',
        is_active: false,
        created_at: new Date().toISOString(),
      }
    ];

    const workInfo = [
      { id: 1, employee_id: 101, department: 'Engineering', job_position: 'Senior Software Engineer', date_joined: '2020-03-01', contract_type: 'Full-time', salary: 120000 },
      { id: 2, employee_id: 102, department: 'Human Resources', job_position: 'HR Manager', date_joined: '2021-06-15', contract_type: 'Full-time', salary: 90000 },
      { id: 3, employee_id: 103, department: 'Support', job_position: 'IT Support Associate', date_joined: '2023-01-10', contract_type: 'Contract', salary: 45000 }
    ];

    const bankDetails = [
      { id: 1, employee_id: 101, bank_name: 'Chase Bank', account_number: '123456789', routing_number: '987654321', account_holder_name: 'Sarah Connor' },
      { id: 2, employee_id: 102, bank_name: 'Bank of America', account_number: '987654321', routing_number: '123456789', account_holder_name: 'James Smith' }
    ];

    const accessibility = [
      { id: 1, feature: 'Dark Mode', filter: {}, exclude_all: false, is_enabled: true, is_active: true, created_at: new Date().toISOString() },
      { id: 2, feature: 'Salary Fields Access', filter: { role: 'admin' }, exclude_all: false, is_enabled: true, is_active: true, created_at: new Date().toISOString() }
    ];

    const ldap = [
      { id: 1, server_url: 'ldap://ldap.company.com:389', base_dn: 'dc=company,dc=com', bind_dn: 'cn=admin,dc=company,dc=com', is_active: true, created_at: new Date().toISOString() }
    ];

    const outlook = [
      { id: 1, outlook_client_id: 'outlook-id-123', outlook_email: 'sync@company.com', outlook_display_name: 'HR Calendar Outlook Sync', is_primary: true, created_at: new Date().toISOString() }
    ];

    const notes = [
      { id: 1, employee_id: 101, description: 'Excellent performance during annual security audit.', updated_by_id: 1, is_active: true, created_at: new Date().toISOString() },
      { id: 2, employee_id: 102, description: 'Organized the winter team bonding event successfully.', updated_by_id: 1, is_active: true, created_at: new Date().toISOString() }
    ];

    const tags = [
      { id: 1, title: 'Onboarding', color: '#10B981', is_active: true, created_at: new Date().toISOString() },
      { id: 2, title: 'Management', color: '#3B82F6', is_active: true, created_at: new Date().toISOString() },
      { id: 3, title: 'Remote', color: '#8B5CF6', is_active: true, created_at: new Date().toISOString() }
    ];

    const actionTypes = [
      { id: 1, title: 'Warning', action_type: 'disciplinary', block_option: false, is_active: true, created_at: new Date().toISOString() },
      { id: 2, title: 'Suspension', action_type: 'disciplinary', block_option: true, is_active: true, created_at: new Date().toISOString() }
    ];

    const disciplinaryActions = [
      { id: 1, employee_id: 103, action_id: 1, title: 'Late Arrivals Warning', action_type: 'Warning', description: 'Repeated late clock-ins in the support department.', is_active: true, created_at: new Date().toISOString() }
    ];

    const bonusPoints = [
      { id: 1, employee_id: 101, points: 150, encashment_condition: 'Min 100 points', redeeming_points: 0, reason: 'Q1 Project delivery milestone', is_active: true, created_at: new Date().toISOString() },
      { id: 2, employee_id: 102, points: 50, encashment_condition: 'Min 100 points', redeeming_points: 0, reason: 'Employee of the month nominee', is_active: true, created_at: new Date().toISOString() }
    ];

    const policies = [
      { id: 1, title: 'Work From Home Policy', body: 'All employees are eligible for up to 2 days of remote work per week with supervisor approval.', is_visible_to_all: true, is_active: true, created_at: new Date().toISOString() },
      { id: 2, title: 'IT Code of Conduct', body: 'Confidentiality must be maintained at all times. Use of personal devices on business assets requires registration.', is_visible_to_all: true, is_active: true, created_at: new Date().toISOString() }
    ];

    const generalSettings = [
      { id: 1, badge_id_prefix: 'EMP', company_id: 1, is_active: true, created_at: new Date().toISOString() }
    ];

    const profileEditFeatures = [
      { id: 1, is_enabled: true, is_active: true }
    ];

    localStorage.setItem('mock_user', JSON.stringify(defaultUser));
    localStorage.setItem('mock_employees', JSON.stringify(employees));
    localStorage.setItem('mock_workInfo', JSON.stringify(workInfo));
    localStorage.setItem('mock_bankDetails', JSON.stringify(bankDetails));
    localStorage.setItem('mock_accessibility', JSON.stringify(accessibility));
    localStorage.setItem('mock_ldap', JSON.stringify(ldap));
    localStorage.setItem('mock_outlook', JSON.stringify(outlook));
    localStorage.setItem('mock_notes', JSON.stringify(notes));
    localStorage.setItem('mock_tags', JSON.stringify(tags));
    localStorage.setItem('mock_actionTypes', JSON.stringify(actionTypes));
    localStorage.setItem('mock_disciplinaryActions', JSON.stringify(disciplinaryActions));
    localStorage.setItem('mock_bonusPoints', JSON.stringify(bonusPoints));
    localStorage.setItem('mock_policies', JSON.stringify(policies));
    localStorage.setItem('mock_generalSettings', JSON.stringify(generalSettings));
    localStorage.setItem('mock_profileEditFeatures', JSON.stringify(profileEditFeatures));
    localStorage.setItem('db_initialized', 'true');
  }
};

initializeMockDB();

// Mock delay helper
const delay = (ms = 400) => new Promise(res => setTimeout(res, ms));

const getTable = (key) => JSON.parse(localStorage.getItem(key) || '[]');
const saveTable = (key, data) => localStorage.setItem(key, JSON.stringify(data));

const getMockUsers = () => {
  let users = [];
  try {
    users = JSON.parse(localStorage.getItem('mock_users')) || [];
    if (!Array.isArray(users)) users = [];
  } catch (e) {
    users = [];
  }
  
  if (!users.some(u => u.username === 'admin')) {
    const adminUser = {
      id: 1,
      username: 'admin',
      email: 'admin@horilla.com',
      password: 'admin',
      first_name: 'System',
      last_name: 'Administrator',
      is_staff: true,
      is_superuser: true,
      is_active: true,
      last_login: new Date().toISOString(),
    };
    users.unshift(adminUser);
    localStorage.setItem('mock_users', JSON.stringify(users));
  }
  return users;
};

// ----------------------------------------------------
// API SERVICE ENDPOINTS
// ----------------------------------------------------
export const authApi = {
  login: async (username, password) => {
    if (isMockMode) {
      await delay();
      const users = getMockUsers();
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        localStorage.setItem('access_token', 'mock-access-token');
        localStorage.setItem('refresh_token', 'mock-refresh-token');
        localStorage.setItem('mock_user', JSON.stringify(user));
        return { data: { access_token: 'mock-access-token', refresh_token: 'mock-refresh-token', token_type: 'bearer' } };
      }
      throw { response: { status: 422, data: { detail: 'Invalid username or password' } } };
    }
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);
    try {
      return await apiClient.post('/api/v1/auth/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
    } catch (err) {
      if (!err.response) {
        console.warn('Network error: Auto-activating Mock Mode for login.');
        setMockMode(true);
        window.dispatchEvent(new Event('mock-mode-changed'));
        
        await delay();
        const users = getMockUsers();
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
          localStorage.setItem('access_token', 'mock-access-token');
          localStorage.setItem('refresh_token', 'mock-refresh-token');
          localStorage.setItem('mock_user', JSON.stringify(user));
          return { data: { access_token: 'mock-access-token', refresh_token: 'mock-refresh-token', token_type: 'bearer' } };
        }
        throw { response: { status: 422, data: { detail: 'Invalid username or password' } } };
      }
      throw err;
    }
  },

  register: async (userData) => {
    if (isMockMode) {
      await delay();
      const mockUsers = getMockUsers();
      if (mockUsers.some(u => u.username === userData.username)) {
        throw { response: { status: 400, data: { detail: 'Username already registered.' } } };
      }
      if (mockUsers.some(u => u.email === userData.email)) {
        throw { response: { status: 400, data: { detail: 'Email already registered.' } } };
      }
      const newUser = {
        id: Date.now(),
        ...userData,
        is_active: true,
        is_staff: userData.is_staff || false,
        is_superuser: userData.is_superuser || false
      };
      mockUsers.push(newUser);
      localStorage.setItem('mock_users', JSON.stringify(mockUsers));
      return { data: newUser };
    }
    try {
      return await apiClient.post('/api/v1/auth/register', userData);
    } catch (err) {
      if (!err.response) {
        setMockMode(true);
        window.dispatchEvent(new Event('mock-mode-changed'));
        await delay();
        const mockUsers = getMockUsers();
        if (mockUsers.some(u => u.username === userData.username)) {
          throw { response: { status: 400, data: { detail: 'Username already registered.' } } };
        }
        if (mockUsers.some(u => u.email === userData.email)) {
          throw { response: { status: 400, data: { detail: 'Email already registered.' } } };
        }
        const newUser = {
          id: Date.now(),
          ...userData,
          is_active: true,
          is_staff: userData.is_staff || false,
          is_superuser: userData.is_superuser || false
        };
        mockUsers.push(newUser);
        localStorage.setItem('mock_users', JSON.stringify(mockUsers));
        return { data: newUser };
      }
      throw err;
    }
  },

  getMe: async () => {
    if (isMockMode) {
      await delay(100);
      const user = JSON.parse(localStorage.getItem('mock_user'));
      return { data: user };
    }
    try {
      return await apiClient.get('/api/v1/auth/me');
    } catch (err) {
      if (!err.response) {
        setMockMode(true);
        window.dispatchEvent(new Event('mock-mode-changed'));
        const user = JSON.parse(localStorage.getItem('mock_user'));
        return { data: user };
      }
      throw err;
    }
  },

  updateMe: async (userData) => {
    if (isMockMode) {
      await delay();
      const user = JSON.parse(localStorage.getItem('mock_user'));
      const updated = { ...user, ...userData };
      localStorage.setItem('mock_user', JSON.stringify(updated));
      const mockUsers = getMockUsers();
      const idx = mockUsers.findIndex(u => u.id === user.id);
      if (idx !== -1) {
        mockUsers[idx] = updated;
        localStorage.setItem('mock_users', JSON.stringify(mockUsers));
      }
      return { data: updated };
    }
    try {
      return await apiClient.put('/api/v1/auth/me', userData);
    } catch (err) {
      if (!err.response) {
        setMockMode(true);
        window.dispatchEvent(new Event('mock-mode-changed'));
        await delay();
        const user = JSON.parse(localStorage.getItem('mock_user'));
        const updated = { ...user, ...userData };
        localStorage.setItem('mock_user', JSON.stringify(updated));
        const mockUsers = getMockUsers();
        const idx = mockUsers.findIndex(u => u.id === user.id);
        if (idx !== -1) {
          mockUsers[idx] = updated;
          localStorage.setItem('mock_users', JSON.stringify(mockUsers));
        }
        return { data: updated };
      }
      throw err;
    }
  },

  changePassword: async (old_password, new_password) => {
    if (isMockMode) {
      await delay();
      const user = JSON.parse(localStorage.getItem('mock_user'));
      if (user && user.password === old_password) {
        user.password = new_password;
        localStorage.setItem('mock_user', JSON.stringify(user));
        const mockUsers = getMockUsers();
        const idx = mockUsers.findIndex(u => u.id === user.id);
        if (idx !== -1) {
          mockUsers[idx] = user;
          localStorage.setItem('mock_users', JSON.stringify(mockUsers));
        }
        return { data: { message: 'Password changed successfully' } };
      }
      throw { response: { status: 400, data: { detail: 'Incorrect current password' } } };
    }
    try {
      return await apiClient.post('/api/v1/auth/change-password', { old_password, new_password });
    } catch (err) {
      if (!err.response) {
        setMockMode(true);
        window.dispatchEvent(new Event('mock-mode-changed'));
        await delay();
        const user = JSON.parse(localStorage.getItem('mock_user'));
        if (user && user.password === old_password) {
          user.password = new_password;
          localStorage.setItem('mock_user', JSON.stringify(user));
          const mockUsers = getMockUsers();
          const idx = mockUsers.findIndex(u => u.id === user.id);
          if (idx !== -1) {
            mockUsers[idx] = user;
            localStorage.setItem('mock_users', JSON.stringify(mockUsers));
          }
          return { data: { message: 'Password changed successfully' } };
        }
        throw { response: { status: 400, data: { detail: 'Incorrect current password' } } };
      }
      throw err;
    }
  },

  forgotPassword: async (email) => {
    if (isMockMode) {
      await delay();
      return { data: { message: 'Password reset email sent' } };
    }
    try {
      return await apiClient.post('/api/v1/auth/forgot-password', { email });
    } catch (err) {
      if (!err.response) {
        setMockMode(true);
        window.dispatchEvent(new Event('mock-mode-changed'));
        await delay();
        return { data: { message: 'Password reset email sent' } };
      }
      throw err;
    }
  },

  resetPassword: async (token, new_password) => {
    if (isMockMode) {
      await delay();
      return { data: { message: 'Password reset successfully' } };
    }
    try {
      return await apiClient.post('/api/v1/auth/reset-password', { token, new_password });
    } catch (err) {
      if (!err.response) {
        setMockMode(true);
        window.dispatchEvent(new Event('mock-mode-changed'));
        await delay();
        return { data: { message: 'Password reset successfully' } };
      }
      throw err;
    }
  }
};

export const employeeApi = {
  list: async (page = 1, pageSize = 50, isActive = null) => {
    if (isMockMode) {
      await delay(200);
      let employees = getTable('mock_employees');
      if (isActive !== null) {
        employees = employees.filter(emp => emp.is_active === isActive);
      }
      // Paginate
      const total = employees.length;
      const data = employees.slice((page - 1) * pageSize, page * pageSize);
      return {
        data: {
          items: data,
          total,
          page,
          page_size: pageSize,
          pages: Math.ceil(total / pageSize)
        }
      };
    }
    const params = { page, page_size: pageSize };
    if (isActive !== null) params.is_active = isActive;
    return apiClient.get('/api/v1/employees', { params });
  },

  get: async (id) => {
    if (isMockMode) {
      await delay(100);
      const employees = getTable('mock_employees');
      const emp = employees.find(e => e.id === Number(id));
      if (!emp) throw { response: { status: 404, data: { detail: 'Employee not found' } } };
      return { data: emp };
    }
    return apiClient.get(`/api/v1/employees/${id}`);
  },

  create: async (data) => {
    if (isMockMode) {
      await delay();
      const employees = getTable('mock_employees');
      const newEmp = {
        id: Date.now(),
        badge_id: data.badge_id || `EMP-${String(employees.length + 1).padStart(3, '0')}`,
        is_active: true,
        created_at: new Date().toISOString(),
        ...data,
      };
      delete newEmp.password; // Do not return plaintext password
      employees.push(newEmp);
      saveTable('mock_employees', employees);
      return { data: newEmp };
    }
    return apiClient.post('/api/v1/employees', data);
  },

  update: async (id, data) => {
    if (isMockMode) {
      await delay();
      const employees = getTable('mock_employees');
      const idx = employees.findIndex(e => e.id === Number(id));
      if (idx === -1) throw { response: { status: 404, data: { detail: 'Employee not found' } } };
      const updated = { ...employees[idx], ...data };
      employees[idx] = updated;
      saveTable('mock_employees', employees);
      return { data: updated };
    }
    return apiClient.put(`/api/v1/employees/${id}`, data);
  },

  delete: async (id) => {
    if (isMockMode) {
      await delay();
      let employees = getTable('mock_employees');
      employees = employees.filter(e => e.id !== Number(id));
      saveTable('mock_employees', employees);
      return { status: 204 };
    }
    return apiClient.delete(`/api/v1/employees/${id}`);
  },

  setPassword: async (id, new_password) => {
    if (isMockMode) {
      await delay();
      return { data: { message: 'Password set successfully' } };
    }
    return apiClient.post(`/api/v1/employees/${id}/set-password`, { new_password });
  },

  sendInvitation: async (id) => {
    if (isMockMode) {
      await delay();
      return { data: { message: 'Invitation email sent successfully' } };
    }
    return apiClient.post(`/api/v1/employees/${id}/send-invitation`);
  },

  toggleStatus: async (id) => {
    if (isMockMode) {
      await delay();
      const employees = getTable('mock_employees');
      const idx = employees.findIndex(e => e.id === Number(id));
      if (idx === -1) throw { response: { status: 404, data: { detail: 'Employee not found' } } };
      employees[idx].is_active = !employees[idx].is_active;
      saveTable('mock_employees', employees);
      return { data: employees[idx] };
    }
    return apiClient.post(`/api/v1/employees/${id}/toggle-status`);
  },

  // Disciplinary Actions for specific employee
  getEmployeeDisciplinaryActions: async (employeeId) => {
    if (isMockMode) {
      await delay(100);
      const items = getTable('mock_disciplinaryActions');
      const types = getTable('mock_actionTypes');
      const filtered = items
        .filter(item => item.employee_id === Number(employeeId))
        .map(item => {
          const typeInfo = types.find(t => t.id === item.action_id);
          return {
            ...item,
            action_type_title: typeInfo ? typeInfo.title : 'Unknown Warning',
          };
        });
      return { data: filtered };
    }
    return apiClient.get(`/api/v1/employees/${employeeId}/disciplinary-actions`);
  },

  // Bonus Points for specific employee
  getEmployeeBonusPoints: async (employeeId) => {
    if (isMockMode) {
      await delay(100);
      const items = getTable('mock_bonusPoints');
      const empPoints = items.find(item => item.employee_id === Number(employeeId));
      if (!empPoints) {
        return { data: { points: 0, encashment_condition: 'None', redeeming_points: 0, reason: 'No entries' } };
      }
      return { data: empPoints };
    }
    return apiClient.get(`/api/v1/employees/${employeeId}/bonus-points`);
  }
};

// CRUDS helper generator
const generateCrudEndpoints = (url, tableKey) => ({
  list: async (page = 1, pageSize = 50) => {
    if (isMockMode) {
      await delay(100);
      const list = getTable(tableKey);
      return {
        data: {
          items: list.slice((page - 1) * pageSize, page * pageSize),
          total: list.length,
          page,
          page_size: pageSize,
          pages: Math.ceil(list.length / pageSize)
        }
      };
    }
    return apiClient.get(url, { params: { page, page_size: pageSize } });
  },
  get: async (id) => {
    if (isMockMode) {
      await delay(50);
      const list = getTable(tableKey);
      const item = list.find(x => x.id === Number(id));
      if (!item) throw { response: { status: 404, data: { detail: 'Item not found' } } };
      return { data: item };
    }
    return apiClient.get(`${url}/${id}`);
  },
  create: async (data) => {
    if (isMockMode) {
      await delay();
      const list = getTable(tableKey);
      const newItem = { id: Date.now(), created_at: new Date().toISOString(), is_active: true, ...data };
      list.push(newItem);
      saveTable(tableKey, list);
      return { data: newItem };
    }
    return apiClient.post(url, data);
  },
  update: async (id, data) => {
    if (isMockMode) {
      await delay();
      const list = getTable(tableKey);
      const idx = list.findIndex(x => x.id === Number(id));
      if (idx === -1) throw { response: { status: 404, data: { detail: 'Item not found' } } };
      const updated = { ...list[idx], ...data };
      list[idx] = updated;
      saveTable(tableKey, list);
      return { data: updated };
    }
    return apiClient.put(`${url}/${id}`, data);
  },
  delete: async (id) => {
    if (isMockMode) {
      await delay();
      let list = getTable(tableKey);
      list = list.filter(x => x.id !== Number(id));
      saveTable(tableKey, list);
      return { status: 204 };
    }
    return apiClient.delete(`${url}/${id}`);
  }
});

// Generated Crud Operations
export const workInfoApi = generateCrudEndpoints('/api/v1/employees/work-info', 'mock_workInfo');
export const bankDetailsApi = generateCrudEndpoints('/api/v1/employees/bank-details', 'mock_bankDetails');
export const accessibilityApi = generateCrudEndpoints('/api/v1/accessibility', 'mock_accessibility');
export const ldapApi = generateCrudEndpoints('/api/v1/ldap', 'mock_ldap');
export const outlookApi = generateCrudEndpoints('/api/v1/outlook', 'mock_outlook');
export const notesApi = generateCrudEndpoints('/api/v1/notes', 'mock_notes');
export const tagsApi = generateCrudEndpoints('/api/v1/tags', 'mock_tags');
export const actionTypesApi = generateCrudEndpoints('/api/v1/action-types', 'mock_actionTypes');
export const disciplinaryActionsApi = generateCrudEndpoints('/api/v1/disciplinary-actions', 'mock_disciplinaryActions');
export const bonusPointsApi = generateCrudEndpoints('/api/v1/bonus-points', 'mock_bonusPoints');
export const policiesApi = generateCrudEndpoints('/api/v1/policies', 'mock_policies');
export const generalSettingsApi = generateCrudEndpoints('/api/v1/general-settings', 'mock_generalSettings');
export const profileEditFeaturesApi = generateCrudEndpoints('/api/v1/profile-edit-features', 'mock_profileEditFeatures');

// Extra custom listings for nested data on detail screens
export const systemApi = {
  ping: async () => {
    if (isMockMode) return { data: { status: 'ok', source: 'mock' } };
    return apiClient.get('/api/v1/ping');
  },
  health: async () => {
    if (isMockMode) return { data: { status: 'healthy', source: 'mock' } };
    return apiClient.get('/api/v1/health');
  }
};
