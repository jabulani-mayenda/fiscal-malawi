import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../config';

interface OrganisationOption { id: string; name: string; role: string }

export default function OrganisationSwitcher() {
  const [organisations, setOrganisations] = useState<OrganisationOption[]>([]);
  const [loading, setLoading] = useState(false);
  const currentId = localStorage.getItem('workspaceOrganisationId') || '';

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/auth/organisations`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    }).then((response) => setOrganisations(response.data))
      .catch(() => toast.error('Unable to load organisation memberships.'));
  }, []);

  const changeOrganisation = async (organisationId: string) => {
    if (!organisationId || organisationId === currentId) return;
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/select-organisation`, { organisationId }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('workspaceOrganisationId', response.data.organisation.id);
      localStorage.setItem('workspaceRole', response.data.role);
      localStorage.setItem('workspaceUserId', response.data.userId);
      window.location.reload();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Unable to switch organisation.');
    } finally {
      setLoading(false);
    }
  };

  if (organisations.length < 2) return null;
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      Organisation
      <select value={currentId} disabled={loading} onChange={(event) => changeOrganisation(event.target.value)}>
        {organisations.map((organisation) => <option key={organisation.id} value={organisation.id}>{organisation.name}</option>)}
      </select>
    </label>
  );
}
