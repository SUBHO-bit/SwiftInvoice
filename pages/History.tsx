import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Edit, Trash2, Download, Search, Plus } from 'lucide-react';
import { Invoice } from '../types';
import { getInvoices, deleteInvoice } from '../services/storage';
import { generatePDF } from '../services/pdfGenerator';
import Button from '../components/Button';

const HistoryPage: React.FC = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    setInvoices(getInvoices());
  }, []);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      deleteInvoice(id);
      setInvoices(getInvoices());
    }
  };

  const filteredInvoices = invoices.filter(inv => 
    inv.client.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    inv.number.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
         <div>
            <h1 className="text-3xl font-heading font-bold text-secondary">My Invoices</h1>
            <p className="text-gray-500 mt-1">Manage and track your generated invoices.</p>
         </div>
         <Link to="/create">
            <Button icon={<Plus size={18} />}>Create New</Button>
         </Link>
      </div>

      <div className="relative mb-8">
         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
         </div>
         <input 
           type="text"
           placeholder="Search client or invoice number..."
           className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
           value={searchTerm}
           onChange={(e) => setSearchTerm(e.target.value)}
         />
      </div>

      {filteredInvoices.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
           <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
             <FileText size={32} />
           </div>
           <h3 className="text-xl font-bold text-gray-700 mb-2">No invoices found</h3>
           <p className="text-gray-500 mb-6">Create your first invoice to see it here.</p>
           <Link to="/create">
             <Button variant="outline">Create Invoice</Button>
           </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
           {filteredInvoices.map((inv) => (
             <div key={inv.id} className="bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow p-6 group">
                <div className="flex justify-between items-start mb-4">
                   <div>
                      <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md">
                        #{inv.number}
                      </span>
                      <h3 className="text-lg font-bold text-secondary mt-2 truncate max-w-[180px]">
                        {inv.client.name || 'Unknown Client'}
                      </h3>
                      <p className="text-sm text-gray-400">{inv.date}</p>
                   </div>
                   <div className="text-right">
                      <span className="block text-lg font-bold text-secondary">
                        {inv.currency}{inv.total.toFixed(2)}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${inv.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {inv.status}
                      </span>
                   </div>
                </div>
                
                <div className="border-t border-gray-100 pt-4 flex justify-end gap-2">
                   <button 
                     onClick={() => navigate(`/create/${inv.id}`)}
                     className="p-2 text-gray-500 hover:bg-gray-50 hover:text-primary rounded-lg transition-colors"
                     title="Edit"
                   >
                     <Edit size={18} />
                   </button>
                   <button 
                     onClick={() => generatePDF(inv)}
                     className="p-2 text-gray-500 hover:bg-gray-50 hover:text-primary rounded-lg transition-colors"
                     title="Download PDF"
                   >
                     <Download size={18} />
                   </button>
                   <button 
                     onClick={() => handleDelete(inv.id)}
                     className="p-2 text-gray-500 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                     title="Delete"
                   >
                     <Trash2 size={18} />
                   </button>
                </div>
             </div>
           ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;