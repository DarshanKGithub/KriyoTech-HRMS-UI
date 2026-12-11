'use client';

import { useEffect, useState, useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/components/auth/AuthContext';
import { usePermissions } from '@/components/auth/usePermissions';
import { apiRequest, getErrorMessage } from '@/lib/api';
import { apiFetch, buildApiUrl } from '@/lib/apiBase';
import { useToast } from '@/components/providers/ToastProvider';
import { EmptyState, ErrorState } from '@/components/common/States';
import type { EmployeeDocumentPublic } from '@/types/api.generated';
import { 
  TailAdminButton, 
  TailAdminInput, 
  TailAdminSelect, 
  TailAdminModal, 
  TailAdminTable, 
  TailAdminTableBody, 
  TailAdminTableCell, 
  TailAdminTableHead, 
  TailAdminTableRow 
} from '@/components/tailadmin';

type Document = EmployeeDocumentPublic & { employee_name?: string };
type Employee = { id: string; full_name: string };
type SelectOption = { value: string; label: string };

export function DocumentManager({ employeeId }: { employeeId?: string }) {
  const { token, user } = useAuth();
  const { hasPermission } = usePermissions();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(0);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [employeeSearch, setEmployeeSearch] = useState('');
  const [documentType, setDocumentType] = useState('Employment');
  const [file, setFile] = useState<File | null>(null);
  
  const queryKey = ['documents', user?.id, user?.tenant_id, employeeId];
  
  const query = useQuery({ 
    queryKey, 
    queryFn: ({ signal }) => apiRequest<Document[]>(employeeId ? `/employees/${employeeId}/documents` : '/documents/', token, { signal }), 
    enabled: Boolean(token) 
  });
  
  const employees = useQuery({ 
    queryKey: ['document-employees', user?.tenant_id, employeeSearch], 
    queryFn: ({ signal }) => apiRequest<{ items: Employee[] }>(`/employees/?size=30&q=${encodeURIComponent(employeeSearch)}`, token, { signal }), 
    enabled: Boolean(token && open && !employeeId) 
  });
  
  const employeeOptions = useMemo(() => 
    employees.data?.items.map(emp => ({ value: emp.id, label: emp.full_name })) || [], 
    [employees.data]
  );

  const upload = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Select a document to upload.');
      if (file.size > 10 * 1024 * 1024) throw new Error('The document must be 10 MB or smaller.');
      const target = employeeId ?? selectedEmployeeId;
      if (!target || !documentType.trim()) throw new Error('Select an employee and provide a document type.');
      const body = new FormData(); body.set('file', file); body.set('document_type', documentType.trim());
      return apiRequest<Document>(`/employees/${target}/documents`, token, { method: 'POST', body });
    },
    onSuccess: () => { 
      showToast('Document uploaded.', 'success'); 
      setOpen(false); 
      setFile(null); 
      setSelectedEmployeeId(''); 
      void queryClient.invalidateQueries({ queryKey: ['documents'] }); 
    },
  });
  
  const download = useMutation({
    mutationFn: async (document: Document) => {
      const response = await apiFetch(buildApiUrl(`/employees/documents/${document.id}/download`), { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error(`The server could not provide this document (${response.status}).`);
      const objectUrl = URL.createObjectURL(await response.blob()); 
      const anchor = window.document.createElement('a');
      anchor.href = objectUrl; 
      anchor.download = document.file_name; 
      window.document.body.appendChild(anchor); 
      anchor.click(); 
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    },
    onError: error => showToast(getErrorMessage(error), 'error'),
  });
  
  const canUpload = hasPermission('manage_employee') || employeeId === user?.employee_id;
  const documents = query.data ?? [];
  const pageCount = Math.max(1, Math.ceil(documents.length / 10));
  const pageDocuments = documents.slice(page * 10, (page + 1) * 10);
  
  useEffect(() => setPage(current => Math.min(current, pageCount - 1)), [pageCount]);
  
  function openUpload() { 
    upload.reset(); 
    setSelectedEmployeeId(''); 
    setFile(null); 
    setOpen(true); 
  }
  
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">Documents are served through authenticated access checks.</p>
        {canUpload && <TailAdminButton variant="outline" startIcon={<span aria-hidden="true">↑</span>} onClick={openUpload}>Upload document</TailAdminButton>}
      </div>
      
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800">
          {query.isFetching && <p role="status" className="px-4 py-2 text-xs text-gray-500">Updating documents…</p>}
          <div className="overflow-x-auto">
            <TailAdminTable aria-label="Employee documents">
              <TailAdminTableHead>
                <TailAdminTableRow>
                  <TailAdminTableCell isHeader>Document</TailAdminTableCell>
                  {!employeeId && <TailAdminTableCell isHeader>Employee</TailAdminTableCell>}
                  <TailAdminTableCell isHeader>Type</TailAdminTableCell>
                  <TailAdminTableCell isHeader>Uploaded</TailAdminTableCell>
                  <TailAdminTableCell isHeader><span className="sr-only">Actions</span></TailAdminTableCell>
                </TailAdminTableRow>
              </TailAdminTableHead>
              <TailAdminTableBody>
                {pageDocuments.length ? (
                  pageDocuments.map(document => (
                    <TailAdminTableRow key={document.id}>
                      <TailAdminTableCell className="min-w-48 font-medium">{document.file_name}</TailAdminTableCell>
                      {!employeeId && <TailAdminTableCell>{document.employee_name ?? 'Employee'}</TailAdminTableCell>}
                      <TailAdminTableCell>{document.document_type}</TailAdminTableCell>
                      <TailAdminTableCell className="whitespace-nowrap">{new Date(document.uploaded_at).toLocaleDateString()}</TailAdminTableCell>
                      <TailAdminTableCell>
                        <TailAdminButton variant="outline" size="sm" aria-label={`Download ${document.file_name}`} disabled={download.isPending} onClick={() => download.mutate(document)}>
                          Download
                        </TailAdminButton>
                      </TailAdminTableCell>
                    </TailAdminTableRow>
                  ))
                ) : (
                  <TailAdminTableRow>
                    <TailAdminTableCell colSpan={employeeId ? 4 : 5}>
                      <EmptyState title="No documents uploaded" description="Uploaded documents will appear here." />
                    </TailAdminTableCell>
                  </TailAdminTableRow>
                )}
              </TailAdminTableBody>
            </TailAdminTable>
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 dark:border-gray-800">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {documents.length ? `${page * 10 + 1}–${Math.min((page + 1) * 10, documents.length)} of ${documents.length}` : '0 documents'}
            </p>
            <div className="flex gap-2">
              <TailAdminButton size="sm" variant="outline" disabled={page <= 0} onClick={() => setPage(value => value - 1)}>
                Previous
              </TailAdminButton>
              <TailAdminButton size="sm" variant="outline" disabled={page + 1 >= pageCount} onClick={() => setPage(value => value + 1)}>
                Next
              </TailAdminButton>
            </div>
          </div>
        </div>
      )}
      
      <TailAdminModal open={open} onClose={() => { if (!upload.isPending) setOpen(false); }} title="Upload employee document" size="md" footer={
        <>
          <TailAdminButton variant="outline" disabled={upload.isPending} onClick={() => setOpen(false)}>Cancel</TailAdminButton>
          <TailAdminButton disabled={upload.isPending || !file || !documentType.trim() || (!employeeId && !selectedEmployeeId)} onClick={() => upload.mutate()}>
            {upload.isPending ? 'Uploading…' : 'Upload document'}
          </TailAdminButton>
        </>
      }>
        <div className="space-y-4">
          {upload.isError && <ErrorState error={upload.error} />}
          
          {!employeeId && (
            <>
              <TailAdminInput 
                label="Search employees" 
                name="document-employee-search" 
                value={employeeSearch} 
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmployeeSearch(e.target.value)} 
                placeholder="Search by employee name" 
              />
              <TailAdminSelect 
                label="Employee" 
                name="document-employee" 
                required 
                value={selectedEmployeeId} 
                onChange={setSelectedEmployeeId}
                options={employeeOptions}
                placeholder="Select an employee"
                error={employees.isError ? 'Could not load employees.' : undefined}
              />
              {employees.isFetching && <p role="status" className="text-xs text-gray-500">Searching employees…</p>}
            </>
          )}
          
          <TailAdminInput 
            label="Document type" 
            name="document-type" 
            required 
            value={documentType} 
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDocumentType(e.target.value)} 
            maxLength={100} 
          />
          
          <TailAdminInput 
            label="Choose a file" 
            name="document-file" 
            type="file" 
            accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.txt" 
            onChange={event => setFile(event.target.files?.[0] ?? null)} 
            hint={file ? file.name : 'PDF, images, Word or text · Maximum 10 MB'} 
          />
        </div>
      </TailAdminModal>
    </div>
  );
}