'use client';

import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState, LoadingState } from '@/components/common/States';

import { apiFetch as fetch } from '@/lib/apiBase';
import { getErrorMessage } from '@/lib/api';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { useToast } from '@/components/providers/ToastProvider';
import { apiRequest } from '@/lib/api';
import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { getApiBaseUrl } from '@/lib/apiBase';
import {
  TailAdminCard,
  TailAdminButton,
  TailAdminBadge,
  TailAdminTable,
  TailAdminTableHead,
  TailAdminTableBody,
  TailAdminTableRow,
  TailAdminTableCell,
  TailAdminInput,
  TailAdminSelect,
  TailAdminModal,
  TailAdminTabs,
  TailAdminTabPanel,
  TailAdminIcon,
  TailAdminAlert,
  TailAdminAvatar,
  type TailAdminIconName,
} from '@/components/tailadmin';

const API_BASE = getApiBaseUrl();

type JobPosting = {
  id: string;
  title: string;
  location: string | null;
  employment_type: string | null;
  status: string;
  created_at: string;
};

type Candidate = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  source: string | null;
  parsed_skills: string | null;
  created_at: string;
};

type JobApplication = {
  id: string;
  job_id: string;
  candidate_id: string;
  status: string;
  applied_at: string;
};

type Interview = {
  id: string;
  application_id: string;
  interviewer_id: string;
  scheduled_at: string;
  status: string;
  meeting_link: string | null;
  feedback: string | null;
  rating: number | null;
  created_at: string;
};

type ParseResult = {
  parsed_skills: string[];
  summary: string;
};

const APPLICATION_STATUS_OPTIONS = ['Applied', 'Screening', 'Interviewing', 'Offered', 'Hired', 'Rejected'] as const;
const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'] as const;
const JOB_STATUS_OPTIONS = ['Open', 'Draft', 'Closed'] as const;
const CANDIDATE_SOURCES = ['Website', 'LinkedIn', 'Referral', 'Job Board', 'Agency', 'Other'] as const;

function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString();
}

function getStatusColor(status: string): 'primary' | 'success' | 'warning' | 'error' | 'info' | 'light' | 'dark' {
  const s = status.toLowerCase();
  if (['open', 'active', 'hired', 'offered'].includes(s)) return 'success';
  if (['screening', 'interviewing', 'pending', 'draft'].includes(s)) return 'warning';
  if (['rejected', 'closed', 'cancelled'].includes(s)) return 'error';
  return 'light';
}

export default function RecruitmentPage() {
  const { user, token } = useAuth();
  const { showToast } = useToast();
  const [moving, setMoving] = useState<string | null>(null);
  const [applicationSearch, setApplicationSearch] = useState('');
  const { hasPermission } = usePermissions();
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [candidateSkills, setCandidateSkills] = useState<string[]>([]);

  const [openJobModal, setOpenJobModal] = useState(false);
  const [openCandidateModal, setOpenCandidateModal] = useState(false);
  const [openApplicationModal, setOpenApplicationModal] = useState(false);
  const [openInterviewModal, setOpenInterviewModal] = useState(false);

  const [jobForm, setJobForm] = useState({
    title: '',
    location: '',
    employment_type: 'Full-time',
    description: '',
    requirements: '',
    status: 'Open',
  });
  const [candidateForm, setCandidateForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    source: 'Website',
    resume_text: '',
  });
  const [applicationForm, setApplicationForm] = useState({ job_id: '', candidate_id: '', status: 'Applied' });
  const [interviewForm, setInterviewForm] = useState({ application_id: '', scheduled_at: '', meeting_link: '' });

  const isAdminOrHR = hasPermission('manage_recruitment');
  const recruitmentStats = [
    { label: 'Open roles', value: jobs.filter(job => job.status === 'Open').length, icon: 'briefcase', color: 'primary' },
    { label: 'Candidates', value: candidates.length, icon: 'users', color: 'success' },
    { label: 'Applications', value: applications.length, icon: 'file-text', color: 'info' },
    { label: 'Interviews', value: interviews.length, icon: 'calendar', color: 'warning' },
  ] as const;

  const jobMap = useMemo(() => new Map(jobs.map((job) => [job.id, job])), [jobs]);
  const candidateMap = useMemo(() => new Map(candidates.map((candidate) => [candidate.id, candidate])), [candidates]);
  const applicationMap = useMemo(() => new Map(applications.map((application) => [application.id, application])), [applications]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const requests: Promise<Response | null>[] = [
        fetch(`${API_BASE}/recruitment/jobs`, { headers: { Authorization: `Bearer ${token}` } }),
      ];

      if (isAdminOrHR) {
        requests.push(
          fetch(`${API_BASE}/recruitment/candidates`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE}/recruitment/applications`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE}/recruitment/interviews`, { headers: { Authorization: `Bearer ${token}` } }),
        );
      }

      const responses = await Promise.all(requests);
      const failed = responses.find(response => response && !response.ok);
      if (failed) throw new Error(`Recruitment data could not be loaded (${failed.status}).`);
      const [jobsRes, candidatesRes, applicationsRes, interviewsRes] = responses;

      if (jobsRes?.ok) {
        const data = await jobsRes.json();
        setJobs(data.items || []);
      }

      if (isAdminOrHR) {
        if (candidatesRes?.ok) {
          const data = await candidatesRes.json();
          setCandidates(data || []);
        }
        if (applicationsRes?.ok) {
          const data = await applicationsRes.json();
          setApplications(data || []);
        }
        if (interviewsRes?.ok) {
          const data = await interviewsRes.json();
          setInterviews(data || []);
        }
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token, isAdminOrHR]);

  useEffect(() => { if (token) void fetchData(); }, [token, fetchData]);

  async function moveApplication(id: string, status: string) {
    setMoving(id);
    try {
      const updated = await apiRequest<JobApplication>(`/recruitment/applications/${id}/status`, token, { method: 'PUT', body: JSON.stringify({ status }) });
      setApplications(previous => previous.map(item => item.id === id ? updated : item));
      showToast('Application stage updated.', 'success');
    } catch (err) { showToast(getErrorMessage(err), 'error'); } finally { setMoving(null); }
  }

  async function createJob() {
    setError(null);
    const res = await fetch(`${API_BASE}/recruitment/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: jobForm.title,
        location: jobForm.location || null,
        employment_type: jobForm.employment_type || null,
        description: jobForm.description,
        requirements: jobForm.requirements || null,
        status: jobForm.status,
      }),
    });

    if (res.ok) {
      setOpenJobModal(false);
      setJobForm({ title: '', location: '', employment_type: 'Full-time', description: '', requirements: '', status: 'Open' });
      fetchData();
      return;
    }

    const payload = await res.json().catch(() => null);
    setError(payload?.detail || 'Failed to create job posting');
  }

  async function parseResume() {
    setError(null);
    if (!candidateForm.resume_text.trim()) {
      setCandidateSkills([]);
      return;
    }

    const res = await fetch(`${API_BASE}/recruitment/candidates/parse-resume`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ resume_text: candidateForm.resume_text }),
    });

    if (res.ok) {
      const payload: ParseResult = await res.json();
      setCandidateSkills(payload.parsed_skills || []);
      return;
    }

    const payload = await res.json().catch(() => null);
    setError(payload?.detail || 'Unable to parse resume text');
  }

  async function createCandidate() {
    setError(null);
    const res = await fetch(`${API_BASE}/recruitment/candidates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        first_name: candidateForm.first_name,
        last_name: candidateForm.last_name,
        email: candidateForm.email,
        phone: candidateForm.phone || null,
        source: candidateForm.source || null,
        resume_text: candidateForm.resume_text || null,
      }),
    });

    if (res.ok) {
      setOpenCandidateModal(false);
      setCandidateForm({ first_name: '', last_name: '', email: '', phone: '', source: 'Website', resume_text: '' });
      setCandidateSkills([]);
      fetchData();
      return;
    }

    const payload = await res.json().catch(() => null);
    setError(payload?.detail || 'Failed to create candidate');
  }

  async function createApplication() {
    setError(null);
    const res = await fetch(`${API_BASE}/recruitment/applications`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(applicationForm),
    });

    if (res.ok) {
      setOpenApplicationModal(false);
      setApplicationForm({ job_id: '', candidate_id: '', status: 'Applied' });
      fetchData();
      return;
    }

    const payload = await res.json().catch(() => null);
    setError(payload?.detail || 'Failed to create application');
  }

  async function createInterview() {
    setError(null);
    const res = await fetch(`${API_BASE}/recruitment/interviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        application_id: interviewForm.application_id,
        interviewer_id: user?.id,
        scheduled_at: interviewForm.scheduled_at,
        meeting_link: interviewForm.meeting_link || null,
      }),
    });

    if (res.ok) {
      setOpenInterviewModal(false);
      setInterviewForm({ application_id: '', scheduled_at: '', meeting_link: '' });
      fetchData();
      return;
    }

    const payload = await res.json().catch(() => null);
    setError(payload?.detail || 'Failed to schedule interview');
  }

  const tabs = [
    { label: 'Job Openings', key: 'jobs', icon: 'briefcase' },
    { label: 'Candidates', key: 'candidates', icon: 'users' },
    { label: 'Applications', key: 'applications', icon: 'file-text' },
    { label: 'Interviews', key: 'interviews', icon: 'calendar' },
  ] as const satisfies readonly { label: string; key: string; icon: TailAdminIconName }[];

  const filteredTabs = tabs.filter(t => t.key === 'jobs' || isAdminOrHR);

  const recruitmentTabs = filteredTabs.map(t => ({ label: t.label, icon: <TailAdminIcon name={t.icon} className="size-4" /> }));

  if (token && (loading || error)) {
    return (
      <div className="min-h-screen bg-canvas p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          <LoadingState label="Loading recruitment dashboard" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            {recruitmentStats.map((item) => (
              <LoadingState key={item.label} label={`Loading ${item.label}`} />
            ))}
          </div>
          <LoadingState label="Loading tab content" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Breadcrumbs />
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title="Recruitment"
          description="Manage job openings, candidates, applications and interviews."
          action={isAdminOrHR && (
            <div className="flex flex-wrap gap-2">
              <TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenJobModal(true)}>
                New job
              </TailAdminButton>
              <TailAdminButton variant="outline" onClick={() => setOpenCandidateModal(true)}>
                New candidate
              </TailAdminButton>
              <TailAdminButton variant="outline" onClick={() => setOpenApplicationModal(true)}>
                New application
              </TailAdminButton>
              <TailAdminButton variant="outline" onClick={() => setOpenInterviewModal(true)}>
                Schedule interview
              </TailAdminButton>
            </div>
          )}
        />

        {error && (
          <TailAdminAlert variant="error" onClose={() => setError(null)} className="mb-4">
            <div className="flex items-center justify-between gap-3">
              <span>{error}</span>
              <TailAdminButton size="sm" variant="outline" onClick={() => void fetchData()}>Retry</TailAdminButton>
            </div>
          </TailAdminAlert>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
          {recruitmentStats.map((item) => (
            <TailAdminCard key={item.label} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-muted">{item.label}</p>
                  <p className="mt-2 text-2xl font-semibold leading-none tracking-tight text-secondary tabular-nums">{loading || error ? '—' : item.value}</p>
                </div>
                <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-${item.color}/10 text-${item.color}`}>
                  <TailAdminIcon name={item.icon} className="size-5" />
                </span>
              </div>
            </TailAdminCard>
          ))}
        </div>

        {/* Tabs */}
        <TailAdminTabs
          tabs={recruitmentTabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="line"
          ariaLabel="Recruitment tabs"
        />

        {/* Job Openings Tab */}
        <TailAdminTabPanel value={activeTab} index={0}>
          <TailAdminCard className="overflow-hidden">
            {loading ? (
              <LoadingState label="Loading job openings" />
            ) : jobs.length === 0 ? (
              <EmptyState
                title="No active job postings"
                description="Post a role to start building the pipeline."
                action={<TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenJobModal(true)}>Post a role</TailAdminButton>}
              />
            ) : (
              <div className="overflow-x-auto">
                <TailAdminTable aria-label="Job openings">
                  <TailAdminTableHead>
                    <TailAdminTableRow>
                      <TailAdminTableCell isHeader>Job Title</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Location</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Type</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Posted On</TailAdminTableCell>
                    </TailAdminTableRow>
                  </TailAdminTableHead>
                  <TailAdminTableBody>
                    {jobs.map((job) => (
                      <TailAdminTableRow key={job.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                        <TailAdminTableCell className="font-semibold text-secondary">{job.title}</TailAdminTableCell>
                        <TailAdminTableCell>{job.location || 'Remote'}</TailAdminTableCell>
                        <TailAdminTableCell>{job.employment_type || 'N/A'}</TailAdminTableCell>
                        <TailAdminTableCell>
                          <TailAdminBadge color={getStatusColor(job.status)} variant="light">{job.status}</TailAdminBadge>
                        </TailAdminTableCell>
                        <TailAdminTableCell>{formatDate(job.created_at)}</TailAdminTableCell>
                      </TailAdminTableRow>
                    ))}
                  </TailAdminTableBody>
                </TailAdminTable>
              </div>
            )}
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* Candidates Tab */}
        <TailAdminTabPanel value={activeTab} index={1}>
          <TailAdminCard className="overflow-hidden">
            {loading ? (
              <LoadingState label="Loading candidates" />
            ) : candidates.length === 0 ? (
              <EmptyState
                title="No candidates in the pool yet"
                description="Import a profile or create the first candidate card."
                action={<TailAdminButton startIcon={<TailAdminIcon name="plus" className="size-4" />} onClick={() => setOpenCandidateModal(true)}>Add candidate</TailAdminButton>}
              />
            ) : (
              <div className="overflow-x-auto">
                <TailAdminTable aria-label="Candidates">
                  <TailAdminTableHead>
                    <TailAdminTableRow>
                      <TailAdminTableCell isHeader>Candidate</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Email</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Phone</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Source</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Skills</TailAdminTableCell>
                    </TailAdminTableRow>
                  </TailAdminTableHead>
                  <TailAdminTableBody>
                    {candidates.map((candidate) => (
                      <TailAdminTableRow key={candidate.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                        <TailAdminTableCell>
                          <TailAdminAvatar name={`${candidate.first_name} ${candidate.last_name}`} size="sm" className="mr-2" />
                          <span className="font-semibold text-secondary">{candidate.first_name} {candidate.last_name}</span>
                        </TailAdminTableCell>
                        <TailAdminTableCell>{candidate.email}</TailAdminTableCell>
                        <TailAdminTableCell>{candidate.phone || 'N/A'}</TailAdminTableCell>
                        <TailAdminTableCell>{candidate.source || 'Direct'}</TailAdminTableCell>
                        <TailAdminTableCell>
                          <div className="flex flex-wrap gap-1">
                            {(candidate.parsed_skills || '')
                              .split(',')
                              .map((skill) => skill.trim())
                              .filter(Boolean)
                              .map((skill) => (
                                <TailAdminBadge key={skill} variant="light" color="primary" size="sm">{skill}</TailAdminBadge>
                              ))}
                          </div>
                        </TailAdminTableCell>
                      </TailAdminTableRow>
                    ))}
                  </TailAdminTableBody>
                </TailAdminTable>
              </div>
            )}
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* Applications Tab - Kanban Board */}
        <TailAdminTabPanel value={activeTab} index={2}>
          <TailAdminCard>
            <div className="p-4 border-b border-line">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <TailAdminInput
                  placeholder="Search applications"
                  value={applicationSearch}
                  onChange={(e) => setApplicationSearch(e.target.value)}
                  className="max-w-xs"
                  leading={<TailAdminIcon name="search" className="size-4" />}
                />
              </div>
            </div>

            {applications.length === 0 ? (
              <EmptyState
                title="No applications yet"
                description="Connect a candidate to a job to start tracking progress."
              />
            ) : (
              <div className="p-4">
                <div
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}
                >
                  {Array.from(new Set([...APPLICATION_STATUS_OPTIONS, ...applications.map(item => item.status)])).map(stage => {
                    const items = applications.filter(application => {
                      const candidate = candidateMap.get(application.candidate_id);
                      return application.status === stage && `${candidate?.first_name ?? ''} ${candidate?.last_name ?? ''} ${jobMap.get(application.job_id)?.title ?? ''}`.toLowerCase().includes(applicationSearch.toLowerCase());
                    });
                    return (
                      <div key={stage} className="bg-gray-25 dark:bg-gray-900/50 rounded-xl border border-line p-4 min-h-[400px]">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-secondary">{stage} ({items.length})</h3>
                        </div>
                        <div className="space-y-2 min-h-[300px]">
                          {items.length === 0 && (
                            <p className="text-center text-muted text-sm py-8">No matching applications.</p>
                          )}
                          {items.map((application) => {
                            const candidate = candidateMap.get(application.candidate_id);
                            const name = candidate ? `${candidate.first_name} ${candidate.last_name}` : application.candidate_id;
                            return (
                              <TailAdminCard key={application.id} className="p-3">
                                <p className="font-semibold text-secondary truncate">{name}</p>
                                <p className="text-sm text-muted truncate mb-2">{jobMap.get(application.job_id)?.title ?? application.job_id}</p>
                                <TailAdminSelect
                                  value={application.status}
                                  onChange={(value: string) => moveApplication(application.id, value)}
                                  options={APPLICATION_STATUS_OPTIONS.map(s => ({ value: s, label: s }))}
                                  disabled={moving !== null}
                                  className="text-xs"
                                />
                              </TailAdminCard>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* Interviews Tab */}
        <TailAdminTabPanel value={activeTab} index={3}>
          <TailAdminCard className="overflow-hidden">
            {loading ? (
              <LoadingState label="Loading interviews" />
            ) : interviews.length === 0 ? (
              <EmptyState
                title="No interviews scheduled"
                description="Once interviews are booked, they'll show up here."
              />
            ) : (
              <div className="overflow-x-auto">
                <TailAdminTable aria-label="Interviews">
                  <TailAdminTableHead>
                    <TailAdminTableRow>
                      <TailAdminTableCell isHeader>Interview</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Application</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Scheduled</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Status</TailAdminTableCell>
                      <TailAdminTableCell isHeader>Rating</TailAdminTableCell>
                    </TailAdminTableRow>
                  </TailAdminTableHead>
                  <TailAdminTableBody>
                    {interviews.map((interview) => (
                      <TailAdminTableRow key={interview.id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                        <TailAdminTableCell className="font-mono text-sm">{interview.id.slice(0, 8)}</TailAdminTableCell>
                        <TailAdminTableCell className="font-mono text-sm">{applicationMap.get(interview.application_id)?.id.slice(0, 8) || interview.application_id}</TailAdminTableCell>
                        <TailAdminTableCell>{formatDateTime(interview.scheduled_at)}</TailAdminTableCell>
                        <TailAdminTableCell>
                          <TailAdminBadge color={getStatusColor(interview.status)} variant="light">{interview.status}</TailAdminBadge>
                        </TailAdminTableCell>
                        <TailAdminTableCell>{interview.rating ?? 'N/A'}</TailAdminTableCell>
                      </TailAdminTableRow>
                    ))}
                  </TailAdminTableBody>
                </TailAdminTable>
              </div>
            )}
          </TailAdminCard>
        </TailAdminTabPanel>

        {/* Job Modal */}
        <TailAdminModal
          open={openJobModal}
          onClose={() => setOpenJobModal(false)}
          title="Post a New Job"
          size="lg"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setOpenJobModal(false)}>Cancel</TailAdminButton>
              <TailAdminButton onClick={createJob} disabled={!jobForm.title || !jobForm.description}>
                Create Job
              </TailAdminButton>
            </>
          }
        >
          <div className="space-y-4">
            <TailAdminInput label="Job Title" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} required />
            <TailAdminInput label="Location" value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} placeholder="e.g. Remote" />
            <TailAdminSelect
              label="Employment Type"
              value={jobForm.employment_type}
              onChange={(value: string) => setJobForm({ ...jobForm, employment_type: value })}
              options={EMPLOYMENT_TYPES.map(t => ({ value: t, label: t }))}
            />
            <TailAdminSelect
              label="Status"
              value={jobForm.status}
              onChange={(value: string) => setJobForm({ ...jobForm, status: value })}
              options={JOB_STATUS_OPTIONS.map(s => ({ value: s, label: s }))}
            />
            <div className="w-full">
              <label htmlFor="job-description" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Job Description</label>
              <div className="relative">
                <textarea
                  id="job-description"
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  rows={4}
                  className="h-28 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                />
              </div>
            </div>
            <div className="w-full">
              <label htmlFor="job-requirements" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Requirements</label>
              <div className="relative">
                <textarea
                  id="job-requirements"
                  value={jobForm.requirements}
                  onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })}
                  rows={3}
                  className="h-24 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                />
              </div>
            </div>
          </div>
        </TailAdminModal>

        {/* Candidate Modal */}
        <TailAdminModal
          open={openCandidateModal}
          onClose={() => setOpenCandidateModal(false)}
          title="Add Candidate"
          size="lg"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setOpenCandidateModal(false)}>Cancel</TailAdminButton>
              <TailAdminButton onClick={createCandidate} disabled={!candidateForm.first_name || !candidateForm.last_name || !candidateForm.email}>
                Save Candidate
              </TailAdminButton>
            </>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TailAdminInput label="First name" value={candidateForm.first_name} onChange={(e) => setCandidateForm({ ...candidateForm, first_name: e.target.value })} required />
              <TailAdminInput label="Last name" value={candidateForm.last_name} onChange={(e) => setCandidateForm({ ...candidateForm, last_name: e.target.value })} required />
            </div>
            <TailAdminInput label="Email" type="email" value={candidateForm.email} onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })} required />
            <TailAdminInput label="Phone" value={candidateForm.phone} onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })} />
            <TailAdminSelect
              label="Source"
              value={candidateForm.source}
              onChange={(value: string) => setCandidateForm({ ...candidateForm, source: value })}
              options={CANDIDATE_SOURCES.map(s => ({ value: s, label: s }))}
            />
            <div className="w-full">
              <label htmlFor="candidate-resume" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">Resume text</label>
              <div className="relative">
                <textarea
                  id="candidate-resume"
                  value={candidateForm.resume_text}
                  onChange={(e) => setCandidateForm({ ...candidateForm, resume_text: e.target.value })}
                  rows={6}
                  className="h-32 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 shadow-theme-xs outline-none transition placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-gray-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800"
                  placeholder="Paste resume text here to auto-extract skills before saving."
                />
              </div>
              <p className="mt-1.5 text-xs text-muted">Paste resume text here to auto-extract skills before saving.</p>
            </div>
            {candidateSkills.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {candidateSkills.map((skill) => (
                  <TailAdminBadge key={skill} variant="light" color="primary" size="sm">{skill}</TailAdminBadge>
                ))}
              </div>
            )}
            <TailAdminButton variant="outline" onClick={parseResume}>
              <TailAdminIcon name="refresh" className="size-4 mr-2" />
              Parse resume text
            </TailAdminButton>
          </div>
        </TailAdminModal>

        {/* Application Modal */}
        <TailAdminModal
          open={openApplicationModal}
          onClose={() => setOpenApplicationModal(false)}
          title="Create Application"
          size="md"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setOpenApplicationModal(false)}>Cancel</TailAdminButton>
              <TailAdminButton onClick={createApplication} disabled={!applicationForm.job_id || !applicationForm.candidate_id}>
                Save Application
              </TailAdminButton>
            </>
          }
        >
          <div className="space-y-4">
            <TailAdminSelect
              label="Job"
              value={applicationForm.job_id}
              onChange={(value: string) => setApplicationForm({ ...applicationForm, job_id: value })}
              options={jobs.map((job) => ({ value: job.id, label: job.title }))}
              required
            />
            <TailAdminSelect
              label="Candidate"
              value={applicationForm.candidate_id}
              onChange={(value: string) => setApplicationForm({ ...applicationForm, candidate_id: value })}
              options={candidates.map((candidate) => ({ value: candidate.id, label: `${candidate.first_name} ${candidate.last_name}` }))}
              required
            />
            <TailAdminSelect
              label="Status"
              value={applicationForm.status}
              onChange={(value: string) => setApplicationForm({ ...applicationForm, status: value })}
              options={APPLICATION_STATUS_OPTIONS.map(s => ({ value: s, label: s }))}
              required
            />
          </div>
        </TailAdminModal>

        {/* Interview Modal */}
        <TailAdminModal
          open={openInterviewModal}
          onClose={() => setOpenInterviewModal(false)}
          title="Schedule Interview"
          size="md"
          footer={
            <>
              <TailAdminButton variant="outline" onClick={() => setOpenInterviewModal(false)}>Cancel</TailAdminButton>
              <TailAdminButton onClick={createInterview} disabled={!interviewForm.application_id || !interviewForm.scheduled_at}>
                Schedule
              </TailAdminButton>
            </>
          }
        >
          <div className="space-y-4">
            <TailAdminSelect
              label="Application"
              value={interviewForm.application_id}
              onChange={(value: string) => setInterviewForm({ ...interviewForm, application_id: value })}
              options={applications.map((application) => ({
                value: application.id,
                label: `${application.id.slice(0, 8)} - ${jobMap.get(application.job_id)?.title || application.job_id}`
              }))}
              required
            />
            <TailAdminInput
              label="Scheduled at"
              type="datetime-local"
              value={interviewForm.scheduled_at}
              onChange={(e) => setInterviewForm({ ...interviewForm, scheduled_at: e.target.value })}
              required
            />
            <TailAdminInput label="Meeting link" value={interviewForm.meeting_link} onChange={(e) => setInterviewForm({ ...interviewForm, meeting_link: e.target.value })} />
          </div>
        </TailAdminModal>
      </div>
    </div>
  );
}