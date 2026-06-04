import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, Plus, Eye, Trash2, Edit2, AlertCircle, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SuperAdminCompanyAPI, Token } from '@/lib/api';
import { Company } from '@/types/superadmin';

export function CompanyManagementModule() {
  const { toast } = useToast();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [perPage] = useState(20);
  const [totalPages, setTotalPages] = useState(1);

  // Dialog states
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

  // Form states
  const [formData, setFormData] = useState({ name: '', saas_tier: 'GROWTH_SUITE', contact_email: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = Token.get();

  // Fetch companies
  const fetchCompanies = async () => {
    if (!token) return;
    try {
      setLoading(true);
      const response = await SuperAdminCompanyAPI.listCompanies(token, {
        page,
        per_page: perPage,
        search: searchQuery || undefined,
      });
      setCompanies(response.companies || []);
      setTotalPages(response.total_pages || 1);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to fetch companies',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  useEffect(() => {
    fetchCompanies();
  }, [page, searchQuery]);

  const handleCreateCompany = async () => {
    if (!token) return;
    try {
      setIsSubmitting(true);
      await SuperAdminCompanyAPI.createCompany(
        { name: formData.name, saas_tier: formData.saas_tier },
        token
      );
      toast({ title: 'Success', description: 'Company created successfully' });
      setShowCreateDialog(false);
      setFormData({ name: '', saas_tier: 'GROWTH_SUITE', contact_email: '' });
      fetchCompanies();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to create company',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateCompany = async () => {
    if (!token || !selectedCompany) return;
    try {
      setIsSubmitting(true);
      await SuperAdminCompanyAPI.updateCompany(
        selectedCompany.id,
        { name: formData.name, contact_email: formData.contact_email },
        token
      );
      toast({ title: 'Success', description: 'Company updated successfully' });
      setShowEditDialog(false);
      setSelectedCompany(null);
      setFormData({ name: '', saas_tier: 'GROWTH_SUITE', contact_email: '' });
      fetchCompanies();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to update company',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCompany = async () => {
    if (!token || !selectedCompany) return;
    try {
      setIsSubmitting(true);
      await SuperAdminCompanyAPI.deleteCompany(selectedCompany.id, token);
      toast({ title: 'Success', description: 'Company deleted successfully' });
      setShowDeleteDialog(false);
      setSelectedCompany(null);
      fetchCompanies();
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete company',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (company: Company) => {
    setSelectedCompany(company);
    setFormData({
      name: company.name,
      saas_tier: company.saas_tier,
      contact_email: company.contact_email || '',
    });
    setShowEditDialog(true);
  };

  const getStatusIcon = (status: string) => {
    return status === 'active' ? (
      <CheckCircle className="w-4 h-4 text-green-600" />
    ) : (
      <XCircle className="w-4 h-4 text-gray-400" />
    );
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Company Management</h1>
          <p className="text-muted-foreground mt-2">Manage partner companies and verify accounts</p>
        </div>
        <Button className="gap-2" onClick={() => {
          setShowCreateDialog(true);
          setFormData({ name: '', saas_tier: 'GROWTH_SUITE', contact_email: '' });
        }}>
          <Plus size={16} />
          Add Company
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input
          placeholder="Search companies..."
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

      {/* Companies Grid */}
      {!loading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence>
            {companies.map((company) => (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{company.name}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">{company.contact_email || 'N/A'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(company.status)}
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          company.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {company.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Tier</p>
                        <p className="font-medium">{company.saas_tier}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Users</p>
                        <p className="font-medium">{company.users_count || 0}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => handleEdit(company)}>
                        <Edit2 size={14} />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-red-600 gap-2"
                        onClick={() => {
                          setSelectedCompany(company);
                          setShowDeleteDialog(true);
                        }}
                      >
                        <Trash2 size={14} />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 bg-card border rounded-lg p-4 col-span-full">
              <p className="text-sm text-muted-foreground">
                Showing Page <strong>{page}</strong> of <strong>{totalPages}</strong>
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {!loading && companies.length === 0 && (
        <Card className="bg-muted/50">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground">No companies found</p>
          </CardContent>
        </Card>
      )}

      {/* Create Company Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Company</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Company Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter company name"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">SaaS Tier</label>
              <select
                value={formData.saas_tier}
                onChange={(e) => setFormData({ ...formData, saas_tier: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="GROWTH_SUITE">Growth Suite</option>
                <option value="PRO_SUITE">Pro Suite</option>
                <option value="ENTERPRISE_SUITE">Enterprise Suite</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCompany} disabled={isSubmitting || !formData.name}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Company Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Company</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Company Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter company name"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Contact Email</label>
              <Input
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                placeholder="Enter contact email"
                className="mt-1"
                type="email"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleUpdateCompany} disabled={isSubmitting || !formData.name}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Company</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to permanently delete <strong>{selectedCompany?.name}</strong>? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteCompany} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
