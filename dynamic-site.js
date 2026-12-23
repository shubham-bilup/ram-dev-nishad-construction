'use strict';

const backend = window.SiteBackend;
const projectGrid = document.getElementById('projectGallery');
const projectStatus = document.getElementById('projectGalleryStatus');

function makeProjectCard(project, index) {
  const card = document.createElement('article');
  card.className = 'managed-project-card reveal visible';

  if (project.image_url) {
    const image = document.createElement('img');
    image.src = project.image_url;
    image.alt = project.title;
    image.loading = 'lazy';
    image.onerror = () => image.remove();
    card.append(image);
  }

  const content = document.createElement('div');
  content.className = 'managed-project-content';
  const category = document.createElement('small');
  category.textContent = `PROJECT STORY / ${String(index + 1).padStart(2, '0')} · ${project.category}`;
  const title = document.createElement('h3');
  title.textContent = project.title;
  const description = document.createElement('p');
  description.textContent = project.description || '';
  content.append(category, title, description);
  card.append(content);
  return card;
}

async function loadProjects() {
  if (!projectGrid || !backend?.credentialsConfigured) return;
  if (!backend.client) {
    projectGrid.replaceChildren();
    projectStatus.textContent = backend.error || 'Project gallery could not connect to Supabase.';
    return;
  }

  projectStatus.textContent = 'Loading projects…';
  const { data, error } = await backend.client
    .from('projects')
    .select('title, category, description, image_url')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (error) {
    projectGrid.replaceChildren();
    projectStatus.textContent = `Projects could not be loaded: ${error.message}`;
    return;
  }

  projectGrid.replaceChildren(...data.map(makeProjectCard));
  projectStatus.textContent = data.length
    ? ''
    : 'No projects are published yet. Please check back soon.';
}

loadProjects();
