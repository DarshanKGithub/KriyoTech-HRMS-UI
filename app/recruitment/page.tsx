'use client';
import dayjs from 'dayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

import { apiFetch as fetch } from '@/lib/apiBase';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { Alert, Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Grid, MenuItem, Stack, Tab, Table, TableBody, TableCell, TableHead, TableRow, Tabs, TextField, Typography, Skeleton } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd';
import EventNoteIcon from '@mui/icons-material/EventNote';
import AddIcon from '@mui/icons-material/Add';
import { PageHeader } from '@/components/common/PageHeader';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { useToast } from '@/components/providers/ToastProvider';

import Breadcrumbs from '@/components/navigation/Breadcrumbs';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { getApiBaseUrl } from '@/lib/apiBase';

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

const APPLICATION_STATUS_OPTIONS = ['Applied', 'Screening', 'Interviewing', 'Offered', 'Hired', 'Rejected'];


function formatDateTime(value: string) {
  return new Date(value).toLocaleString();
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

  const [jobForm, setJobForm] = useState({ title: '', location: '', employment_type: 'Full-time', description: '', requirements: '', status: 'Open' });
  const [candidateForm, setCandidateForm] = useState({ first_name: '', last_name: '', email: '', phone: '', source: 'Website', resume_text: '' });
  const [applicationForm, setApplicationForm] = useState({ job_id: '', candidate_id: '', status: 'Applied' });
  const [interviewForm, setInterviewForm] = useState({ application_id: '', scheduled_at: '', meeting_link: '' });

  const isAdminOrHR = hasPermission('manage_recruitment');
  const recruitmentStats = [
    { label: 'Open roles', value: jobs.filter(job => job.status === 'Open').length, accent: '#124d3e' },
    { label: 'Candidates', value: candidates.length, accent: '#16a34a' },
    { label: 'Applications', value: applications.length, accent: '#17634f' },
    { label: 'Interviews', value: interviews.length, accent: '#dc2626' },
  ];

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
    } catch (error) {
      setError(getErrorMessage(error));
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
    } catch (error) { showToast(getErrorMessage(error), 'error'); } finally { setMoving(null); }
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

  return (
    <Box>
      <Breadcrumbs />
      <PageHeader title="Recruitment" description="Manage job openings, candidates, applications and interviews." action={isAdminOrHR && <>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setOpenJobModal(true)}>New job</Button>
        <Button variant="outlined" onClick={() => setOpenCandidateModal(true)}>New candidate</Button>
        <Button variant="outlined" onClick={() => setOpenApplicationModal(true)}>New application</Button>
        <Button variant="outlined" onClick={() => setOpenInterviewModal(true)}>Schedule interview</Button>
      </>} />
      {error && <Alert severity="error" sx={{ mb: 2 }} action={<Button color="inherit" onClick={() => void fetchData()}>Retry</Button>}>{error}</Alert>}
      <Grid container spacing={2} sx={{ mb: 3 }}>{recruitmentStats.filter(item => isAdminOrHR || item.label === 'Open roles').map(item => <Grid item xs={6} md={3} key={item.label}><Card><CardContent><Typography color="text.secondary">{item.label}</Typography><Typography variant="h4">{loading || error ? '—' : item.value}</Typography></CardContent></Card></Grid>)}</Grid>
      <Tabs value={activeTab} onChange={(_, next) => setActiveTab(next)} sx={{ mb: 3, borderBottom: '1px solid #e0e7e3' }}>
        <Tab label="Job Openings" icon={<WorkIcon fontSize="small" />} iconPosition="start" />
        {isAdminOrHR && <Tab label="Candidates" icon={<PeopleIcon fontSize="small" />} iconPosition="start" />}
        {isAdminOrHR && <Tab label="Applications" icon={<AssignmentIndIcon fontSize="small" />} iconPosition="start" />}
        {isAdminOrHR && <Tab label="Interviews" icon={<EventNoteIcon fontSize="small" />} iconPosition="start" />}
      </Tabs>

      {loading ? (
        <Stack spacing={2.5} sx={{ my: 2 }}>
          <Skeleton variant="rounded" height={68} sx={{ borderRadius: 4 }} />
          <Skeleton variant="rounded" height={320} sx={{ borderRadius: 4 }} />
        </Stack>
      ) : activeTab === 0 ? (
        <Card sx={{ borderRadius: 3, border: '1px solid #e0e7e3', boxShadow: 'none' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8faf9' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Job Title</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Posted On</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {jobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                    <Stack spacing={1} alignItems="center">
                      <WorkIcon sx={{ color: '#cbd8d0' }} />
                      <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>No active job postings.</Typography>
                      <Typography sx={{ color: 'text.secondary' }}>Post a role to start building the pipeline.</Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : (
                jobs.map((job) => (
                  <TableRow key={job.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{job.title}</TableCell>
                    <TableCell>{job.location || 'Remote'}</TableCell>
                    <TableCell>{job.employment_type || 'N/A'}</TableCell>
                    <TableCell>
                      <Chip label={job.status} size="small" sx={{ bgcolor: job.status === 'Open' ? '#dcfce7' : '#f3f4f6', color: job.status === 'Open' ? '#166534' : '#4b5563', fontWeight: 700 }} />
                    </TableCell>
                    <TableCell>{new Date(job.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      ) : activeTab === 1 ? (
        <Card sx={{ borderRadius: 3, border: '1px solid #e0e7e3', boxShadow: 'none' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8faf9' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Candidate</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Email</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Phone</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Source</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Skills</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {candidates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                    <Stack spacing={1} alignItems="center">
                      <PeopleIcon sx={{ color: '#cbd8d0' }} />
                      <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>No candidates in the pool yet.</Typography>
                      <Typography sx={{ color: 'text.secondary' }}>Import a profile or create the first candidate card.</Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : (
                candidates.map((candidate) => (
                  <TableRow key={candidate.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{candidate.first_name} {candidate.last_name}</TableCell>
                    <TableCell>{candidate.email}</TableCell>
                    <TableCell>{candidate.phone || 'N/A'}</TableCell>
                    <TableCell>{candidate.source || 'Direct'}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap">
                        {(candidate.parsed_skills || '')
                          .split(',')
                          .map((skill) => skill.trim())
                          .filter(Boolean)
                          .map((skill) => (
                            <Chip key={skill} label={skill} size="small" variant="outlined" />
                          ))}
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      ) : activeTab === 2 ? (
        <Stack spacing={2}>
          <TextField label="Search applications" value={applicationSearch} onChange={event => setApplicationSearch(event.target.value)} placeholder="Candidate or job title" />
          {applications.length === 0 && <Alert severity="info">No applications yet. Connect a candidate to a job to start tracking progress.</Alert>}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', xl: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
            {Array.from(new Set([...APPLICATION_STATUS_OPTIONS, ...applications.map(item => item.status)])).map(stage => {
              const items = applications.filter(application => {
                const candidate = candidateMap.get(application.candidate_id);
                return application.status === stage && `${candidate?.first_name ?? ''} ${candidate?.last_name ?? ''} ${jobMap.get(application.job_id)?.title ?? ''}`.toLowerCase().includes(applicationSearch.toLowerCase());
              });
              return <Box component="section" key={stage} aria-label={`${stage} applications`} sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 2, minWidth: 0 }}>
                <Typography component="h2" variant="h6" sx={{ mb: 2 }}>{stage} ({items.length})</Typography>
                <Stack spacing={2}>{items.length === 0 && <Typography color="text.secondary" variant="body2">No matching applications.</Typography>}{items.map(application => {
                  const candidate = candidateMap.get(application.candidate_id);
                  const name = candidate ? `${candidate.first_name} ${candidate.last_name}` : application.candidate_id;
                  return <Card key={application.id}><CardContent><Typography fontWeight={600}>{name}</Typography><Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>{jobMap.get(application.job_id)?.title ?? application.job_id}</Typography><TextField select fullWidth size="small" label={`Stage for ${name}`} value={application.status} disabled={moving !== null} onChange={event => void moveApplication(application.id, event.target.value)}>{Array.from(new Set([...APPLICATION_STATUS_OPTIONS, application.status])).map(status => <MenuItem key={status} value={status}>{status}</MenuItem>)}</TextField></CardContent></Card>;
                })}</Stack>
              </Box>;
            })}
          </Box>
        </Stack>
      ) : (
        <Card sx={{ borderRadius: 3, border: '1px solid #e0e7e3', boxShadow: 'none' }}>
          <Table>
            <TableHead sx={{ bgcolor: '#f8faf9' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Interview</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Application</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Scheduled</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Rating</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {interviews.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                    <Stack spacing={1} alignItems="center">
                      <EventNoteIcon sx={{ color: '#cbd8d0' }} />
                      <Typography sx={{ fontWeight: 700, color: 'text.primary' }}>No interviews scheduled.</Typography>
                      <Typography sx={{ color: 'text.secondary' }}>Once interviews are booked, they’ll show up here.</Typography>
                    </Stack>
                  </TableCell>
                </TableRow>
              ) : (
                interviews.map((interview) => (
                  <TableRow key={interview.id} hover>
                    <TableCell sx={{ fontWeight: 600 }}>{interview.id.slice(0, 8)}</TableCell>
                    <TableCell>{applicationMap.get(interview.application_id)?.id.slice(0, 8) || interview.application_id}</TableCell>
                    <TableCell>{formatDateTime(interview.scheduled_at)}</TableCell>
                    <TableCell>
                      <Chip label={interview.status} size="small" sx={{ fontWeight: 700 }} />
                    </TableCell>
                    <TableCell>{interview.rating ?? 'N/A'}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}

      <Dialog open={openJobModal} onClose={() => setOpenJobModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Post a New Job</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField label="Job Title" fullWidth value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} />
            <TextField label="Location" fullWidth value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} placeholder="e.g. Remote" />
            <TextField label="Employment Type" fullWidth value={jobForm.employment_type} onChange={(e) => setJobForm({ ...jobForm, employment_type: e.target.value })} />
            <TextField label="Status" fullWidth select value={jobForm.status} onChange={(e) => setJobForm({ ...jobForm, status: e.target.value })}>
              <MenuItem value="Open">Open</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
              <MenuItem value="Closed">Closed</MenuItem>
            </TextField>
            <TextField label="Job Description" fullWidth multiline rows={4} value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} />
            <TextField label="Requirements" fullWidth multiline rows={3} value={jobForm.requirements} onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenJobModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={createJob} sx={{ bgcolor: '#17634f', textTransform: 'none' }} disabled={!jobForm.title || !jobForm.description}>
            Create Job
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openCandidateModal} onClose={() => setOpenCandidateModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Add Candidate</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={6}>
                <TextField label="First name" fullWidth value={candidateForm.first_name} onChange={(e) => setCandidateForm({ ...candidateForm, first_name: e.target.value })} />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Last name" fullWidth value={candidateForm.last_name} onChange={(e) => setCandidateForm({ ...candidateForm, last_name: e.target.value })} />
              </Grid>
            </Grid>
            <TextField label="Email" fullWidth value={candidateForm.email} onChange={(e) => setCandidateForm({ ...candidateForm, email: e.target.value })} />
            <TextField label="Phone" fullWidth value={candidateForm.phone} onChange={(e) => setCandidateForm({ ...candidateForm, phone: e.target.value })} />
            <TextField label="Source" fullWidth value={candidateForm.source} onChange={(e) => setCandidateForm({ ...candidateForm, source: e.target.value })} />
            <TextField
              label="Resume text"
              fullWidth
              multiline
              rows={6}
              value={candidateForm.resume_text}
              onChange={(e) => setCandidateForm({ ...candidateForm, resume_text: e.target.value })}
              helperText="Paste resume text here to auto-extract skills before saving."
            />
            {candidateSkills.length > 0 && (
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                {candidateSkills.map((skill) => (
                  <Chip key={skill} label={skill} size="small" />
                ))}
              </Stack>
            )}
            <Button variant="outlined" onClick={parseResume} sx={{ textTransform: 'none', fontWeight: 700 }}>
              Parse resume text
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenCandidateModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={createCandidate} sx={{ bgcolor: '#172b27', textTransform: 'none' }} disabled={!candidateForm.first_name || !candidateForm.last_name || !candidateForm.email}>
            Save Candidate
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openApplicationModal} onClose={() => setOpenApplicationModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Create Application</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField select fullWidth label="Job" value={applicationForm.job_id} onChange={(e) => setApplicationForm({ ...applicationForm, job_id: e.target.value })}>
              {jobs.map((job) => (
                <MenuItem key={job.id} value={job.id}>{job.title}</MenuItem>
              ))}
            </TextField>
            <TextField select fullWidth label="Candidate" value={applicationForm.candidate_id} onChange={(e) => setApplicationForm({ ...applicationForm, candidate_id: e.target.value })}>
              {candidates.map((candidate) => (
                <MenuItem key={candidate.id} value={candidate.id}>{candidate.first_name} {candidate.last_name}</MenuItem>
              ))}
            </TextField>
            <TextField select fullWidth label="Status" value={applicationForm.status} onChange={(e) => setApplicationForm({ ...applicationForm, status: e.target.value })}>
              {APPLICATION_STATUS_OPTIONS.map((status) => (
                <MenuItem key={status} value={status}>{status}</MenuItem>
              ))}
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenApplicationModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={createApplication} sx={{ bgcolor: '#124d3e', textTransform: 'none' }} disabled={!applicationForm.job_id || !applicationForm.candidate_id}>
            Save Application
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openInterviewModal} onClose={() => setOpenInterviewModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>Schedule Interview</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 2 }}>
            <TextField select fullWidth label="Application" value={interviewForm.application_id} onChange={(e) => setInterviewForm({ ...interviewForm, application_id: e.target.value })}>
              {applications.map((application) => (
                <MenuItem key={application.id} value={application.id}>{application.id.slice(0, 8)} - {jobMap.get(application.job_id)?.title || application.job_id}</MenuItem>
              ))}
            </TextField>
            <DateTimePicker label="Scheduled at" value={interviewForm.scheduled_at ? dayjs(interviewForm.scheduled_at) : null} onChange={value => setInterviewForm({ ...interviewForm, scheduled_at: value?.isValid() ? value.toISOString() : '' })} slotProps={{ textField: { fullWidth: true, helperText: 'Times use your browser time zone.' } }} />
            <TextField label="Meeting link" fullWidth value={interviewForm.meeting_link} onChange={(e) => setInterviewForm({ ...interviewForm, meeting_link: e.target.value })} />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenInterviewModal(false)}>Cancel</Button>
          <Button variant="contained" onClick={createInterview} sx={{ bgcolor: '#17634f', textTransform: 'none' }} disabled={!interviewForm.application_id || !interviewForm.scheduled_at}>
            Schedule
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
