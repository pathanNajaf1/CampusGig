import { useState, useEffect, useCallback } from 'react';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';
import toast from 'react-hot-toast';
import * as applicationsApi from '../../api/applications';
import KanbanColumn from '../../components/kanban/KanbanColumn';
import KanbanCard from '../../components/kanban/KanbanCard';
import EmptyState from '../../components/EmptyState';
import { SkeletonBlock } from '../../components/Skeleton';

const COLUMNS = [
  { id: 'pending', title: 'Applied', accent: 'blue' },
  { id: 'accepted', title: 'Accepted', accent: 'amber' },
  { id: 'completed', title: 'Completed', accent: 'green' },
  { id: 'withdrawn', title: 'Withdrawn', accent: 'slate' },
];

// Derive the "board column" from application + gig status
function getColumnId(application) {
  if (application.status === 'withdrawn' || application.status === 'rejected') return 'withdrawn';
  if (application.status === 'accepted' && application.gig?.status === 'completed') return 'completed';
  if (application.status === 'accepted') return 'accepted';
  return 'pending';
}

export default function StudentBoard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await applicationsApi.getMyApplications();
      setApplications(res.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;
    const application = applications.find((a) => a._id === active.id);
    if (!application) return;

    const sourceColumn = getColumnId(application);
    const targetColumn = over.id;

    if (sourceColumn === targetColumn) return;

    // The only real transition a student can trigger is withdrawing a pending application
    if (sourceColumn === 'pending' && targetColumn === 'withdrawn') {
      const prev = applications;
      setApplications((apps) =>
        apps.map((a) => (a._id === application._id ? { ...a, status: 'withdrawn' } : a))
      );
      try {
        await applicationsApi.withdrawApplication(application._id);
        toast.success('Application withdrawn');
      } catch (err) {
        setApplications(prev);
        toast.error(err.response?.data?.message || 'Could not withdraw');
      }
    } else {
      toast('That move isn\'t available — status changes for accepted gigs are up to the client.', {
        icon: 'ℹ️',
      });
    }
  };

  const grouped = COLUMNS.map((col) => ({
    ...col,
    items: applications.filter((a) => getColumnId(a) === col.id),
  }));

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold text-ink mb-1">My Board</h1>
      <p className="text-sm text-ink-soft mb-6">
        Track your applications. Drag a card from Applied to Withdrawn to pull out of a gig.
      </p>

      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <div key={col.id} className="min-w-[280px] flex-1 space-y-3">
              <SkeletonBlock className="h-10 w-full rounded-xl" />
              <SkeletonBlock className="h-24 w-full rounded-lg" />
              <SkeletonBlock className="h-24 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="You haven't applied to any gigs yet."
          subtitle="Browse open gigs and send your first application."
        />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {grouped.map((col) => (
              <KanbanColumn key={col.id} id={col.id} title={col.title} count={col.items.length} accent={col.accent}>
                {col.items.map((app) => (
                  <KanbanCard key={app._id} id={app._id} disabled={col.id !== 'pending'}>
                    <Link to={`/gigs/${app.gig?._id}`} className="block">
                      <p className="text-sm font-medium text-ink mb-1 leading-snug">
                        {app.gig?.title || 'Gig removed'}
                      </p>
                      <p className="text-xs text-ink-soft mb-2">{app.gig?.client?.name}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-ink-soft">{app.gig?.category}</span>
                        <span className="font-display font-semibold text-sm">
                          ${app.gig?.budget}
                        </span>
                      </div>
                    </Link>
                  </KanbanCard>
                ))}
              </KanbanColumn>
            ))}
          </div>
        </DndContext>
      )}
    </div>
  );
}
