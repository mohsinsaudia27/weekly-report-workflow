/* ============================================================
   Employee Weekly Task Reporting System — Shared Frontend Logic
   Mobile-first, responsive, functional
   ============================================================ */

// Backend URL — replace with your deployed Apps Script web app URL
const BACKEND_URL = 'https://script.google.com/macros/s/AKfycbxk2TGlvhp3Q06vhAEYBT9oIyYeOgi5k8brnH1vklZdkfVwoJgyFmg4reRvQE7aY8kleA/exec';

const App = (function () {
  'use strict';

  // ---------- Session ----------
  function getSession() {
    try {
      return {
        email: localStorage.getItem('userEmail'),
        role: localStorage.getItem('userRole') || 'employee',
        name: localStorage.getItem('userName') || ''
      };
    } catch (e) {
      return { email: null, role: 'employee', name: '' };
    }
  }
  function setSession(user) {
    try {
      localStorage.setItem('userEmail', user.email);
      localStorage.setItem('userRole', user.role || 'employee');
      localStorage.setItem('userName', user.name || '');
    } catch (e) { /* ignore */ }
  }
  function clearSession() {
    try {
      localStorage.removeItem('userEmail');
      localStorage.removeItem('userRole');
      localStorage.removeItem('userName');
    } catch (e) { /* ignore */ }
  }
  function requireAuth() {
    const s = getSession();
    if (!s.email) {
      window.location.href = '../index.html';
      return null;
    }
    return s;
  }

  // ---------- Backend calls ----------
  async function api(action, params = {}, method = 'GET') {
    const url = new URL(BACKEND_URL);
    url.searchParams.set('action', action);
    Object.keys(params).forEach(k => {
      if (params[k] !== undefined && params[k] !== null) url.searchParams.set(k, params[k]);
    });
    try {
      const res = await fetch(url.toString(), { method, mode: 'cors', credentials: 'omit', redirect: 'follow' });
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch (e) { data = { success: false, error: text || 'Invalid server response' }; }
      if (!res.ok && !data.success) {
        data.error = data.error || ('HTTP ' + res.status);
      }
      return data;
    } catch (err) {
      console.error('API error:', err);
      return { success: false, error: err.message };
    }
  }

  // ---------- Toast notifications ----------
  function toast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const t = document.createElement('div');
    t.className = `toast align-items-center text-bg-${type} border-0 show`;
    t.setAttribute('role', 'alert');
    t.innerHTML = `<div class="d-flex"><div class="toast-body">${message}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button></div>`;
    container.appendChild(t);
    setTimeout(() => t.remove(), 4000);
  }

  // ---------- Loading ----------
  function showLoading(el) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el) el.innerHTML = '<div class="loading-spinner"><div class="spinner-border text-primary" role="status"></div></div>';
  }

  // ---------- Sidebar / layout init ----------
  function initLayout(pageTitle) {
    const session = requireAuth();
    if (!session) return null;

    // Sidebar HTML
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      const role = session.role;
      const links = [
        { href: 'dashboard.html', icon: 'fa-tachometer-alt', label: 'Dashboard', roles: ['employee','manager','admin'] },
        { href: 'tasks.html', icon: 'fa-tasks', label: 'My Tasks', roles: ['employee','manager','admin'] },
        { href: 'weekly-report.html', icon: 'fa-calendar-week', label: 'Weekly Report', roles: ['employee','manager','admin'] },
        { href: 'team-reports.html', icon: 'fa-users', label: 'Team Reports', roles: ['manager','admin'] },
        { href: 'employees.html', icon: 'fa-user-friends', label: 'Employees', roles: ['manager','admin'] },
        { href: 'companies.html', icon: 'fa-building', label: 'Companies', roles: ['admin'] },
        { href: 'departments.html', icon: 'fa-sitemap', label: 'Departments', roles: ['admin'] },
        { href: 'imports.html', icon: 'fa-file-import', label: 'Excel Import', roles: ['admin'] },
        { href: 'reports.html', icon: 'fa-chart-bar', label: 'Reports & Export', roles: ['manager','admin'] },
        { href: 'audit-log.html', icon: 'fa-history', label: 'Audit Log', roles: ['admin'] }
      ];
      const currentPage = (window.location.pathname.split('/').pop() || 'dashboard.html');
      sidebar.innerHTML = `
        <div class="sidebar-brand"><i class="fas fa-file-alt"></i> Weekly Reports</div>
        <nav class="sidebar-nav">
          ${links.filter(l => l.roles.includes(role)).map(l => `
            <a href="${l.href}" class="${l.href === currentPage ? 'active' : ''}">
              <i class="fas ${l.icon}"></i> ${l.label}
            </a>`).join('')}
        </nav>
        <div class="sidebar-footer">
          <a href="#" id="logout-btn" style="color:var(--sidebar-text);text-decoration:none;"><i class="fas fa-sign-out-alt"></i> Logout</a>
        </div>`;
      document.getElementById('logout-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        clearSession();
        window.location.href = '../index.html';
      });
    }

    // Topbar
    const topbarTitle = document.getElementById('page-title');
    if (topbarTitle && pageTitle) topbarTitle.textContent = pageTitle;
    const avatar = document.getElementById('user-avatar');
    if (avatar) avatar.textContent = (session.name || session.email).charAt(0).toUpperCase();
    const userNameEl = document.getElementById('user-name');
    if (userNameEl) userNameEl.textContent = session.name || session.email;

    // Mobile menu toggle
    const menuBtn = document.getElementById('menu-btn');
    const overlay = document.getElementById('sidebar-overlay');
    if (menuBtn) menuBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay?.classList.toggle('show');
    });
    if (overlay) overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('show');
    });

    return session;
  }

  // ---------- Helpers ----------
  function priorityBadge(p) {
    const map = { Low:'low', Medium:'medium', High:'high', Critical:'critical' };
    return `<span class="badge badge-${map[p]||'medium'}">${p||'Medium'}</span>`;
  }
  function statusBadge(s) {
    const map = { 'Not Started':'notstarted', 'In Progress':'inprogress', 'Pending':'pending', 'Completed':'completed', 'On Hold':'onhold' };
    return `<span class="badge badge-${map[s]||'status'}">${s||'Not Started'}</span>`;
  }
  function formatDate(d) {
    if (!d) return '-';
    const date = new Date(d);
    if (isNaN(date)) return d;
    return date.toLocaleDateString();
  }
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  return {
    getSession, setSession, clearSession, requireAuth,
    api, toast, showLoading, initLayout,
    priorityBadge, statusBadge, formatDate, escapeHtml
  };
})();

// Auto-init layout if elements present
document.addEventListener('DOMContentLoaded', () => {
  const title = document.body.getAttribute('data-page-title');
  if (title) App.initLayout(title);
});
