import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, Zap, Shield, ChevronRight, Star } from 'lucide-react';
import Button from '../components/Button';

const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative px-4 py-20 md:py-32 bg-gradient-to-b from-background to-white overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-accent/30 blur-3xl opacity-50"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-primary/10 blur-3xl opacity-50"></div>
        
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-semibold tracking-wide">
            v2.0 Now Available
          </div>
          <h1 className="text-4xl md:text-6xl font-heading font-extrabold text-secondary leading-tight mb-6">
            Simple & Fast <span className="text-primary">Invoice Generator</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Create professional invoices, download PDF, and save drafts directly from your browser. No sign-up required for basic features.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/create">
              <Button size="lg" className="w-full sm:w-auto shadow-xl shadow-primary/20">
                Create Invoice Now
              </Button>
            </Link>
            <Link to="/history">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                View History
              </Button>
            </Link>
          </div>
          
          <div className="mt-12 flex items-center justify-center gap-2 text-sm text-gray-500">
             <div className="flex -space-x-2">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 overflow-hidden">
                     <img src={`https://picsum.photos/32/32?random=${i}`} alt="User" />
                  </div>
                ))}
             </div>
             <span className="font-medium text-secondary ml-2">Trusted by 10,000+ freelancers</span>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-10">
            {[
              { 
                icon: <Zap className="text-primary" size={32} />, 
                title: "Lightning Fast", 
                desc: "Generate invoices in seconds with our optimized auto-calculation engine." 
              },
              { 
                icon: <Shield className="text-primary" size={32} />, 
                title: "Local Privacy", 
                desc: "Your data stays on your device. We use local storage technology for maximum privacy." 
              },
              { 
                icon: <CheckCircle className="text-primary" size={32} />, 
                title: "Professional PDF", 
                desc: "Export clean, branded PDFs that look great on any device or printed paper." 
              }
            ].map((feature, idx) => (
              <div key={idx} className="p-8 rounded-2xl bg-background border border-gray-100 hover:shadow-lg transition-shadow duration-300">
                <div className="w-14 h-14 bg-white rounded-xl shadow-sm flex items-center justify-center mb-6 text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-secondary mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-secondary text-white relative">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Loved by Freelancers</h2>
            <p className="text-gray-400">Here is what our users have to say.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
             {[1, 2, 3].map((i) => (
               <div key={i} className="bg-white/5 backdrop-blur-sm p-6 rounded-xl border border-white/10">
                 <div className="flex gap-1 text-yellow-400 mb-4">
                   {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="currentColor" />)}
                 </div>
                 <p className="text-gray-300 mb-6">"This tool saved me hours of work. The interface is so clean and the PDF generation is instant. Highly recommended!"</p>
                 <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-full bg-gray-600 overflow-hidden">
                     <img src={`https://picsum.photos/40/40?random=${i + 10}`} alt="User" />
                   </div>
                   <div>
                     <div className="font-semibold text-white">Alex Morgan</div>
                     <div className="text-xs text-gray-400">Graphic Designer</div>
                   </div>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-20 bg-accent/20">
         <div className="max-w-4xl mx-auto text-center px-4">
            <h2 className="text-3xl font-bold text-secondary mb-6">Ready to get paid faster?</h2>
            <p className="text-gray-600 mb-8 max-w-xl mx-auto">Start creating professional invoices today. No credit card required.</p>
            <Link to="/create">
              <Button size="lg" className="shadow-lg">
                Create Your First Invoice <ChevronRight className="ml-2" size={20} />
              </Button>
            </Link>
         </div>
      </section>
    </div>
  );
};

export default HomePage;