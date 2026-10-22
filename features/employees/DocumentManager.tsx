'use client';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Autocomplete, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import UploadFile from '@mui/icons-material/UploadFile';
import Download from '@mui/icons-material/Download';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';
import { useToast } from '@/components/providers/ToastProvider';
import { EmptyState, ErrorState } from '@/components/common/States';
import type { EmployeeDocumentPublic } from '@/types/api.generated';

type Document = EmployeeDocumentPublic & { employee_name?: string };
type Employee = { id: string; full_name: string };
export function DocumentManager({ employeeId }: { employeeId?: string }) {
  const { token, user } = useAuth();
  const { hasPermission } = usePermissions();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [documentType, setDocumentType] = useState('Employment');
  const [file, setFile] = useState<File | null>(null);
  const queryKey = ['documents', user?.id, user?.tenant_id, employeeId];
  const query = useQuery({ queryKey, queryFn: ({ signal }) => apiRequest<Document[]>(employeeId ? `/employees/${employeeId}/documents` : '/documents/', token, { signal }), enabled: Boolean(token) });
  const employees = useQuery({ queryKey: ['document-employees', user?.tenant_id, employeeSearch], queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?size=30&q=${encodeURIComponent(employeeSearch)}`, token, { signal }), enabled: Boolean(token && open && !employeeId) });
  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Select a document to upload.');
      if (file.size > 10 * 1024 * 1024) throw new Error('The document must be 10 MB or smaller.');
      const target = employeeId ?? selectedEmployee?.id;
      if (!target || !documentType.trim()) throw new Error('Select an employee and provide a document type.');
      const body = new FormData();
      body.set('file', file); body.set('document_type', documentType.trim());
      return apiRequest<Document>(`/employees/${target}/documents`, token, { method: 'POST', body });
    },
    onSuccess: () => { showToast('Document uploaded.', 'success'); setOpen(false); setFile(null); void queryClient.invalidateQueries({ queryKey: ['documents'] }); },
  });
  const download = useMutation({
    mutationFn: async (document: Document) => {
      const response = await apiFetch(buildApiUrl(`/employees/documents/${document.id}/download`), { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error(`The server could not provide this document (${response.status}).`);
      const objectUrl = URL.createObjectURL(await response.blob());
      const anchor = window.document.createElement('a');
      anchor.href = objectUrl; anchor.download = document.file_name;
      window.document.body.appendChild(anchor); anchor.click(); anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    },
    onError: error => showToast(getErrorMessage(error), 'error'),
  });
  const canUpload = hasPermission('manage_employee') || employeeId === user?.employee_id;
  const columns: GridColDef<Document>[] = [
    { field: 'file_name', headerName: 'Document', flex: 1, minWidth: 220 },
    ...(!employeeId ? [{ field: 'employee_name', headerName: 'Employee', width: 200 }] : []),
    { field: 'document_type', headerName: 'Type', width: 140 },
    { field: 'uploaded_at', headerName: 'Uploaded', width: 180, valueFormatter: value => new Date(String(value)).toLocaleDateString() },
    { field: 'download', headerName: 'Download', width: 100, sortable: false, renderCell: ({ row }) => <Tooltip title={`Download ${row.file_name}`}><span><IconButton aria-label={`Download ${row.file_name}`} disabled={download.isPending} onClick={() => download.mutate(row)}><Download /></IconButton></span></Tooltip> },
  ];
  return <Box>
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}><Typography variant="body2" color="text.secondary">Documents are served through authenticated access checks.</Typography>{canUpload && <Button startIcon={<UploadFile />} variant="outlined" onClick={() => { upload.reset(); setOpen(true); }}>Upload document</Button>}</Stack>
    {query.isError ? <ErrorState error={query.error} onRetry={() => void query.refetch()} /> : <Box sx={{ height: 430, width: '100%', bgcolor: 'background.paper' }}><DataGrid<Document> aria-label="Employee documents" rows={query.data ?? []} columns={columns} loading={query.isFetching} disableRowSelectionOnClick pageSizeOptions={[10, 20, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }} slots={{ noRowsOverlay: () => <EmptyState title="No documents uploaded" description="Uploaded documents will appear here." /> }} /></Box>}
    <Dialog open={open} onClose={upload.isPending ? undefined : () => setOpen(false)} fullWidth maxWidth="sm" aria-labelledby="upload-document-title"><DialogTitle id="upload-document-title">Upload employee document</DialogTitle><DialogContent><Stack spacing={2.5} sx={{ pt: 1 }}>
      {upload.isError && <ErrorState error={upload.error} />}
      {!employeeId && <Autocomplete options={employees.data?.items ?? []} value={selectedEmployee} getOptionLabel={item => item.full_name} isOptionEqualToValue={(a, b) => a.id === b.id} filterOptions={items => items} onInputChange={(_, value, reason) => { if (reason === 'input') setEmployeeSearch(value); }} onChange={(_, value) => setSelectedEmployee(value)} renderInput={params => <TextField {...params} label="Employee" required />} />}
      {employees.isError && <ErrorState error={employees.error} onRetry={() => void employees.refetch()} />}
      <TextField label="Document type" required value={documentType} onChange={event => setDocumentType(event.target.value)} inputProps={{ maxLength: 100 }} />
      <Button component="label" variant="outlined" startIcon={<UploadFile />}>{file?.name ?? 'Choose a file'}<Box component="input" type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt" onChange={(event: React.ChangeEvent<HTMLInputElement>) => setFile(event.target.files?.[0] ?? null)} /></Button>
      <Typography variant="caption" color="text.secondary">PDF, images, Word or text · Maximum 10 MB</Typography>
    </Stack></DialogContent><DialogActions><Button disabled={upload.isPending} onClick={() => setOpen(false)}>Cancel</Button><Button variant="contained" disabled={upload.isPending || !file || !documentType.trim() || !employeeId && !selectedEmployee} onClick={() => upload.mutate()}>{upload.isPending ? 'Uploading…' : 'Upload document'}</Button></DialogActions></Dialog>
  </Box>;
}
