import AdminResourceManager from '@/components/admin/AdminResourceManager';
import { getTechnologies } from '@/services/contentService';

const fields = [
  { key: 'name', label: 'Name', type: 'text', required: true, placeholder: 'React' },
  { key: 'category', label: 'Category', type: 'text', placeholder: 'Frontend, Backend, DevOps...' },
  { key: 'order', label: 'Display Order', type: 'number' },
];

const tableColumns = [
  { key: 'name', label: 'Name' },
  { key: 'category', label: 'Category' },
  { key: 'order', label: 'Order' },
];

export default function AdminTechnologiesPage() {
  return (
    <AdminResourceManager
      resource="technologies"
      title="Technologies"
      fields={fields}
      tableColumns={tableColumns}
      fetchFn={getTechnologies}
    />
  );
}
