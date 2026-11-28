import { AlertTriangle, Phone, MapPin, Shield, Building, ExternalLink, Info } from 'lucide-react';
import PageHeader from '../common/PageHeader';

const EMERGENCY_CONTACTS = [
  { name: 'National Emergency Helpline', number: '112', type: 'emergency', desc: 'Integrated pan-India disaster & police helpline' },
  { name: 'State Disaster Management Authority (USDMA)', number: '1070', type: 'disaster', desc: 'Toll-free state emergency operations centre' },
  { name: 'Uttarakhand Police Control Room', number: '100', type: 'police', desc: 'Direct state police response' },
  { name: 'Fire & Rescue Service', number: '101', type: 'fire', desc: 'Immediate fire brigade response' },
  { name: 'Emergency Medical Service', number: '108', type: 'medical', desc: 'State ambulance and first responder network' },
  { name: 'NDRF HQ Control Room', number: '011-24363260', type: 'rescue', desc: 'National Disaster Response Force HQ' },
  { name: 'State Flood Control Cell', number: '0135-2710334', type: 'flood', desc: 'Dehradun central flood cell' },
  { name: 'Forest Fire Protection Helpline', number: '1800-180-5000', type: 'fire', desc: 'Forest department wildfire emergency' },
];

const AUTHORITIES = [
  {
    name: 'Uttarakhand State Disaster Management Authority (USDMA)',
    url: 'https://usdma.uk.gov.in',
    desc: 'Apex authority for state disaster planning, mitigation and relief',
    icon: <Shield size={18} className="text-blue-400" />,
  },
  {
    name: 'National Disaster Management Authority (NDMA)',
    url: 'https://ndma.gov.in',
    desc: 'Government of India national disaster management guidelines',
    icon: <Building size={18} className="text-purple-400" />,
  },
  {
    name: 'India Meteorological Department (IMD Dehradun)',
    url: 'https://mausam.imd.gov.in',
    desc: 'Official regional rainfall and extreme weather advisories',
    icon: <AlertTriangle size={18} className="text-yellow-400" />,
  },
];

const SAFETY_TIPS = {
  landslide: [
    'Avoid cutting slopes or excavating hillside foundations during monsoon periods.',
    'Constantly check for sudden ground fissures, tilted utility poles, or muddy spring discharge.',
    'Evacuate immediately upon persistent slope rumbling or localized rockfall.',
    'Never cross recently inundated bridges or active debris flow channels.',
    'Maintain a 72-hour emergency grab kit containing drinking water, iodine, and dry rations.',
  ],
  wildfire: [
    'Maintain a 30-meter defensible space free of dry pine needle litter around structures.',
    'Keep vehicle fuel tanks full and parked facing outward for immediate exit.',
    'In low visibility smoke conditions, cover mouth with damp cloth and keep headlights on low beam.',
    'Strictly avoid controlled burns or agricultural clearing under high ambient wind conditions.',
    'Immediately notify the forest emergency control line upon sighting smoke columns.',
  ],
};

export default function EmergencyInfo() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Emergency Information & Response"
        subtitle="Verified state hotlines, emergency contacts, and disaster safety protocols"
        icon={<AlertTriangle size={22} className="text-red-400" />}
      />

      <div className="card p-4 border border-amber-500/20 bg-amber-500/5 flex items-start gap-3">
        <Info size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-amber-300 mb-1">Official Response Notice</p>
          <p className="text-xs text-amber-200/80 leading-relaxed">
            All telephone directories listed below represent official Uttarakhand Government state emergency desks. For immediate life-safety emergencies, prioritize dialing <strong className="text-white underline">112</strong> or <strong className="text-white underline">1070</strong>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-4">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
              <Phone size={15} className="text-red-400" />
              Verified Government Hotlines
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {EMERGENCY_CONTACTS.map(c => (
                <div key={c.name} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-700/50 hover:border-slate-600 transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-200">{c.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{c.desc}</p>
                    </div>
                    <a href={`tel:${c.number}`}
                      className="flex-shrink-0 font-bold text-base text-emerald-400 hover:text-emerald-300 transition-colors">
                      {c.number}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <Shield size={15} className="text-blue-400" />
                Landslide Protocols
              </h3>
              <ul className="space-y-2.5">
                {SAFETY_TIPS.landslide.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-400">
                    <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">{i + 1}</span>
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card p-5">
              <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
                <Shield size={15} className="text-orange-400" />
                Wildfire Protocols
              </h3>
              <ul className="space-y-2.5">
                {SAFETY_TIPS.wildfire.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-400">
                    <span className="w-4 h-4 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center flex-shrink-0 text-[10px] font-bold mt-0.5">{i + 1}</span>
                    <span className="leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5 border border-red-500/30 bg-red-500/10">
            <h3 className="text-sm font-semibold text-red-300 mb-3 flex items-center gap-2">
              <Phone size={15} />
              Quick Emergency Dial
            </h3>
            <div className="space-y-2">
              {[{ number: '112', label: 'National Disaster Helpline' }, { number: '1070', label: 'Uttarakhand State SEOC' }, { number: '108', label: 'Emergency Ambulance' }].map(c => (
                <a key={c.number} href={`tel:${c.number}`}
                  className="flex items-center justify-between p-3 rounded-xl bg-red-950/60 border border-red-500/30 hover:bg-red-900/60 transition-colors">
                  <span className="text-xs text-slate-200">{c.label}</span>
                  <span className="text-lg font-bold text-red-400">{c.number}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
              <Building size={15} className="text-blue-400" />
              Government Agencies
            </h3>
            <div className="space-y-3">
              {AUTHORITIES.map(auth => (
                <a key={auth.name} href={auth.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-700/50 hover:border-blue-500/40 transition-colors group">
                  <div className="flex-shrink-0 mt-0.5">{auth.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-200 group-hover:text-blue-400 transition-colors">{auth.name}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{auth.desc}</p>
                  </div>
                  <ExternalLink size={12} className="flex-shrink-0 text-slate-500 group-hover:text-blue-400 transition-colors" />
                </a>
              ))}
            </div>
          </div>

          <div className="card p-4 border border-blue-500/20 bg-blue-500/5">
            <div className="flex items-start gap-2">
              <MapPin size={14} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-blue-300 mb-1">OpenStreetMap Shelters</p>
                <p className="text-[10px] text-blue-200/70 leading-relaxed">
                  Real emergency accommodations from OpenStreetMap can be identified dynamically using our Evacuation Planning backend service.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

