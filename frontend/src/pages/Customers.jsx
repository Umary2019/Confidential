import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Gift, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { customersAPI } from '../../services/api';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import Layout from '../../components/Layout';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [segment, setSegment] = useState('');
  const [stats, setStats] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showLoyaltyModal, setShowLoyaltyModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);
  const [loyaltyOp, setLoyaltyOp] = useState('add');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    postalCode: ''
  });

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await customersAPI.getAll({ search, segment });
      setCustomers(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch customers');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await customersAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  useEffect(() => {
    fetchCustomers();
    fetchStats();
  }, [search, segment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await customersAPI.update(editingId, formData);
        toast.success('Customer updated');
      } else {
        await customersAPI.create(formData);
        toast.success('Customer created');
      }
      setShowModal(false);
      setFormData({ name: '', email: '', phone: '', address: '', city: '', state: '', postalCode: '' });
      setEditingId(null);
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (customer) => {
    setFormData(customer);
    setEditingId(customer._id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete customer?')) return;
    try {
      await customersAPI.delete(id);
      toast.success('Customer deleted');
      fetchCustomers();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleLoyalty = async () => {
    try {
      await customersAPI.updateLoyalty(selectedCustomer._id, loyaltyPoints, loyaltyOp);
      toast.success('Loyalty points updated');
      setShowLoyaltyModal(false);
      fetchCustomers();
    } catch (error) {
      toast.error('Failed to update points');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { 
      key: 'totalSpent', 
      label: 'Total Spent',
      render: (value) => `₦${value?.toFixed(2) || 0}`
    },
    { 
      key: 'loyaltyPoints', 
      label: 'Loyalty Points',
      render: (value) => value || 0
    },
    { 
      key: 'customerSegment', 
      label: 'Segment',
      render: (value) => (
        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
          {value}
        </span>
      )
    },
    {
      key: '_id',
      label: 'Actions',
      render: (id, row) => (
        <div className="flex gap-2">
          <button onClick={() => handleEdit(row)} className="text-blue-500 hover:text-blue-700">
            <Edit2 size={16} />
          </button>
          <button onClick={() => {
            setSelectedCustomer(row);
            setShowLoyaltyModal(true);
          }} className="text-green-500 hover:text-green-700">
            <Gift size={16} />
          </button>
          <button onClick={() => handleDelete(id)} className="text-red-500 hover:text-red-700">
            <Trash2 size={16} />
          </button>
        </div>
      )
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Customers</h1>
          <Button onClick={() => {
            setEditingId(null);
            setFormData({ name: '', email: '', phone: '', address: '', city: '', state: '', postalCode: '' });
            setShowModal(true);
          }} icon={<Plus size={20} />}>
            Add Customer
          </Button>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="grid grid-cols-4 gap-4">
            <div className="p-4 bg-white rounded-lg shadow">
              <p className="text-gray-600">Total Customers</p>
              <p className="text-3xl font-bold text-blue-600">{stats.totalCustomers}</p>
            </div>
            <div className="p-4 bg-white rounded-lg shadow">
              <p className="text-gray-600">Active</p>
              <p className="text-3xl font-bold text-green-600">{stats.activeCustomers}</p>
            </div>
            <div className="p-4 bg-white rounded-lg shadow">
              <p className="text-gray-600">Total Spent</p>
              <p className="text-3xl font-bold text-purple-600">₦{stats.totalSpent?.toFixed(0)}</p>
            </div>
            <div className="p-4 bg-white rounded-lg shadow">
              <p className="text-gray-600">Top Customer</p>
              <p className="text-xl font-bold">{stats.topCustomers[0]?.name || 'N/A'}</p>
            </div>
          </div>
        )}

        {/* Search & Filter */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Segments</option>
            <option value="regular">Regular</option>
            <option value="bronze">Bronze</option>
            <option value="silver">Silver</option>
            <option value="gold">Gold</option>
            <option value="platinum">Platinum</option>
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : (
          <Table columns={columns} data={customers} />
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingId ? 'Edit Customer' : 'Add Customer'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Name *"
            required
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="tel"
            placeholder="Phone *"
            required
            value={formData.phone}
            onChange={(e) => setFormData({...formData, phone: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Address"
            value={formData.address}
            onChange={(e) => setFormData({...formData, address: e.target.value})}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="City"
              value={formData.city}
              onChange={(e) => setFormData({...formData, city: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="State"
              value={formData.state}
              onChange={(e) => setFormData({...formData, state: e.target.value})}
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-3 pt-4">
            <Button type="submit">Save</Button>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>

      {/* Loyalty Points Modal */}
      <Modal open={showLoyaltyModal} onClose={() => setShowLoyaltyModal(false)} title="Update Loyalty Points">
        <div className="space-y-4">
          <p className="text-lg font-semibold">{selectedCustomer?.name}</p>
          <p className="text-gray-600">Current Points: {selectedCustomer?.loyaltyPoints}</p>
          
          <div className="flex gap-2">
            {['add', 'subtract', 'set'].map((op) => (
              <button
                key={op}
                onClick={() => setLoyaltyOp(op)}
                className={`flex-1 py-2 rounded capitalize ${
                  loyaltyOp === op ? 'bg-blue-500 text-white' : 'bg-gray-200'
                }`}
              >
                {op}
              </button>
            ))}
          </div>

          <input
            type="number"
            placeholder="Points"
            value={loyaltyPoints}
            onChange={(e) => setLoyaltyPoints(parseInt(e.target.value) || 0)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <div className="flex gap-3 pt-4">
            <Button onClick={handleLoyalty}>Update</Button>
            <Button variant="secondary" onClick={() => setShowLoyaltyModal(false)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
