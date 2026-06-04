import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  ChevronDown, 
  ChevronUp, 
  Receipt,
  Eye,
  Download,
  Package
} from 'lucide-react';
import { type FactoryOrder, type FactoryPaymentItem, MOCK_FACTORY_PROJECTS } from '@/types/factory';
import { toast } from 'sonner';
import { FactoryAPI, Token } from '@/lib/api';

interface FactoryOrderItemProps {
  order: FactoryOrder;
}

const FactoryOrderItem = ({ order }: FactoryOrderItemProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-700 border-green-300">Paid</Badge>;
      case 'invoiced':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-300">Invoiced</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  const handleView = (payment: FactoryPaymentItem) => {
    if (payment.invoiceUrl) {
      window.open(payment.invoiceUrl, '_blank');
    } else {
      toast.info('Invoice not available yet');
    }
  };

  const handleDownload = (payment: FactoryPaymentItem) => {
    if (payment.invoiceUrl) {
      toast.success(`Downloading invoice for ${payment.milestone}`);
    } else {
      toast.info('Invoice not available yet');
    }
  };

  const paidAmount = order.payments
    .filter(p => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);

  const pendingAmount = order.totalValue - paidAmount;

  return (
    <Card className="border-border/50">
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CollapsibleTrigger className="w-full">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-2 rounded-xl bg-primary/10">
                  <Package className="w-5 h-5 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-semibold text-foreground">{order.projectName}</p>
                  <p className="text-sm text-muted-foreground">{order.projectId}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right hidden md:block">
                  <p className="text-lg font-bold text-foreground">₹{order.totalValue.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Total Value</p>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-sm font-medium text-green-600">₹{paidAmount.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Received</p>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-sm font-medium text-orange-600">₹{pendingAmount.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">Pending</p>
                </div>
                {isExpanded ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </div>
            </div>
          </CardContent>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <div className="border-t border-border/50 pt-4">
              <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-primary" />
                Payment Milestones
              </h4>
              <div className="space-y-2">
                {order.payments.map((payment) => (
                  <div 
                    key={payment.id} 
                    className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">{payment.milestone}</p>
                        <p className="text-xs text-muted-foreground">
                          ₹{payment.amount.toLocaleString()}
                          {payment.invoiceDate && ` · Invoiced: ${payment.invoiceDate}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusBadge(payment.status)}
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleView(payment)}
                        disabled={!payment.invoiceUrl}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleDownload(payment)}
                        disabled={!payment.invoiceUrl}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="mt-4 p-4 bg-primary/5 rounded-xl">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-lg font-bold text-foreground">₹{order.totalValue.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Total Order Value</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-green-600">₹{paidAmount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Amount Received</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-orange-600">₹{pendingAmount.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Amount Pending</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export function FactoryOrdersModule() {
  const [orders, setOrders] = useState<FactoryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const mapMockProjectsToOrders = (): FactoryOrder[] => {
    return MOCK_FACTORY_PROJECTS.map((p, idx) => {
      const totalValue = p.totalValue || 0;
      const totalReceived = p.payments.filter(pay => pay.status === 'paid').reduce((s, pay) => s + pay.amount, 0);
      return {
        id: String(p.id || idx + 1),
        projectId: p.projectId,
        projectName: p.projectName,
        totalValue,
        totalReceived,
        totalPending: totalValue - totalReceived,
        payments: p.payments,
      };
    });
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = Token.get();
      if (!token) {
        setError('Please login to view orders');
        setOrders(mapMockProjectsToOrders());
        setLoading(false);
        return;
      }

      const response = await FactoryAPI.getOrders(token);
      console.log('Factory Orders API Response:', response);
      
      if (response.success && Array.isArray(response.orders) && response.orders.length > 0) {
        const transformed: FactoryOrder[] = response.orders.map((o: any, idx: number) => {
          const totalValue = Number(o.totalValue ?? 0);
          const totalReceived = Number(o.totalReceived ?? 0);
          return {
            id: String(o.id ?? idx + 1),
            projectId: o.projectId ?? '',
            projectName: o.projectName ?? 'Unnamed Project',
            totalValue,
            totalReceived,
            totalPending: Number(o.totalPending ?? (totalValue - totalReceived)),
            payments: Array.isArray(o.payments)
              ? o.payments.map((p: any, pIdx: number) => ({
                  id: String(p.id ?? pIdx + 1),
                  milestone: p.milestone ?? p.name ?? 'Payment',
                  amount: Number(p.amount ?? 0),
                  status: p.status ?? 'pending',
                  invoiceUrl: p.invoiceUrl,
                  invoiceDate: p.invoiceDate,
                }))
              : [],
          };
        });
        setOrders(transformed);
      } else {
        setOrders(mapMockProjectsToOrders());
      }
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      setError(err?.message || 'Failed to load orders');
      setOrders(mapMockProjectsToOrders());
    } finally {
      setLoading(false);
    }
  };

  const totalValue = orders.reduce((sum, o) => sum + o.totalValue, 0);
  const totalReceived = orders.reduce((sum, o) => sum + o.totalReceived, 0);
  const totalPending = totalValue - totalReceived;

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading orders...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-destructive mb-4">{error}</p>
            <Button onClick={fetchOrders}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  const displayOrders = orders.length > 0 ? orders : mapMockProjectsToOrders();
  const displayTotalValue = displayOrders.reduce((sum, o) => sum + o.totalValue, 0);
  const displayTotalReceived = displayOrders.reduce((sum, o) => sum + o.totalReceived, 0);
  const displayTotalPending = displayTotalValue - displayTotalReceived;

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Orders</h2>
          <p className="text-muted-foreground">View all project orders and payment invoices</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-foreground">₹{displayTotalValue.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Order Value</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">₹{displayTotalReceived.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Received</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/50">
          <CardContent className="p-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">₹{displayTotalPending.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Total Pending</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order List */}
      {displayOrders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No orders found</p>
          <p className="text-sm text-muted-foreground">
            Orders from projects assigned to your factory will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayOrders.map((order) => (
            <FactoryOrderItem key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
