// Department Members Service - Quản lý danh sách thành viên department trong localStorage
const DEPT_MEMBERS_KEY = 'deptMembers';

export const loadDeptMembers = (deptName) => {
  try {
    const stored = localStorage.getItem(DEPT_MEMBERS_KEY);
    if (stored) {
      const all = JSON.parse(stored);
      return all[deptName] || [];
    }
  } catch (e) { /* ignore */ }
  return [];
};

export const saveDeptMembers = (deptName, memberIds) => {
  try {
    const stored = localStorage.getItem(DEPT_MEMBERS_KEY);
    const all = stored ? JSON.parse(stored) : {};
    all[deptName] = memberIds;
    localStorage.setItem(DEPT_MEMBERS_KEY, JSON.stringify(all));
  } catch (e) { /* ignore */ }
};
