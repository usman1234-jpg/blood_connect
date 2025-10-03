import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/sonner';
import MassEntryMode from './MassEntryMode';

interface AddDonorFormProps {
  onDonorAdded: () => void;
  universities: string[];
  massEntryState: {
    enabled: boolean;
    preset: any;
  };
  onMassEntryStateChange: (enabled: boolean, preset: any) => void;
}

const AddDonorForm: React.FC<AddDonorFormProps> = ({ 
  onDonorAdded, 
  universities, 
  massEntryState, 
  onMassEntryStateChange 
}) => {
  const { canEdit } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    blood_type: '',
    university: '',
    department: '',
    semester: '',
    city: 'Faisalabad',
    gender: 'Male',
    isHostelResident: false,
    last_donation_date: '',
    next_available_date: '',
    graduation_year: '',
    amount: '',
    notes: ''
  });

  // Apply mass entry preset when enabled
  useEffect(() => {
    if (massEntryState.enabled && massEntryState.preset) {
      setFormData(prev => ({
        ...prev,
        university: massEntryState.preset.university || prev.university,
        department: massEntryState.preset.department || prev.department,
        semester: massEntryState.preset.semester || prev.semester,
        city: massEntryState.preset.city || prev.city,
        gender: massEntryState.preset.gender || prev.gender,
        isHostelResident: massEntryState.preset.isHostelResident || prev.isHostelResident
      }));
    }
  }, [massEntryState]);

  // Auto-calculate next available date (3 months after last donation)
  useEffect(() => {
    if (formData.last_donation_date) {
      const lastDate = new Date(formData.last_donation_date);
      const nextDate = new Date(lastDate);
      nextDate.setMonth(nextDate.getMonth() + 3);
      const nextDateString = nextDate.toISOString().split('T')[0];
      setFormData(prev => ({ ...prev, next_available_date: nextDateString }));
    } else {
      setFormData(prev => ({ ...prev, next_available_date: '' }));
    }
  }, [formData.last_donation_date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit()) {
      toast.error('You do not have permission to add donors');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/donors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          graduation_year: formData.graduation_year ? parseInt(formData.graduation_year) : null,
          amount: formData.amount ? parseFloat(formData.amount) : 0
        }),
      });

      if (response.ok) {
        toast.success('Donor added successfully!');
        setFormData({
          name: '',
          phone: '',
          blood_type: '',
          university: massEntryState.enabled ? massEntryState.preset.university || '' : '',
          department: massEntryState.enabled ? massEntryState.preset.department || '' : '',
          semester: massEntryState.enabled ? massEntryState.preset.semester || '' : '',
          city: massEntryState.enabled ? massEntryState.preset.city || 'Faisalabad' : 'Faisalabad',
          gender: massEntryState.enabled ? massEntryState.preset.gender || 'Male' : 'Male',
          isHostelResident: massEntryState.enabled ? massEntryState.preset.isHostelResident || false : false,
          last_donation_date: '',
          next_available_date: '',
          graduation_year: '',
          amount: '',
          notes: ''
        });
        onDonorAdded();
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
        console.error('Server error:', response.status, errorData);
        toast.error(errorData.message || 'Failed to add donor');
      }
    } catch (error) {
      console.error('Error adding donor:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to add donor');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!canEdit()) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            You do not have permission to add donors.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <MassEntryMode
        universities={universities}
        onToggle={(enabled) => onMassEntryStateChange(enabled, massEntryState.preset)}
        onPresetChange={(preset) => onMassEntryStateChange(massEntryState.enabled, preset)}
        isEnabled={massEntryState.enabled}
        preset={massEntryState.preset}
      />
      
      <Card>
        <CardHeader>
          <CardTitle>Add New Donor</CardTitle>
          <CardDescription>Enter donor information below</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="03XX-XXXXXXX"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blood_type">Blood Type</Label>
              <Select value={formData.blood_type} onValueChange={(value) => handleInputChange('blood_type', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select blood type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A+">A+</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="AB+">AB+</SelectItem>
                  <SelectItem value="AB-">AB-</SelectItem>
                  <SelectItem value="O+">O+</SelectItem>
                  <SelectItem value="O-">O-</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="university">University</Label>
              <Select value={formData.university} onValueChange={(value) => handleInputChange('university', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select university" />
                </SelectTrigger>
                <SelectContent>
                  {universities.map((university) => (
                    <SelectItem key={university} value={university}>
                      {university}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={formData.department}
                onChange={(e) => handleInputChange('department', e.target.value)}
                placeholder="e.g., Computer Science"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Select value={formData.semester} onValueChange={(value) => handleInputChange('semester', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'].map((semester) => (
                    <SelectItem key={semester} value={semester}>
                      {semester}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => handleInputChange('city', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_donation_date">Last Donation Date (if donated)</Label>
              <Input
                id="last_donation_date"
                type="date"
                value={formData.last_donation_date}
                onChange={(e) => handleInputChange('last_donation_date', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="next_available_date">Next Available Date</Label>
              <Input
                id="next_available_date"
                type="date"
                value={formData.next_available_date}
                readOnly
                className="bg-gray-50"
              />
              <p className="text-xs text-muted-foreground">Auto-calculated (3 months after last donation)</p>
            </div>

            <div className="space-y-2 flex items-center gap-2 pt-6">
              <Switch
                id="isHostelResident"
                checked={formData.isHostelResident}
                onCheckedChange={(checked) => handleInputChange('isHostelResident', checked)}
              />
              <Label htmlFor="isHostelResident" className="cursor-pointer">Lives in Hostel</Label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
            />
          </div>

          <Button type="submit" disabled={isSubmitting} className="w-full bg-red-600 hover:bg-red-700 text-white">
            {isSubmitting ? 'Adding...' : 'Add Donor'}
          </Button>
        </form>
      </CardContent>
    </Card>
    </div>
  );
};

export default AddDonorForm;
