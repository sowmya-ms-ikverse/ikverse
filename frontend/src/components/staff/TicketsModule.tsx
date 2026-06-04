import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, Plus, Clock, CheckCircle, AlertCircle, Loader2, MessageCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SuperAdminTicketAPI, Token } from '@/lib/api';
import { SupportTicketDetail } from '@/types/superadmin';

export function TicketsModule() {
  const { toast } = useToast();
  const [tickets, setTickets] = useState<SupportTicketDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketDetail | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const token = Token.get();

  // Fetch tickets
  const fetchTickets = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const response = await SuperAdminTicketAPI.listPlatformTickets(token, {
        page: 1,
        per_page: 50,
        status: undefined,
      });
      setTickets(response.tickets || []);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to fetch tickets',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleReplyToTicket = async () => {
    if (!token || !selectedTicket || !replyText.trim()) return;
    try {
      setIsReplying(true);
      await SuperAdminTicketAPI.staffReplyToTicket(
        selectedTicket.ticket_code,
        { content: replyText },
        token
      );
      toast({ title: 'Success', description: 'Reply sent successfully' });
      setReplyText('');
      fetchTickets();
      // Refresh selected ticket
      const updatedTicket = await SuperAdminTicketAPI.getAdminTicketDetail(selectedTicket.ticket_code, token);
      setSelectedTicket(updatedTicket.data);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to send reply',
        variant: 'destructive',
      });
    } finally {
      setIsReplying(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open':
        return <AlertCircle className="text-red-500" size={16} />;
      case 'in_progress':
        return <Clock className="text-yellow-500" size={16} />;
      case 'resolved':
      case 'closed':
        return <CheckCircle className="text-green-500" size={16} />;
      default:
        return null;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredTickets = tickets.filter(ticket => 
    ticket.ticket_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Support Tickets</h1>
          <p className="text-muted-foreground mt-2">Manage user support requests and issues ({tickets.length})</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input 
          placeholder="Search tickets..." 
          className="pl-10"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      )}

      {/* Tickets List */}
      {!loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>All Tickets</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredTickets.length === 0 ? (
                <div className="text-center py-8">
                  <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">No tickets found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <AnimatePresence>
                    {filteredTickets.map((ticket) => (
                      <motion.div
                        key={ticket.ticket_code}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        onClick={() => {
                          setSelectedTicket(ticket);
                          setShowDetail(true);
                        }}
                        className="flex items-center justify-between p-4 bg-muted rounded-lg hover:bg-muted/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-4 flex-1">
                          {getStatusIcon(ticket.status)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium text-foreground">{ticket.title}</p>
                              <span className="text-xs text-muted-foreground">({ticket.ticket_code})</span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">{ticket.category}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                            {ticket.priority}
                          </span>
                          <Button variant="outline" size="sm">View</Button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Ticket Detail Dialog */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Ticket {selectedTicket?.ticket_code}: {selectedTicket?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedTicket && (
            <div className="space-y-6">
              {/* Ticket Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="font-medium capitalize">{selectedTicket.status}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Priority</p>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(selectedTicket.priority)}`}>
                    {selectedTicket.priority}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Category</p>
                  <p className="font-medium">{selectedTicket.category}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="font-medium">{new Date(selectedTicket.created_at || '').toLocaleDateString()}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <p className="text-sm font-medium mb-2">Description</p>
                <p className="text-sm text-muted-foreground">{selectedTicket.description}</p>
              </div>

              {/* Comments */}
              <div>
                <p className="text-sm font-medium mb-3 flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Comments ({selectedTicket.comments?.length || 0})
                </p>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {selectedTicket.comments && selectedTicket.comments.length > 0 ? (
                    selectedTicket.comments.map((comment, idx) => (
                      <div key={idx} className="p-3 bg-muted rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium">{comment.author_name}</p>
                          <span className="text-xs text-muted-foreground">
                            {comment.is_staff_reply ? 'Staff Reply' : 'User'}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{comment.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(comment.created_at || '').toLocaleString()}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No comments yet</p>
                  )}
                </div>
              </div>

              {/* Reply Form */}
              <div>
                <p className="text-sm font-medium mb-2">Add Reply</p>
                <textarea
                  placeholder="Type your reply..."
                  className="w-full p-2 border rounded-md text-sm"
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  disabled={isReplying}
                />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowDetail(false)}>
                  Close
                </Button>
                <Button onClick={handleReplyToTicket} disabled={isReplying || !replyText.trim()}>
                  {isReplying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reply'}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
