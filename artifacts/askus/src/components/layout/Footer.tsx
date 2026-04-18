import { Link } from "wouter";
import { Scale, Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#050B14] border-t border-white/10 text-gray-400 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <Scale className="h-6 w-6 text-primary" />
              <span className="font-serif text-2xl font-bold tracking-tight text-white">
                Ask<span className="text-primary">Us</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              The premier academic platform for Indian law students. Authoritative study materials, meticulously organized for serious legal scholars.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg font-bold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link href="/subjects" className="hover:text-primary transition-colors">Subjects Directory</Link></li>
              <li><Link href="/resources" className="hover:text-primary transition-colors">Browse Resources</Link></li>
              <li><Link href="/search" className="hover:text-primary transition-colors">Advanced Search</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-bold text-white mb-4">Popular Subjects</h3>
            <ul className="space-y-2">
              <li><Link href="/subjects/1" className="hover:text-primary transition-colors">Constitutional Law</Link></li>
              <li><Link href="/subjects/2" className="hover:text-primary transition-colors">Bharatiya Nyaya Sanhita</Link></li>
              <li><Link href="/subjects/3" className="hover:text-primary transition-colors">Law of Contracts</Link></li>
              <li><Link href="/subjects/4" className="hover:text-primary transition-colors">Family Law</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-bold text-white mb-4">Contact</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span className="text-sm">National Law University Campus, Block B, New Delhi, India</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary shrink-0" />
                <span className="text-sm">support@askus-law.in</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <span className="text-sm">+91 (800) 123-4567</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm">
            &copy; {new Date().getFullYear()} AskUs Legal Academic Platform. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm">
            <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="#" className="hover:text-white transition-colors">Honor Code</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
