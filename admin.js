'use strict';

const backend = window.SiteBackend;
const loginPanel = document.getElementById('adminLoginPanel');
const dashboard = document.getElementById('adminDashboard');
const status = document.getElementById('adminStatus');
const loginForm = document.getElementById('adminLoginForm');
const projectForm = document.getElementById('adminProjectForm');
const projectList = document.getElementById('adminProjectList');
const leadsList = document.getElementById('adminLeadList');
const projectId = document.getElementById('projectId');

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle('is-error', isError);
}

function projectRow(project) {
  const row = document.createElement('article');
  row.className = 'admin-record';
  const info = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = project.title;
  const summary = document.createElement('small');
  summary.textContent = `${project.category} · ${project.published ? 'Published' : 'Draft'}`;
  info.append(title, summary);

  const actions = document.createElement('div');
  actions.className = 'admin-record-actions';
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'button button-dark';
  edit.textContent = 'EDIT';
  edit.addEventListener('click', () => {
    projectId.value = project.id;
    projectForm.elements.title.value = project.title;
    projectForm.elements.category.value = project.category;
    projectForm.elements.description.value = project.description || '';
    projectForm.elements.imageUrl.value = project.image_url || '';
    projectForm.elements.published.checked = project.published;
    projectForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'button button-ghost-dark';
  remove.textContent = 'DELETE';
  remove.addEventListener('click', async () => {
    if (!window.confirm(`Delete "${project.title}"?`)) return;
    const { error } = await backend.client.from('projects').delete().eq('id', project.id);
    if (error) {
      showStatus(`Project could not be deleted: ${error.message}`, true);
      return;
    }
    showStatus('Project deleted.');
    await loadDashboard();
  });
  actions.append(edit, remove);
  row.append(info, actions);
  return row;
}

function leadRow(lead) {
  const row = document.createElement('article');
  row.className = 'admin-record admin-lead';
  const info = document.createElement('div');
  const title = document.createElement('strong');
  title.textContent = `${lead.name} · ${lead.phone}`;
  const summary = document.createElement('small');
  summary.textContent = `${lead.project_type} · ${new Date(lead.created_at).toLocaleString()}`;
  const details = document.createElement('p');
  details.textContent = lead.details || 'No additional details provided.';
  info.append(title, summary, details);

  const call = document.createElement('a');
  call.className = 'button button-dark';
  call.href = `tel:${lead.phone}`;
  call.textContent = 'CALL';
  row.append(info, call);
  return row;
}

async function loadDashboard() {
  const [projectsResult, leadsResult] = await Promise.all([
    backend.client.from('projects').select('*').order('sort_order').order('created_at', { ascending: false }),
    backend.client.from('project_leads').select('*').order('created_at', { ascending: false }).limit(100)
  ]);

  if (projectsResult.error) {
    showStatus(`Projects could not be loaded: ${projectsResult.error.message}`, true);
    return;
  }
  if (leadsResult.error) {
    showStatus(`Enquiries could not be loaded: ${leadsResult.error.message}`, true);
    return;
  }

  projectList.replaceChildren(...projectsResult.data.map(projectRow));
  leadsList.replaceChildren(...leadsResult.data.map(leadRow));
  if (!projectsResult.data.length) projectList.textContent = 'No project entries yet.';
  if (!leadsResult.data.length) leadsList.textContent = 'No enquiries received yet.';
}

async function showDashboard(session) {
  if (!session) {
    loginPanel.hidden = false;
    dashboard.hidden = true;
    return;
  }

  const { data, error } = await backend.client
    .from('site_admins')
    .select('user_id')
    .eq('user_id', session.user.id)
    .maybeSingle();

  if (error || !data) {
    await backend.client.auth.signOut();
    loginPanel.hidden = false;
    dashboard.hidden = true;
    showStatus(error
      ? `Admin access could not be verified: ${error.message}`
      : 'This account is not authorized to manage the website.', true);
    return;
  }

  loginPanel.hidden = true;
  dashboard.hidden = false;
  showStatus(`Signed in as ${session.user.email}`);
  await loadDashboard();
}

if (!backend?.credentialsConfigured || !backend.client) {
  showStatus(backend?.error || 'Add the Supabase URL and publishable anon key in supabase-config.js first.', true);
  loginForm.querySelector('button[type="submit"]').disabled = true;
} else {
  backend.client.auth.getSession().then(({ data, error }) => {
    if (error) {
      showStatus(`Session could not be checked: ${error.message}`, true);
      return;
    }
    return showDashboard(data.session);
  });

  backend.client.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => showDashboard(session), 0);
  });
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!backend?.client) return;
  const email = loginForm.elements.email.value.trim();
  const password = loginForm.elements.password.value;
  const { data, error } = await backend.client.auth.signInWithPassword({ email, password });
  if (error) {
    showStatus(`Sign in failed: ${error.message}`, true);
    return;
  }
  await showDashboard(data.session);
});

document.getElementById('adminSignOut').addEventListener('click', async () => {
  const { error } = await backend.client.auth.signOut();
  if (error) showStatus(`Sign out failed: ${error.message}`, true);
});

projectForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!backend?.client) return;
  const payload = {
    title: projectForm.elements.title.value.trim(),
    category: projectForm.elements.category.value.trim(),
    description: projectForm.elements.description.value.trim(),
    image_url: projectForm.elements.imageUrl.value.trim() || null,
    published: projectForm.elements.published.checked
  };
  const query = projectId.value
    ? backend.client.from('projects').update(payload).eq('id', projectId.value)
    : backend.client.from('projects').insert(payload);
  const { error } = await query;
  if (error) {
    showStatus(`Project could not be saved: ${error.message}`, true);
    return;
  }
  projectForm.reset();
  projectId.value = '';
  showStatus('Project saved.');
  await loadDashboard();
});

document.getElementById('resetProjectForm').addEventListener('click', () => {
  projectForm.reset();
  projectId.value = '';
});
