import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { Plus, Trash2, Save, Download, ArrowRight, ArrowLeft, Check, RefreshCw } from 'lucide-react';
import { Invoice, InvoiceItem, InvoiceStatus } from '../types';
import { saveInvoice, getInvoiceById } from '../services/storage';
import { generatePDF } from '../services/pdfGenerator';
import Input from '../components/Input';
import Button from '../components/Button';

// Default initial state
const emptyInvoice: Invoice = {
  id: '',
  number: 'INV-001',
  date: new Date().toISOString().split('T')[0],
  dueDate: '',
  status: InvoiceStatus.Draft,
  business: { name: '', address: '', phone: '', email: '' },
  client: { name: '', address: '', email: '' },
  items: [{ id: '1', name: 'Service', quantity: 1, price: 0 }],
  taxRate: 0,
  currency: '$',
  subtotal: 0,
  taxAmount: 0,
  total: 0,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

const InvoiceGenerator: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [invoice, setInvoice] = useState<Invoice>(emptyInvoice);
  const [isSaving, setIsSaving] = useState(false);

  // Load existing invoice if editing
  useEffect(() => {
    if (id) {
      const existing = getInvoiceById(id);
      if (existing) {
        setInvoice(existing);
      } else {
        navigate('/create'); // Redirect if ID not found
      }
    } else {
      // New invoice - assign ID immediately
      setInvoice(prev => ({ ...prev, id: uuidv4() }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Calculations
  const calculations = useMemo(() => {
    const subtotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const taxAmount = subtotal * (invoice.taxRate / 100);
    const total = subtotal + taxAmount;
    return { subtotal, taxAmount, total };
  }, [invoice.items, invoice.taxRate]);

  // Sync calculations to state
  useEffect(() => {
    setInvoice(prev => ({
      ...prev,
      subtotal: calculations.subtotal,
      taxAmount: calculations.taxAmount,
      total: calculations.total
    }));
  }, [calculations]);

  // Handlers
  const handleBusinessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInvoice(prev => ({ ...prev, business: { ...prev.business, [e.target.name]: e.target.value } }));
  };

  const handleClientChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInvoice(prev => ({ ...prev, client: { ...prev.client, [e.target.name]: e.target.value } }));
  };

  const handleItemChange = (id: string, field: keyof InvoiceItem, value: string | number) => {
    setInvoice(prev => ({
      ...prev,
      items: prev.items.map(item => item.id === id ? { ...item, [field]: value } : item)
    }));
  };

  const addItem = () => {
    setInvoice(prev => ({
      ...prev,
      items: [...prev.items, { id: uuidv4(), name: '', quantity: 1, price: 0 }]
    }));
  };

  const removeItem = (id: string) => {
    if (invoice.items.length === 1) return;
    setInvoice(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }));
  };

  const handleSave = async (status: InvoiceStatus = InvoiceStatus.Draft) => {
    setIsSaving(true);
    const toSave = { ...invoice, status, updatedAt: Date.now() };
    saveInvoice(toSave);
    
    // Simulate slight delay for UX
    setTimeout(() => {
      setIsSaving(false);
      navigate('/history');
    }, 500);
  };

  const handleDownload = () => {
    generatePDF(invoice);
  };

  // Steps UI
  const renderStepIndicator = () => (
    <div className="flex justify-between items-center mb-8 max-w-2xl mx-auto px-4">
      {[1, 2, 3].map(num => (
        <div key={num} className="flex flex-col items-center relative z-10">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-colors duration-300 ${
            step >= num ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
          }`}>
            {step > num ? <Check size={20} /> : num}
          </div>
          <span className={`text-xs mt-2 font-medium ${step >= num ? 'text-primary' : 'text-gray-400'}`}>
            {num === 1 ? 'Details' : num === 2 ? 'Items' : 'Summary'}
          </span>
        </div>
      ))}
      <div className="absolute top-10 left-0 w-full h-0.5 bg-gray-200 -z-0 hidden md:block" style={{ left: '50%', transform: 'translateX(-50%)', width: '30%', top: '3.5rem' }}></div> 
      {/* Simple line implementation - improved layout needed for perfect centering, but functional */}
    </div>
  );

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="bg-secondary text-white py-12 px-4 mb-6">
        <div className="max-w-4xl mx-auto">
           <h1 className="text-3xl font-heading font-bold">{id ? 'Edit Invoice' : 'Create New Invoice'}</h1>
           <p className="text-gray-400 mt-2">Fill in the details below to generate your professional invoice.</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4">
        {renderStepIndicator()}

        {/* Step 1: Details */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-secondary mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-primary rounded-full"></span> Business Info
                </h3>
                <div className="space-y-4">
                  <Input 
                    label="Business Name" 
                    name="name" 
                    value={invoice.business.name} 
                    onChange={handleBusinessChange} 
                    placeholder="e.g. Acme Studio"
                  />
                  <Input 
                    label="Email Address" 
                    name="email" 
                    type="email" 
                    value={invoice.business.email} 
                    onChange={handleBusinessChange} 
                    placeholder="contact@acme.com"
                  />
                  <Input 
                    label="Phone" 
                    name="phone" 
                    value={invoice.business.phone} 
                    onChange={handleBusinessChange} 
                    placeholder="+1 (555) 000-0000"
                  />
                  <Input 
                    label="Address" 
                    name="address" 
                    value={invoice.business.address} 
                    onChange={handleBusinessChange} 
                    placeholder="123 Creative St, Tech City"
                  />
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-xl font-bold text-secondary mb-4 flex items-center gap-2">
                  <span className="w-1 h-6 bg-secondary rounded-full"></span> Client Info
                </h3>
                <div className="space-y-4">
                  <Input 
                    label="Client Name" 
                    name="name" 
                    value={invoice.client.name} 
                    onChange={handleClientChange} 
                    placeholder="e.g. John Doe"
                  />
                  <Input 
                    label="Client Email" 
                    name="email" 
                    type="email" 
                    value={invoice.client.email} 
                    onChange={handleClientChange} 
                    placeholder="john@example.com"
                  />
                  <Input 
                    label="Client Address" 
                    name="address" 
                    value={invoice.client.address} 
                    onChange={handleClientChange} 
                    placeholder="456 Client Rd, Business City"
                  />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
               <h3 className="text-lg font-bold text-secondary mb-4">Invoice Metadata</h3>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Input 
                    label="Invoice Number" 
                    value={invoice.number} 
                    onChange={(e) => setInvoice(p => ({...p, number: e.target.value}))} 
                  />
                  <Input 
                    label="Date" 
                    type="date"
                    value={invoice.date} 
                    onChange={(e) => setInvoice(p => ({...p, date: e.target.value}))} 
                  />
                  <Input 
                    label="Currency Symbol" 
                    value={invoice.currency} 
                    onChange={(e) => setInvoice(p => ({...p, currency: e.target.value}))} 
                    className="w-20"
                  />
               </div>
            </div>
          </div>
        )}

        {/* Step 2: Items */}
        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-secondary">Line Items</h3>
                <Button onClick={addItem} size="sm" variant="secondary" icon={<Plus size={16} />}>
                  Add Item
                </Button>
              </div>

              <div className="space-y-4">
                {invoice.items.map((item, index) => (
                  <div key={item.id} className="grid grid-cols-12 gap-3 items-end p-4 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="col-span-12 md:col-span-5">
                      <Input 
                        label={index === 0 ? "Description" : ""}
                        placeholder="Item description"
                        value={item.name}
                        onChange={(e) => handleItemChange(item.id, 'name', e.target.value)}
                      />
                    </div>
                    <div className="col-span-4 md:col-span-2">
                       <Input 
                        label={index === 0 ? "Qty" : ""}
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-4 md:col-span-3">
                       <Input 
                        label={index === 0 ? "Price" : ""}
                        type="number"
                        min="0"
                        value={item.price}
                        onChange={(e) => handleItemChange(item.id, 'price', parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div className="col-span-4 md:col-span-2 flex items-center gap-2">
                       <div className="pb-2 text-sm font-bold text-gray-700 w-full text-right">
                          {invoice.currency}{(item.quantity * item.price).toFixed(2)}
                       </div>
                       <button 
                         onClick={() => removeItem(item.id)}
                         className="mb-2 p-2 text-gray-400 hover:text-red-500 transition-colors"
                         title="Remove Item"
                       >
                         <Trash2 size={18} />
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-end">
               <div className="w-full md:w-1/2 space-y-3">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>{invoice.currency}{calculations.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center gap-4">
                    <span className="text-gray-600">Tax Rate (%):</span>
                    <Input 
                      className="w-20 text-right py-1"
                      type="number"
                      min="0"
                      value={invoice.taxRate}
                      onChange={(e) => setInvoice(p => ({...p, taxRate: parseFloat(e.target.value) || 0}))}
                    />
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax Amount:</span>
                    <span>{invoice.currency}{calculations.taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="pt-3 border-t border-gray-200 flex justify-between text-xl font-bold text-primary">
                    <span>Grand Total:</span>
                    <span>{invoice.currency}{calculations.total.toFixed(2)}</span>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* Step 3: Summary */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
             <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <Save size={120} />
                </div>
                
                <div className="flex justify-between items-start border-b border-gray-100 pb-6 mb-6">
                   <div>
                      <h2 className="text-2xl font-bold text-secondary mb-1">Invoice Preview</h2>
                      <p className="text-gray-500">#{invoice.number}</p>
                   </div>
                   <div className="text-right">
                      <p className="font-bold text-xl text-primary">{invoice.currency}{calculations.total.toFixed(2)}</p>
                      <p className="text-sm text-gray-400">Due Date: {invoice.date}</p>
                   </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8 mb-8">
                   <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">From</h4>
                      <p className="font-bold text-gray-800">{invoice.business.name || 'Your Business'}</p>
                      <p className="text-gray-600 text-sm whitespace-pre-wrap">{invoice.business.address}</p>
                      <p className="text-gray-600 text-sm">{invoice.business.email}</p>
                   </div>
                   <div>
                      <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">To</h4>
                      <p className="font-bold text-gray-800">{invoice.client.name || 'Client Name'}</p>
                      <p className="text-gray-600 text-sm whitespace-pre-wrap">{invoice.client.address}</p>
                      <p className="text-gray-600 text-sm">{invoice.client.email}</p>
                   </div>
                </div>

                <table className="w-full mb-8">
                   <thead className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      <tr>
                         <th className="px-4 py-3 rounded-l-lg">Item</th>
                         <th className="px-4 py-3 text-right">Qty</th>
                         <th className="px-4 py-3 text-right">Price</th>
                         <th className="px-4 py-3 text-right rounded-r-lg">Total</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                      {invoice.items.map((item) => (
                        <tr key={item.id}>
                           <td className="px-4 py-3 text-sm text-gray-800">{item.name || 'Item'}</td>
                           <td className="px-4 py-3 text-sm text-gray-600 text-right">{item.quantity}</td>
                           <td className="px-4 py-3 text-sm text-gray-600 text-right">{invoice.currency}{item.price.toFixed(2)}</td>
                           <td className="px-4 py-3 text-sm font-medium text-gray-800 text-right">{invoice.currency}{(item.quantity * item.price).toFixed(2)}</td>
                        </tr>
                      ))}
                   </tbody>
                </table>
             </div>
          </div>
        )}
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 p-4 shadow-top z-40">
        <div className="max-w-4xl mx-auto flex justify-between items-center gap-4">
          <div>
            {step > 1 ? (
              <Button variant="outline" onClick={() => setStep(s => s - 1)}>
                <ArrowLeft size={18} className="mr-2" /> Back
              </Button>
            ) : (
               <Button variant="ghost" className="text-red-500 hover:bg-red-50 hover:text-red-600" onClick={() => navigate('/')}>
                 Cancel
               </Button>
            )}
          </div>
          
          <div className="flex gap-3">
            {step < 3 ? (
               <Button onClick={() => setStep(s => s + 1)}>
                 Next Step <ArrowRight size={18} className="ml-2" />
               </Button>
            ) : (
              <>
                 <Button variant="outline" onClick={() => handleSave(InvoiceStatus.Draft)} disabled={isSaving}>
                   <Save size={18} className="mr-2 sm:inline hidden" /> Save Draft
                 </Button>
                 <Button onClick={handleDownload}>
                   <Download size={18} className="mr-2 sm:inline hidden" /> PDF
                 </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGenerator;