import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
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
  CheckCircle,
  Menu,
  X
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    { icon: Printer, name: 'Printing (B&W)'},
    { icon: FileText, name: 'Photocopying'},
    { icon: Scan, name: 'Document Scanning'},
    { icon: Type, name: 'Professional Typing'},
    { icon: Layers, name: 'Lamination' },
    { icon: Globe, name: 'Internet Browsing' },
    { icon: Palette, name: 'Graphic Design' },
    { icon: FileText, name: 'Binding Services' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white shadow-sm z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-lg sm:text-2xl font-bold text-primary-600 truncate">
              Bargazal & Sons Business Center
            </div>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-4 lg:space-x-6">
              <a href="#features" className="text-gray-700 hover:text-primary-600 text-sm lg:text-base">Features</a>
              <a href="#services" className="text-gray-700 hover:text-primary-600 text-sm lg:text-base">Services</a>
              <a href="#about" className="text-gray-700 hover:text-primary-600 text-sm lg:text-base">About</a>
              <a href="#contact" className="text-gray-700 hover:text-primary-600 text-sm lg:text-base">Contact</a>
              <Link 
                to="/login" 
                className="bg-primary-600 text-white px-4 lg:px-6 py-2 rounded-lg hover:bg-primary-700 text-sm lg:text-base"
              >
                Login
              </Link>
            </div>
            
            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 text-gray-700 hover:text-primary-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
          
          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-4 border-t">
              <a 
                href="#features" 
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Features
              </a>
              <a 
                href="#services" 
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Services
              </a>
              <a 
                href="#about" 
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                About
              </a>
              <a 
                href="#contact" 
                className="block py-2 text-gray-700 hover:text-primary-600"
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </a>
              <Link 
                to="/login" 
                className="block mt-3 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-center"
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 sm:pt-32 pb-12 sm:pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4 sm:mb-6">
            Automate Your Business
            <span className="block text-primary-600">Operations Today</span>
          </h1>
          <p className="text-base sm:text-lg md:text-xl text-gray-600 mb-6 sm:mb-8 max-w-3xl mx-auto px-2">
            Professional management system for computer business centers. 
            Streamline billing, track records, and generate reports with ease.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 px-2">
            <Link 
              to="/login" 
              className="inline-flex items-center justify-center bg-primary-600 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-lg hover:bg-primary-700 text-base sm:text-lg font-medium"
            >
              Get Started
              <ArrowRight className="ml-2 w-4 sm:w-5 h-4 sm:h-5" />
            </Link>
            <a 
              href="#features" 
              className="inline-flex items-center justify-center bg-white text-primary-600 px-6 sm:px-8 py-2 sm:py-3 rounded-lg border-2 border-primary-600 hover:bg-primary-50 text-base sm:text-lg font-medium"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-4">
              Powerful Features
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 px-2">
              Everything you need to manage your business efficiently
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="bg-white p-4 sm:p-6 rounded-lg shadow-sm hover:shadow-md transition-shadow">
                  <div className="bg-primary-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary-600" />
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2 sm:mb-4">
              Our Services
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 px-2">
              Comprehensive Business Center Services at competitive prices
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {services.map((service, index) => {
              const Icon = service.icon;
              return (
                <div key={index} className="bg-white p-4 sm:p-6 rounded-lg border border-gray-200 hover:border-primary-600 hover:shadow-lg transition-all">
                  <Icon className="w-8 sm:w-10 h-8 sm:h-10 text-primary-600 mb-3" />
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1">
                    {service.name}
                  </h3>
                  <p className="text-primary-600 font-medium text-sm sm:text-base">
                    {service.price}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-12 sm:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-6">
              About This System
            </h2>
            <p className="text-base sm:text-lg text-gray-600 mb-4 sm:mb-6 px-2">
              Built by a computer science student and full-stack developer who works in a café 
              and saw the need for better operational management. This system automates daily 
              operations, reduces errors, improves accountability, and saves valuable time.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-8 sm:mt-12">
              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <CheckCircle className="w-8 sm:w-10 h-8 sm:h-10 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2 text-base sm:text-lg">Production Ready</h3>
                <p className="text-sm sm:text-base text-gray-600">Built with best practices and scalable architecture</p>
              </div>
              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <CheckCircle className="w-8 sm:w-10 h-8 sm:h-10 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2 text-base sm:text-lg">Secure</h3>
                <p className="text-sm sm:text-base text-gray-600">JWT authentication and role-based access control</p>
              </div>
              <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm">
                <CheckCircle className="w-8 sm:w-10 h-8 sm:h-10 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2 text-base sm:text-lg">Easy to Use</h3>
                <p className="text-sm sm:text-base text-gray-600">Intuitive interface designed for daily operations</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-12 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4 sm:mb-6">
              Get In Touch
            </h2>
            <p className="text-base sm:text-lg text-gray-600 mb-8 sm:mb-12 px-2">
              Have questions? Want to implement this system in your business? Contact us!
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8">
              <div className="flex flex-col items-center px-2">
                <div className="bg-primary-100 w-12 sm:w-16 h-12 sm:h-16 rounded-full flex items-center justify-center mb-4">
                  <Mail className="w-6 sm:w-8 h-6 sm:h-8 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-base sm:text-lg">Email</h3>
                <p className="text-sm sm:text-base text-gray-600 break-all">umarkhalifaabubakar0@gmail.com</p>
              </div>
              <div className="flex flex-col items-center px-2">
                <div className="bg-primary-100 w-12 sm:w-16 h-12 sm:h-16 rounded-full flex items-center justify-center mb-4">
                  <Phone className="w-6 sm:w-8 h-6 sm:h-8 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-base sm:text-lg">Phone</h3>
                <p className="text-sm sm:text-base text-gray-600">+234-906-340-6108</p>
              </div>
              <div className="flex flex-col items-center px-2">
                <div className="bg-primary-100 w-12 sm:w-16 h-12 sm:h-16 rounded-full flex items-center justify-center mb-4">
                  <MapPin className="w-6 sm:w-8 h-6 sm:h-8 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2 text-base sm:text-lg">Location</h3>
                <p className="text-sm sm:text-base text-gray-600">Bajoga, Funakaye L.G.A, Gombe State</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-xl sm:text-2xl font-bold mb-2 sm:mb-4">Bargazal & Sons Business Center</div>
            <p className="text-sm sm:text-base text-gray-400 mb-4 sm:mb-6">
              Professional Computer Business Center Management System
            </p>
            <p className="text-xs sm:text-sm text-gray-500">
              &copy; 2026 Business Center. Built with ❤️ by Comrd. Umar Abubakar (Software Director I NACOS GSU)
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;