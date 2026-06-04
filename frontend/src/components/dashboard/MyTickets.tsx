import { useState } from 'react';
import { motion } from 'framer-motion';
import { Ticket, Plus, ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format } from 'date-fns';

export interface SupportTicket {
  id: string;
  title: string;
  status: 'open' | 'in-progress' | 'closed';
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  lastUpdated: Date;
}

interface MyTicketsProps {
  tickets: SupportTicket[];
  onViewAll?: () => void;
  onCreateTicket?: () => void;
}

const STATUS_LABELS: Record<SupportTicket['status'], string> = {
  'open': 'Open',
  'in-progress': 'In Progress',
  'closed': 'Closed',
};

const STATUS_COLORS: Record<SupportTicket['status'], string> = {
  'open': 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  'in-progress': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  'closed': 'bg-green-500/10 text-green-600 border-green-500/20',
};

const PRIORITY_COLORS: Record<SupportTicket['priority'], string> = {
  'low': 'bg-gray-500/10 text-gray-600 border-gray-500/20',
  'medium': 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  'high': 'bg-red-500/10 text-red-600 border-red-500/20',
};

export function MyTickets({ tickets, onViewAll, onCreateTicket }: MyTicketsProps) {
  const activeTickets = tickets.filter(t => t.status !== 'closed').length;
  const closedTickets = tickets.filter(t => t.status === 'closed').length;
  const [viewAllOpen, setViewAllOpen] = useState(false);

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
      return;
    }
    setViewAllOpen(true);
  };

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Ticket className="w-5 h-5 text-primary" />
          My Tickets
        </CardTitle>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleViewAll}
        >
          View All
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </CardHeader>
      <CardContent>
        {/* Summary Stats */}
        <div className="flex items-center gap-4 mb-4 p-3 rounded-lg bg-muted/50">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-yellow-500" />
            <span className="text-sm">
              <span className="font-semibold">{activeTickets}</span>
              <span className="text-muted-foreground ml-1">Active</span>
            </span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span className="text-sm">
              <span className="font-semibold">{closedTickets}</span>
              <span className="text-muted-foreground ml-1">Closed</span>
            </span>
          </div>
        </div>

        {tickets.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-8 text-center"
          >
            <div className="p-4 rounded-full bg-muted mb-3">
              <Ticket className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-3">No support tickets</p>
            <Button variant="outline" size="sm" onClick={onCreateTicket}>
              <Plus className="w-4 h-4 mr-1" />
              Create Ticket
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-2">
            {tickets.slice(0, 2).map((ticket, index) => (
              <motion.div
                key={ticket.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-foreground truncate">{ticket.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Updated {format(ticket.lastUpdated, 'MMM d, yyyy')}
                  </p>
                </div>
                <div className="flex items-center gap-2 ml-3">
                  <Badge variant="outline" className={`text-xs ${PRIORITY_COLORS[ticket.priority]}`}>
                    {ticket.priority}
                  </Badge>
                  <Badge variant="outline" className={`text-xs ${STATUS_COLORS[ticket.status]}`}>
                    {STATUS_LABELS[ticket.status]}
                  </Badge>
                </div>
              </motion.div>
            ))}
            <Button variant="outline" size="sm" className="w-full" onClick={onCreateTicket}>
              <Plus className="w-4 h-4 mr-1" />
              Create Ticket
            </Button>
          </div>
        )}
      </CardContent>

      <Dialog open={viewAllOpen} onOpenChange={setViewAllOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Ticket className="w-5 h-5 text-primary" />
              My Tickets
            </DialogTitle>
          </DialogHeader>
          {tickets.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No support tickets
            </div>
          ) : (
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/30 hover:border-primary/30 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">{ticket.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Updated {format(ticket.lastUpdated, 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <Badge variant="outline" className={`text-xs ${PRIORITY_COLORS[ticket.priority]}`}>
                      {ticket.priority}
                    </Badge>
                    <Badge variant="outline" className={`text-xs ${STATUS_COLORS[ticket.status]}`}>
                      {STATUS_LABELS[ticket.status]}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
