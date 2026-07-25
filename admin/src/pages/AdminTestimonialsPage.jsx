import AdminResourceManager from '@/components/admin/AdminResourceManager';
import { getTestimonials } from '@/services/contentService';

const fields = [
  { key: 'clientName', label: 'Client Name', type: 'text', required: true },
  { key: 'role', label: 'Role', type: 'text' },
  { key: 'company', label: 'Company', type: 'text' },
  { key: 'review', label: 'Review', type: 'textarea', required: true },
  { key: 'rating', label: 'Rating', type: 'select', options: ['1', '2', '3', '4', '5'], required: true },
  { key: 'isApproved', label: 'Approved (visible on site)', type: 'checkbox' },
  { key: 'isFeatured', label: 'Featured', type: 'checkbox' },
];

const tableColumns = [
  { key: 'clientName', label: 'Client' },
  { key: 'company', label: 'Company' },
  { key: 'rating', label: 'Rating' },
  { key: 'isApproved', label: 'Approved', render: (item) => (item.isApproved ? 'Yes' : 'No') },
];

export default function AdminTestimonialsPage() {
  return (
    <AdminResourceManager
      resource="testimonials"
      title="Testimonials"
      fields={fields}
      tableColumns={tableColumns}
      fetchFn={getTestimonials}
    />
  );
}
