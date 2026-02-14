import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import Button from '../components/Button';
import { servicesAPI, transactionsAPI, settingsAPI } from '../services/api';
import { formatCurrency, calculateDiscount } from '../utils/formatUtils';
import { ShoppingCart, Plus, Minus, Trash2, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Billing = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [settings, setSettings] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState('fixed');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showCustomService, setShowCustomService] = useState(false);
  const [customService, setCustomService] = useState({
    name: '',
    price: '',
    quantity: 1,
    unit: 'item'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [servicesRes, settingsRes] = await Promise.all([
        servicesAPI.getAll({ isActive: true }),
        settingsAPI.get()
      ]);
      setServices(servicesRes.data.services);
      setSettings(settingsRes.data.settings);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const addServiceToCart = (service) => {
    const existing = selectedItems.find(item => item.service === service._id);
    
    if (existing) {
      setSelectedItems(selectedItems.map(item =>
        item.service === service._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setSelectedItems([
        ...selectedItems,
        {
          service: service._id,
          serviceName: service.name,
          pricePerUnit: service.price,
          quantity: 1,
          canEditPrice: service.price === 0 // Allow price editing for zero-price services
        }
      ]);
    }
  };

  const addCustomServiceToCart = () => {
    if (!customService.name || !customService.price || customService.price <= 0) {
      toast.error('Please enter service name and valid price');
      return;
    }

    setSelectedItems([
      ...selectedItems,
      {
        service: 'custom-' + Date.now(),
        serviceName: customService.name + ' (' + customService.unit + ')',
        pricePerUnit: Number(customService.price),
        quantity: Number(customService.quantity),
        isCustom: true
      }
    ]);

    setCustomService({ name: '', price: '', quantity: 1, unit: 'item' });
    setShowCustomService(false);
    toast.success('Custom service added');
  };

  const updateQuantity = (serviceId, quantity) => {
    if (quantity < 1) {
      removeService(serviceId);
      return;
    }
    
    setSelectedItems(selectedItems.map(item =>
      item.service === serviceId ? { ...item, quantity } : item
    ));
  };

  const updatePrice = (serviceId, price) => {
    setSelectedItems(selectedItems.map(item =>
      item.service === serviceId ? { ...item, pricePerUnit: Number(price) || 0 } : item
    ));
  };

  const removeService = (serviceId) => {
    setSelectedItems(selectedItems.filter(item => item.service !== serviceId));
  };

  const calculateSubtotal = () => {
    return selectedItems.reduce((sum, item) => sum + (item.pricePerUnit * item.quantity), 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = calculateDiscount(subtotal, discount, discountType);
    return subtotal - discountAmount;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedItems.length === 0) {
      toast.error('Please add at least one service');
      return;
    }

    // Check for zero prices
    const hasZeroPrice = selectedItems.some(item => item.pricePerUnit === 0);
    if (hasZeroPrice) {
      toast.error('Please enter price for all services');
      return;
    }

    setSubmitting(true);

    try {
      const transactionData = {
        items: selectedItems,
        discount,
        discountType,
        paymentMethod,
        customerName: customerName.trim() || undefined,
        customerPhone: customerPhone.trim() || undefined,
        notes: notes.trim() || undefined
      };

      await transactionsAPI.create(transactionData);
      
      toast.success('Transaction created successfully!');
      
      // Reset form
      setSelectedItems([]);
      setDiscount(0);
      setDiscountType('fixed');
      setPaymentMethod('cash');
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      
      // Redirect to transactions page
      navigate('/transactions');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    if (selectedItems.length > 0 && !window.confirm('Clear all items?')) return;
    
    setSelectedItems([]);
    setDiscount(0);
    setDiscountType('fixed');
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
  };

  const currency = settings?.currency || '₦';
  const subtotal = calculateSubtotal();
  const discountAmount = calculateDiscount(subtotal, discount, discountType);
  const total = calculateTotal();

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Transaction</h1>
          <p className="text-gray-600">Add services and generate billing</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Services Selection */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Services</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {services.map(service => (
                  <button
                    key={service._id}
                    onClick={() => addServiceToCart(service)}
                    className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:shadow-md transition-all text-left"
                  >
                    <div>
                      <p className="font-medium text-gray-900">{service.name}</p>
                      <p className="text-sm text-gray-500 capitalize">{service.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-primary-600">
                        {service.price === 0 ? 'Enter price' : formatCurrency(service.price, currency)}
                      </p>
                      <p className="text-xs text-gray-500">per {service.unit}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Add Custom Service Button */}
              <div className="mt-4">
                <Button
                  onClick={() => setShowCustomService(!showCustomService)}
                  variant="outline"
                  icon={Plus}
                  className="w-full"
                >
                  {showCustomService ? 'Hide Custom Service' : 'Add Custom Service'}
                </Button>
              </div>

              {/* Custom Service Form */}
              {showCustomService && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-3">
                  <h3 className="font-semibold text-gray-900">Custom Service</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Service Name
                    </label>
                    <input
                      type="text"
                      value={customService.name}
                      onChange={(e) => setCustomService({...customService, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      placeholder="e.g., Custom Printing"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Price ({currency})
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={customService.price}
                        onChange={(e) => setCustomService({...customService, price: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={customService.quantity}
                        onChange={(e) => setCustomService({...customService, quantity: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                        placeholder="1"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit
                    </label>
                    <select
                      value={customService.unit}
                      onChange={(e) => setCustomService({...customService, unit: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="item">item</option>
                      <option value="page">page</option>
                      <option value="hour">hour</option>
                      <option value="project">project</option>
                      <option value="sheet">sheet</option>
                      <option value="book">book</option>
                      <option value="photo">photo</option>
                      <option value="document">document</option>
                    </select>
                  </div>
                  <Button
                    onClick={addCustomServiceToCart}
                    variant="primary"
                    icon={Plus}
                    className="w-full"
                  >
                    Add to Cart
                  </Button>
                </div>
              )}
            </div>

            {/* Customer Info (Optional) */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Customer Information (Optional)</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="+234-XXX-XXX-XXXX"
                  />
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="2"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Additional notes..."
                />
              </div>
            </div>
          </div>

          {/* Cart / Bill */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Current Bill</h2>
                <ShoppingCart className="w-5 h-5 text-gray-400" />
              </div>

              {selectedItems.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No items added</p>
              ) : (
                <>
                  <div className="space-y-3 mb-4 max-h-72 overflow-y-auto">
                    {selectedItems.map(item => (
                      <div key={item.service} className="p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex-1 min-w-0 mr-2">
                            <p className="font-medium text-gray-900 text-sm truncate">
                              {item.serviceName}
                            </p>
                          </div>
                          <button
                            onClick={() => removeService(item.service)}
                            className="p-1 hover:bg-red-100 rounded text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        
                        {/* Price input for editable items */}
                        {(item.canEditPrice || item.isCustom) && item.pricePerUnit === 0 ? (
                          <div className="mb-2">
                            <label className="block text-xs text-gray-600 mb-1">Enter Price ({currency})</label>
                            <input
                              type="number"
                              min="0"
                              value={item.pricePerUnit}
                              onChange={(e) => updatePrice(item.service, e.target.value)}
                              className="w-full px-2 py-1 text-sm border border-primary-300 rounded focus:ring-2 focus:ring-primary-500"
                              placeholder="Enter price"
                            />
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500 mb-2">
                            {formatCurrency(item.pricePerUnit, currency)} each
                          </p>
                        )}

                        {/* Quantity controls */}
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => updateQuantity(item.service, item.quantity - 1)}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-medium">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.service, item.quantity + 1)}
                            className="p-1 hover:bg-gray-200 rounded"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          <span className="ml-auto font-semibold text-primary-600">
                            {formatCurrency(item.pricePerUnit * item.quantity, currency)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Discount */}
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Discount
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        min="0"
                        value={discount}
                        onChange={(e) => setDiscount(Number(e.target.value))}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        placeholder="0"
                      />
                      <select
                        value={discountType}
                        onChange={(e) => setDiscountType(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="fixed">{currency}</option>
                        <option value="percentage">%</option>
                      </select>
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="cash">Cash</option>
                      <option value="transfer">Bank Transfer</option>
                      <option value="card">Card</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Totals */}
                  <div className="border-t pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="font-medium">{formatCurrency(subtotal, currency)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-sm text-red-600">
                        <span>Discount:</span>
                        <span>-{formatCurrency(discountAmount, currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>Total:</span>
                      <span className="text-primary-600">{formatCurrency(total, currency)}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-6 space-y-2">
                    <Button
                      onClick={handleSubmit}
                      variant="primary"
                      size="lg"
                      icon={Save}
                      loading={submitting}
                      className="w-full"
                    >
                      Complete Transaction
                    </Button>
                    <Button
                      onClick={handleReset}
                      variant="outline"
                      icon={X}
                      className="w-full"
                    >
                      Clear All
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Billing;
