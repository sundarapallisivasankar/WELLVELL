import AdminResourceManager from '@/components/admin/AdminResourceManager';
import { getServices } from '@/services/contentService';
import { SERVICE_CATEGORIES } from '@/utils/formOptions';
import { ICON_KEYS } from '@/utils/iconMap';

const fields = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'slug', label: 'Slug', type: 'text', required: true, hint: 'Used in URLs - lowercase, no spaces (e.g. web-development)' },
  { key: 'shortDescription', label: 'Short Description', type: 'textarea', required: true, hint: 'Max 180 characters' },
  { key: 'longDescription', label: 'Long Description', type: 'textarea' },
  { key: 'icon', label: 'Icon', type: 'icon-select', options: ICON_KEYS, required: true },
  {
    key: 'category',
    label: 'Category',
    type: 'combobox',
    options: SERVICE_CATEGORIES,
    required: true,
    placeholder: 'e.g. Mobile Development',
  },
  { key: 'features', label: 'Features', type: 'tags', placeholder: 'REST APIs, Auth & authorization' },
  { key: 'isFeatured', label: 'Featured on homepage', type: 'checkbox' },
  { key: 'isComingSoon', label: 'Coming soon', type: 'checkbox' },
  { key: 'order', label: 'Display Order', type: 'number' },
];

const tableColumns = [
  { key: 'title', label: 'Title' },
  { key: 'category', label: 'Category' },
  { key: 'isFeatured', label: 'Featured', render: (item) => (item.isFeatured ? 'Yes' : 'No') },
  { key: 'order', label: 'Order' },
];

export default function AdminServicesPage() {
  return (
    <AdminResourceManager
      resource="services"
      title="Services"
      fields={fields}
      tableColumns={tableColumns}
      fetchFn={getServices}
    />
  );
}
