import { useParams, useNavigate } from 'react-router-dom';
import { PersonDetailPanel } from './PersonDetailPanel';

export function PersonDetailPage() {
  const { id: treeId, personId } = useParams<{ id: string; personId: string }>();
  const navigate = useNavigate();

  if (!treeId || !personId) return null;

  const handleClose = () => navigate(`/dashboard/trees/${treeId}`);

  return (
    <PersonDetailPanel
      personId={personId}
      treeId={treeId}
      onClose={handleClose}
      onDelete={handleClose}
      fullPage
    />
  );
}
