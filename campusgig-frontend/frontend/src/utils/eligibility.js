/**
 * Computes a rough eligibility score for an applicant against a gig's required skills.
 * This is a simple heuristic (skill overlap + rating), not a hard filter —
 * it's meant to help a client scan applicants faster, not replace their judgment.
 */
export function getEligibility(gig, applicant) {
  const required = (gig?.skillsRequired || []).map((s) => s.toLowerCase());
  const has = (applicant?.skills || []).map((s) => s.toLowerCase());

  let skillMatch = null;
  if (required.length > 0) {
    const matched = required.filter((s) => has.includes(s));
    skillMatch = Math.round((matched.length / required.length) * 100);
  }

  const rating = applicant?.rating?.average || 0;
  const reviewCount = applicant?.rating?.count || 0;

  let label = 'New applicant';
  let tone = 'neutral';

  if (skillMatch !== null) {
    if (skillMatch >= 70) {
      label = 'Strong match';
      tone = 'good';
    } else if (skillMatch >= 35) {
      label = 'Partial match';
      tone = 'medium';
    } else {
      label = 'Low skill overlap';
      tone = 'low';
    }
  } else if (reviewCount > 0) {
    label = rating >= 4 ? 'Well-rated' : 'Mixed reviews';
    tone = rating >= 4 ? 'good' : 'medium';
  }

  return { skillMatch, rating, reviewCount, label, tone };
}
