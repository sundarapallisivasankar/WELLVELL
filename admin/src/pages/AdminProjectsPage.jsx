import AdminResourceManager from '@/components/admin/AdminResourceManager';
import { getProjects } from '@/services/contentService';
import { PROJECT_CATEGORIES } from '@/utils/formOptions';

const fields = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'slug', label: 'Slug', type: 'text', required: true, hint: 'Used in URLs (e.g. artisan-marketplace)' },
  { key: 'description', label: 'Description', type: 'textarea', required: true },
  { key: 'coverImage', label: 'Cover Image', type: 'file', hint: 'Leave blank to keep the current image when editing' },
  { key: 'techStack', label: 'Tech Stack', type: 'tags', placeholder: 'React, Node.js, MongoDB' },
  {
    key: 'category',
    label: 'Category',
    type: 'combobox',
    options: PROJECT_CATEGORIES,
    required: true,
    placeholder: 'e.g. Mobile',
  },
  { key: 'client', label: 'Client', type: 'text' },
  { key: 'githubUrl', label: 'GitHub URL', type: 'text' },
  { key: 'liveUrl', label: 'Live Demo URL', type: 'text' },
  { key: 'isFeatured', label: 'Featured on homepage', type: 'checkbox' },
  { key: 'order', label: 'Display Order', type: 'number' },
];

const tableColumns = [
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category' },
  { key: 'isFeatured', label: 'Featured', render: (item) => (item.isFeatured ? 'Yes' : 'No') },
  { key: 'order', label: 'Order' },
];

export default function AdminProjectsPage() {
  return (
    <AdminResourceManager
      resource="projects"
      title="Projects"
      fields={fields}
      tableColumns={tableColumns}
      fetchFn={getProjects}
      fileConfig={{ fieldKey: 'coverImage', formFieldName: 'coverImage' }}
    />
  );
}
