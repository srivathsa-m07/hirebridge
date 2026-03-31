import { useState } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PipelineColumn } from '@/components/shared/PipelineColumn';
import { ComparePanel } from '@/components/shared/ComparePanel';
import { useStore, Candidate } from '@/store/useStore';
import { Search, Filter, Loader2, GitCompare } from 'lucide-react';

export default function RecruiterPipeline() {
  const { candidates, moveCandidateStatus, selectedCandidates, compareOpen, setCompareOpen, processingRound, setProcessingRound } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = candidates.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.skills.some((s) => s.toLowerCase().includes(search.toLowerCase()));
    const matchesFilter = filter === 'all' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const byStatus = (status: Candidate['status']) => filtered.filter((c) => c.status === status);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const newStatus = result.destination.droppableId as Candidate['status'];
    moveCandidateStatus(result.draggableId, newStatus);
  };

  const handleProcessRound = () => {
    setProcessingRound(true);
    setTimeout(() => setProcessingRound(false), 2000);
  };

  return (
    <DashboardLayout title="ATS PIPELINE ENGINE" subtitle="Candidate Processing & Ranking System">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" placeholder="Search candidates or skills..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="input-dark w-full pl-10" />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}
            className="input-dark pl-10 pr-8 appearance-none cursor-pointer min-w-[160px]">
            <option value="all">All Stages</option>
            <option value="inbound">Inbound</option>
            <option value="validated">Validated</option>
            <option value="ranked">Ranked</option>
          </select>
        </div>
        <button onClick={handleProcessRound} disabled={processingRound}
          className="btn-secondary flex items-center gap-2 disabled:opacity-50">
          {processingRound ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {processingRound ? 'Processing...' : 'Process Round'}
        </button>
        <button onClick={() => setCompareOpen(true)} disabled={selectedCandidates.length < 2}
          className="btn-primary flex items-center gap-2 disabled:opacity-50">
          <GitCompare className="w-4 h-4" />
          Alpha Compare {selectedCandidates.length > 0 && `(${selectedCandidates.length})`}
        </button>
      </div>

      {/* Pipeline Columns */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <PipelineColumn title="Inbound" status="inbound" candidates={byStatus('inbound')} color="bg-warning" />
          <PipelineColumn title="Validated" status="validated" candidates={byStatus('validated')} color="bg-info" />
          <PipelineColumn title="Ranked" status="ranked" candidates={byStatus('ranked')} color="bg-success" />
        </div>
      </DragDropContext>

      {compareOpen && <ComparePanel />}
    </DashboardLayout>
  );
}
