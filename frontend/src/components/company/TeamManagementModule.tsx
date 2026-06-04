import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Plus, Mail, Phone, Trash2 } from 'lucide-react';

export function TeamManagementModule() {
  const team = [
    { id: 1, name: 'Raj Patel', role: 'Project Manager', email: 'raj@company.com', phone: '+91-98765-43210', status: 'Active' },
    { id: 2, name: 'Priya Sharma', role: 'Site Supervisor', email: 'priya@company.com', phone: '+91-98765-43211', status: 'Active' },
    { id: 3, name: 'Amit Kumar', role: 'Accounts', email: 'amit@company.com', phone: '+91-98765-43212', status: 'Inactive' },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Team Management</h1>
          <p className="text-muted-foreground mt-2">Manage your team members and their access</p>
        </div>
        <Button className="gap-2">
          <Plus size={16} />
          Add Member
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
        <Input placeholder="Search team members..." className="pl-10" />
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {team.map((member) => (
          <Card key={member.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{member.name}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{member.role}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  member.status === 'Active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {member.status}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Mail size={16} className="text-muted-foreground" />
                <a href={`mailto:${member.email}`} className="text-primary hover:underline">{member.email}</a>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone size={16} className="text-muted-foreground" />
                <a href={`tel:${member.phone}`} className="text-primary hover:underline">{member.phone}</a>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1">Edit</Button>
                <Button variant="outline" size="sm" className="text-red-600">
                  <Trash2 size={14} />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
