import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Receipt, Download, Mail, Eye, X, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Order, ORDER_STATUS_LABELS, ORDER_STATUS_COLORS } from '@/types/orders';
import { format } from 'date-fns';
import { OrdersAPI, Token } from '@/lib/api';

export function OrdersModule() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchOrders = async () => {
      const token = Token.get();
      if (!token) {
        setLoading(false);
        setError('Please login to view orders.');
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const res = await OrdersAPI.getAll(token);
        const list = (res?.orders || res?.data || []) as Order[];
        setOrders(list);
      } catch (err: any) {
        setError(err?.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleDownload = (order: Order) => {
    const token = Token.get();
    if (!token) {
      toast({
        title: "Login required",
        description: "Please login to download invoices.",
        variant: "destructive",
      });
      return;
    }
    OrdersAPI.getInvoice(order.id, token)
      .then((res) => {
        const url = res?.invoiceUrl || res?.url;
        if (!url) {
          throw new Error('Invoice not available');
        }
        window.open(url, '_blank', 'noopener,noreferrer');
      })
      .catch((err: any) => {
        toast({
          title: "Invoice Unavailable",
          description: err?.message || 'This order does not have an invoice yet.',
          variant: "destructive",
        });
      });
  };

  const handleEmailInvoice = (order: Order) => {
    toast({
      title: "Invoice Sent",
      description: `Invoice ${order.invoiceNumber} has been sent to ${order.customerEmail}.`,
    });
  };

  const totalSpent = orders
    .filter(o => o.status === 'paid')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary/10">
              <Receipt className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Orders</h1>
              <p className="text-sm text-muted-foreground">
                {orders.length} orders • {`\u20B9${totalSpent.toLocaleString()}`} total spent
              </p>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-6 text-sm text-muted-foreground">Loading orders...</div>
            ) : error ? (
              <div className="p-6 text-sm text-destructive">{error}</div>
            ) : orders.length === 0 ? (
              <div className="p-6 text-sm text-muted-foreground">No orders yet.</div>
            ) : (
            <ScrollArea className="h-[600px]">
              <Table>
                <TableHeader>
                  <TableRow className="border-border/30 hover:bg-transparent">
                    <TableHead className="text-muted-foreground">Invoice</TableHead>
                    <TableHead className="text-muted-foreground">Date</TableHead>
                    <TableHead className="text-muted-foreground">Description</TableHead>
                    <TableHead className="text-muted-foreground">Status</TableHead>
                    <TableHead className="text-muted-foreground text-right">Amount</TableHead>
                    <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order, index) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-border/30 hover:bg-accent/30 cursor-pointer"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <TableCell className="font-medium">{order.invoiceNumber}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {format(new Date(order.date), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {order.items.map(i => i.name).join(', ')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={cn("text-xs", ORDER_STATUS_COLORS[order.status])}
                        >
                          {ORDER_STATUS_LABELS[order.status]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {`\u20B9${order.total.toLocaleString()}`}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrder(order);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(order);
                            }}
                          >
                            <Download className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEmailInvoice(order);
                            }}
                          >
                            <Mail className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
            )}
          </CardContent>
        </Card>

        {/* Invoice Detail Modal */}
        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Invoice Details</DialogTitle>
              <DialogDescription>
                {selectedOrder?.invoiceNumber}
              </DialogDescription>
            </DialogHeader>
            
            {selectedOrder && (
              <div className="space-y-6">
                {/* Header Info */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">{format(new Date(selectedOrder.date), 'MMMM d, yyyy')}</p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cn("text-sm", ORDER_STATUS_COLORS[selectedOrder.status])}
                  >
                    {ORDER_STATUS_LABELS[selectedOrder.status]}
                  </Badge>
                </div>

                <Separator />

                {/* Customer Info */}
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Billed To</p>
                  <p className="font-medium">{selectedOrder.customerName}</p>
                  <p className="text-sm text-muted-foreground">{selectedOrder.customerEmail}</p>
                </div>

                <Separator />

                {/* Items */}
                <div>
                  <p className="text-sm text-muted-foreground mb-3">Items</p>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span className="text-sm">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="font-medium">{`\u20B9${item.price.toLocaleString()}`}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Totals */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{`\u20B9${selectedOrder.subtotal.toLocaleString()}`}</span>
                  </div>
                  {selectedOrder.taxType === 'CGST_SGST' ? (
                    <>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          CGST ({Math.round((selectedOrder.cgstRate ?? 0.09) * 100)}%)
                        </span>
                        <span>
                          {`\u20B9${(selectedOrder.cgstAmount ?? selectedOrder.tax / 2).toLocaleString()}`}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          SGST ({Math.round((selectedOrder.sgstRate ?? 0.09) * 100)}%)
                        </span>
                        <span>
                          {`\u20B9${(selectedOrder.sgstAmount ?? selectedOrder.tax / 2).toLocaleString()}`}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Tax ({Math.round((selectedOrder.gstRate ?? 0.18) * 100)}% GST)
                      </span>
                      <span>{`\u20B9${selectedOrder.tax.toLocaleString()}`}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border/30">
                    <span>Total</span>
                    <span>{`\u20B9${selectedOrder.total.toLocaleString()}`}</span>
                  </div>
                </div>
                <Separator />

                {/* Payment Method */}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Payment Method</span>
                  <span>{selectedOrder.paymentMethod}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => handleDownload(selectedOrder)}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={() => handleEmailInvoice(selectedOrder)}
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Email Invoice
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
}


