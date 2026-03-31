import { Droppable, Draggable } from '@hello-pangea/dnd';
import { CandidateCard } from './CandidateCard';
import { Candidate } from '@/store/useStore';

interface PipelineColumnProps {
  title: string;
  status: Candidate['status'];
  candidates: Candidate[];
  color: string;
}

export function PipelineColumn({ title, status, candidates, color }: PipelineColumnProps) {
  return (
    <div className="pipeline-column">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
          <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-foreground">{title}</h3>
        </div>
        <span className="bg-secondary text-muted-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
          {candidates.length}
        </span>
      </div>

      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 flex flex-col gap-3 rounded-xl p-1 transition-colors ${
              snapshot.isDraggingOver ? 'bg-primary/5' : ''
            }`}
          >
            {candidates.map((candidate, index) => (
              <Draggable key={candidate.id} draggableId={candidate.id} index={index}>
                {(provided) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                  >
                    <CandidateCard candidate={candidate} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
