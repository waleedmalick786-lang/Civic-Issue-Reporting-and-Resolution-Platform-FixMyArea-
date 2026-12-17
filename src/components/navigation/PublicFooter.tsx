import React from 'react';
import Link from 'next/link';
import { BrandLogo } from '../common/BrandLogo';
import { ShieldAlert, Heart, MapPin, Phone, Mail } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-slate-400 leading-relaxed">
              Empowering citizens and local authorities to collaborate seamlessly for cleaner, safer, and better-maintained communities.
            </p>
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <ShieldAlert className="w-4 h-4 text-slate-400" />
              <span>Verified Civic Technology Platform</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/issues" className="hover:text-white transition-colors">Public Issues Map</Link></li>
              <li><Link href="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">About Our Platform</Link></li>
            </ul>
          </div>

          {/* Citizen Portals */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Role Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/citizen/dashboard" className="hover:text-white transition-colors">Citizen Portal</Link></li>
              <li><Link href="/department/dashboard" className="hover:text-white transition-colors">Department Officer Portal</Link></li>
              <li><Link href="/worker/dashboard" className="hover:text-white transition-colors">Field Worker Portal</Link></li>
              <li><Link href="/admin/dashboard" className="hover:text-white transition-colors">Super Admin Portal</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact & Support</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span>City Municipal Center, Suite 400</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Helpline: +1 800 555-FIXIT</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>support@fixmyarea.org</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2026 FixMyArea. Final Year Project. All rights reserved.</p>
          <div className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-slate-400 fill-slate-400" /> for Smart Cities & Communities.
          </div>
        </div>
      </div>
    </footer>
  );
};
