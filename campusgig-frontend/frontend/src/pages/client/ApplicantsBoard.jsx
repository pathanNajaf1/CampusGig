import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { Star, ArrowLeft, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import * as applicationsApi from '../../api/applications';
import * as gigsApi from '../../api/gigs';
import KanbanColumn from '../../components/kanban/KanbanColumn';
import KanbanCard from '../../components/kanban/KanbanCard';
import EmptyState from '../../components/EmptyState';
import { SkeletonBlock } from '../../components/Skeleton';
import { getEligibility } from '../../utils/eligibility';

const COLUMNS = [
  { id: 'pending', title: 'Pending', accent: 'blue' },
  { id: 'accepted', title: 'Accepted', accent: 'green' },
  { id: 'rejected', title: 'Rejected', accent: 'red' },
];

const ELIGIBILITY_STYLES = {
  good: 'text-status-completed bg-status-completed/10',
  medium: 'text-status-progress bg-status-progress/10',
  low: 'text-status-rejected bg-status-rejected/10',
  neutral: 'text-ink-soft bg-slate-100',
};

export default function ApplicantsBoard() {
  const { id: gigId } = useParams();
  const [gig, setGig] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [gigRes, appsRes] = await Promise.all([
        gigsApi.getGigById(gigId),
        applicationsApi.getApplicationsForGig(gigId),
      ]);
      setGig(gigRes.data);
      setApplications(appsRes.data.filter((a) => a.status !== 'withdrawn'));
    } finally {
      setLoading(false);
    }
  }, [gigId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;
    const application = applications.find((a) => a._id === active.id);
    if (!application) return;

    if (application.status !== 'pending') {
      toast('This application has already been decided.', { icon: 'ℹ️' });
      return;
    }

    const targetStatus = over.id;
    if (targetStatus === 'pending' || targetStatus === application.status) return;
    if (!['accepted', 'rejected'].includes(targetStatus)) return;

    const prev = applications;
    setApplications((apps) =>
      apps.map((a) => {
        if (a._id === application._id) return { ...a, status: targetStatus };
        // Other pending apps get auto-rejected when one is accepted (mirrors backend)
        if (targetStatus === 'accepted' && a.status === 'pending') return { ...a, status: 'rejected' };
        return a;
      })
    );

    try {
      await applicationsApi.updateApplicationStatus(application._id, targetStatus);
      toast.success(targetStatus === 'accepted' ? 'Applicant accepted' : 'Applicant rejected');
      fetchData();
    } catch (err) {
      setApplications(prev);
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  const grouped = COLUMNS.map((col) => ({
    ...col,
    items: applications.filter((a) => a.status === col.id),
  }));

  return (
    <div>
      <Link to={`/gigs/${gigId}`} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink mb-4">
        <ArrowLeft size={14} /> Back to gig
      </Link>

      <h1 className="font-display text-2xl font-semibold text-ink mb-1">
        {gig ? `Applicants for "${gig.title}"` : 'Applicants'}
      </h1>
      <p className="text-sm text-ink-soft mb-6">
        Drag a card to Accepted or Rejected to decide. Accepting one applicant auto-rejects the rest.
      </p>

      {loading ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((col) => (
            <div key={col.id} className="min-w-[280px] flex-1 space-y-3">
              <SkeletonBlock className="h-10 w-full rounded-xl" />
              <SkeletonBlock className="h-28 w-full rounded-lg" />
              <SkeletonBlock className="h-28 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState icon={Users} title="No applicants yet." subtitle="Check back once freelancers start applying." />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {grouped.map((col) => (
              <KanbanColumn key={col.id} id={col.id} title={col.title} count={col.items.length} accent={col.accent}>
                {col.items.map((app) => {
                  const eligibility = getEligibility(gig, app.applicant);
                  return (
                    <KanbanCard key={app._id} id={app._id} disabled={app.status !== 'pending'}>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <p className="text-sm font-medium text-ink">{app.applicant.name}</p>
                        {app.applicant.rating?.count > 0 && (
                          <span className="flex items-center gap-0.5 text-xs text-ink-soft shrink-0">
                            <Star size={11} className="fill-status-progress text-status-progress" />
                            {app.applicant.rating.average}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-soft mb-2">{app.applicant.university}</p>

                      {app.coverNote && (
                        <p className="text-xs text-ink-soft line-clamp-2 mb-2 italic">
                          "{app.coverNote}"
                        </p>
                      )}

                      <span
                        className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full ${ELIGIBILITY_STYLES[eligibility.tone]}`}
                      >
                        {eligibility.label}
                        {eligibility.skillMatch !== null && ` · ${eligibility.skillMatch}% skill match`}
                      </span>
                    </KanbanCard>
                  );
                })}
              </KanbanColumn>
            ))}
          </div>
        </DndContext>
      )}
    </div>
  );
}
