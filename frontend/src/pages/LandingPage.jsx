import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  FileText, 
  TrendingUp, 
  Clock, 
  BarChart3,
  Printer,
  Scan,
  Type,
  Layers,
  Globe,
  Palette,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  CheckCircle
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      // Redirect logged-in users to their appropriate page
      const redirectPath = user.role === 'admin' ? '/dashboard' : '/billing';
      navigate(redirectPath);
    }
  }, [user, navigate]);
  const features = [
    {
      icon: FileText,
      title: 'Smart Billing',
      description: 'Multi-service transactions with automatic calculations and instant total computation'
    },
    {
      icon: TrendingUp,
      title: 'Record Tracking',
      description: 'Comprehensive daily, weekly, and monthly transaction history and analytics'
    },
    {
      icon: Clock,
      title: 'Real-time Updates',
      description: 'Live total updates as you add services and quantities to transactions'
    },
    {
      icon: BarChart3,
      title: 'Advanced Reports',
      description: 'Generate detailed reports and export to PDF or CSV format'
    }
  ];

  const services = [
    { icon: Printer, name: 'Printing (B&W)', price: 'From ₦100/page' },
    { icon: FileText, name: 'Photocopying', price: 'From ₦70/page' },
    { icon: Scan, name: 'Document Scanning', price: 'From ₦150/page' },
    { icon: Type, name: 'Professional Typing', price: 'From ₦200/page' },
    { icon: Layers, name: 'Lamination', price: 'From ₦300' },
    { icon: Globe, name: 'Internet Browsing', price: '₦500/hr' },
    { icon: Palette, name: 'Graphic Design', price: 'From ₦2,000' },
    { icon: FileText, name: 'Binding Services', price: 'From ₦400' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-2xl font-bold text-primary-600">
              Bargazal & Sons Business Center
            </div>
            <div className="flex items-center space-x-4">
              <a href="#features" className="text-gray-700 hover:text-primary-600">Features</a>
              <a href="#services" className="text-gray-700 hover:text-primary-600">Services</a>
              <a href="#about" className="text-gray-700 hover:text-primary-600">About</a>
              <a href="#contact" className="text-gray-700 hover:text-primary-600">Contact</a>
              <Link 
                to="/login" 
                className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Automate Your Business
            <span className="block text-primary-600">Operations Today</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Professional management system for computer business centers. 
            Streamline billing, track records, and generate reports with ease.
          </p>
          <div className="flex justify-center space-x-4">
            <Link 
              to="/login" 
              className="inline-flex items-center bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 text-lg font-medium"
            >
              Get Started
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
            <a 
              href="#features" 
              className="inline-flex items-center bg-white text-primary-600 px-8 py-3 rounded-lg border-2 border-primary-600 hover:bg-primary-50 text-lg font-medium"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to manage your business efficiently
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <div className="bg-primary-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our Services
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive Business Center Services at competitive prices
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <div key={index} className="bg-white p-6 rounded-lg border border-gray-200 hover:border-primary-600 hover:shadow-lg transition-all">
                  <Icon className="w-10 h-10 text-primary-600 mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {service.name}
                  </h3>
                  <p className="text-primary-600 font-medium">
                    {service.price}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              About This System
            </h2>
            <p className="text-lg text-gray-600 mb-6">
              Built by a computer science student and full-stack developer who works in a café 
              and saw the need for better operational management. This system automates daily 
              operations, reduces errors, improves accountability, and saves valuable time.
            </p>
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Production Ready</h3>
                <p className="text-gray-600">Built with best practices and scalable architecture</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Secure</h3>
                <p className="text-gray-600">JWT authentication and role-based access control</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <CheckCircle className="w-10 h-10 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Easy to Use</h3>
                <p className="text-gray-600">Intuitive interface designed for daily operations</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              Get In Touch
            </h2>
            <p className="text-lg text-gray-600 mb-12">
              Have questions? Want to implement this system in your business? Contact us!
            </p>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="flex flex-col items-center">
                <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <Mail className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Email</h3>
                <p className="text-gray-600">umarkhalifaabubakar0@gmail.com</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <Phone className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Phone</h3>
                <p className="text-gray-600">+234-906-340-6108</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                  <MapPin className="w-8 h-8 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Location</h3>
                <p className="text-gray-600">Bajoga, Funakaye L.G.A, Gombe State</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-2xl font-bold mb-4">Business Center</div>
            <p className="text-gray-400 mb-6">
              Professional Computer Business Center Management System
            </p>
            <p className="text-gray-500">
              &copy; 2026 Business Center. Built with ❤️ by a Full-Stack Developer
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;