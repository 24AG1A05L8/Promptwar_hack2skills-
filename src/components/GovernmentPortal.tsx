import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTranslation } from '../utils/translations';
import {
  CivicComplaint,
  ComplaintStatus,
  UserRole,
} from '../types';
import { TrustBadge } from './TrustBadge';
import {
  Building2,
  Users,
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Camera,
  Upload,
  ArrowRight,
  Download,
  BarChart3,
  Lock,
  Layers,
  MapPin,
  RefreshCw,
  Eye,
} from 'lucide-react';

export const GovernmentPortal: React.FC = () => {
  const {
    language,
    userRole,
    setUserRole,
    setActiveView,
    complaints,
    waterReports,
    waterSensors,
    healthFacilities,
    emergencyAlerts,
    auditLogs,
    updateComplaintStatus,
    showToast,
  } = useApp();

  const t = (key: any) => getTranslation(key, language);

  const [activeTab, setActiveTab] = useState<'overview' | 'complaints' | 'telemetry' | 'fleet' | 'gazette' | 'audit'>('overview');
  const [selectedTicket, setSelectedTicket] = useState<CivicComplaint | null>(null);
  const [actionStatus, setActionStatus] = useState<ComplaintStatus>('IN_PROGRESS');
  const [actionComment, setActionComment] = useState('');
  const [evidencePhotoUrl, setEvidencePhotoUrl] = useState('');
  const [officerName, setOfficerName] = useState('R. Koteswara Rao, AE (Roads)');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchGrievance, setSearchGrievance] = useState('');

  // Fleet simulator state
  const [fleetVehicles, setFleetVehicles] = useState([
    { id: 'veh-1', name: 'JCB Backhoe Loader #4', dept: 'Roads & Buildings', driver: 'K. Ramaiah', status: 'ON_MISSION', target: 'Ward 14 Market Road Pothole Repair', fuelPct: 84 },
    { id: 'veh-2', name: 'High-Velocity Jetting Suction Tanker #2', dept: 'Sanitation Board', driver: 'S. Babu', status: 'ON_MISSION', target: 'Nehru Colony Drain Desilting', fuelPct: 92 },
    { id: 'veh-3', name: 'Bitumen Cold-Mix Roller #1', dept: 'Roads & Buildings', driver: 'V. Prakash', status: 'IDLE_DEPOT', target: 'Central Municipal Depot', fuelPct: 100 },
    { id: 'veh-4', name: 'Potable Water Distribution Tanker 10kL #7', dept: 'RWSS Water Works', driver: 'Md. Farooq', status: 'DISPATCHED', target: 'Old Bus Stand Emergency Water Relief', fuelPct: 76 },
  ]);

  // Gazette public circulars
  const gazetteOrders = [
    { no: 'GO.Ms.No. 42/2026/MAUD', title: 'Monsoon Preparedness & Desilting of Storm Water Drains Directive', dept: 'Municipal Administration & Urban Development', date: '04 Nov 2026', type: 'Executive Order' },
    { no: 'NOTIF/RWSS/2026/08', title: 'Mandatory Quarterly Chemical & Microbiological Testing of Gram Panchayat Borewells', dept: 'Rural Water Supply & Sanitation', date: '01 Nov 2026', type: 'Gazette Notification' },
    { no: 'CIR/AGRI/2026/112', title: 'Pest Advisory: Integrated Management Protocol for Black Thrips in Chilli Cultivation', dept: 'Department of Agriculture & KVK', date: '28 Oct 2026', type: 'Farmer Advisory' },
    { no: 'GO.Rt.No. 119/2026/HM&FW', title: 'Sanction of Emergency Anti-Venom & Essential Life-Saving Drugs Buffer Stock', dept: 'Health, Medical & Family Welfare', date: '20 Oct 2026', type: 'Government Order' },
  ];

  // Dynamic statistics calculated directly from state
  const totalCount = complaints.length;
  const inProgressCount = complaints.filter((c) => c.status === 'IN_PROGRESS' || c.status === 'ASSIGNED').length;
  const resolvedCount = complaints.filter((c) => c.status === 'RESOLVED').length;
  const escalatedCount = complaints.filter((c) => c.status === 'ESCALATED' || c.isEscalated).length;
  const waterIssuesCount = waterReports.length;
  const sensorWarningsCount = waterSensors.filter((s) => s.alertStatus !== 'OK').length;

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    if (!actionComment.trim()) {
      showToast('Please enter an action note/work progress description', 'warning');
      return;
    }

    updateComplaintStatus(
      selectedTicket.id,
      actionStatus,
      actionComment,
      evidencePhotoUrl || undefined,
      officerName
    );

    setActionComment('');
    setEvidencePhotoUrl('');
    setSelectedTicket(null);
  };

  const handleEvidencePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEvidencePhotoUrl(URL.createObjectURL(file));
      showToast('Work completion photo proof loaded', 'info');
    }
  };

  const handleExportCSV = () => {
    const headers = 'ReferenceNumber,Title,Category,Department,District,Status,CreatedAt\n';
    const rows = complaints
      .map(
        (c) =>
          `"${c.referenceNumber}","${c.title.replace(/"/g, '""')}","${c.category}","${c.department}","${c.location.district}","${c.status}","${c.createdAt}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Janasetu_Grievances_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast('Department Grievances CSV exported successfully', 'success');
  };

  const filteredComplaints = complaints.filter((c) => {
    const matchesDept = filterDepartment === 'all' || c.department.includes(filterDepartment);
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchesSearch =
      c.referenceNumber.toLowerCase().includes(searchGrievance.toLowerCase()) ||
      c.title.toLowerCase().includes(searchGrievance.toLowerCase()) ||
      c.citizenName.toLowerCase().includes(searchGrievance.toLowerCase());
    return matchesDept && matchesStatus && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      {/* Top Officer Portal Banner & Role Switcher */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs bg-indigo-500/20 text-indigo-300 font-mono font-bold px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                OFFICIAL GOVERNMENT ADMINISTRATION CONSOLE
              </span>
              <TrustBadge status="LIVE" timestamp="Secure NIC Intranet" />
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              Integrated Public Service Operations Command
            </h1>
            <p className="text-xs text-slate-400">
              Department Grievances SLA Monitoring, Water SCADA Telemetry, and Cross-Agency Response
            </p>
          </div>

          {/* Role selector buttons */}
          <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-2xl border border-slate-700">
            {[
              { id: 'officer', label: 'Field Officer', roleTitle: 'R. Koteswara Rao, AE' },
              { id: 'dept_admin', label: 'Dept Admin', roleTitle: 'Executive Engineer (R&B)' },
              { id: 'district_collector', label: 'District Collector', roleTitle: 'District Magistrate Office' },
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  setUserRole(r.id as UserRole);
                  setOfficerName(r.roleTitle);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  userRole === r.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'overview'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              📊 Operational KPI Overview
            </button>
            <button
              onClick={() => setActiveTab('complaints')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'complaints'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              📋 Grievance Workbench ({complaints.length})
            </button>
            <button
              onClick={() => setActiveTab('telemetry')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'telemetry'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              📡 SCADA & IoT Monitor ({waterSensors.length})
            </button>
            <button
              onClick={() => setActiveTab('fleet')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'fleet'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              🚜 Municipal Fleet ({fleetVehicles.length})
            </button>
            <button
              onClick={() => setActiveTab('gazette')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'gazette'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              📜 Gazette & Circulars
            </button>
            <button
              onClick={() => setActiveTab('audit')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'audit'
                  ? 'bg-white text-slate-900 shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              🔒 Security & Audit Trail ({auditLogs.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold border border-slate-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={() => setActiveView('home')}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1"
            >
              <span>Back to Citizen Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 uppercase block">Total Tickets</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalCount}</div>
          <span className="text-[10px] text-slate-400">All registered</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-blue-700 uppercase block">In Progress</span>
          <div className="text-2xl font-black text-blue-700 mt-1">{inProgressCount}</div>
          <span className="text-[10px] text-slate-400">Active work</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-red-600 uppercase block">Overdue (SLA Alert)</span>
          <div className="text-2xl font-black text-red-600 mt-1">{escalatedCount}</div>
          <span className="text-[10px] text-red-500 font-semibold">&gt; 48h limit breached</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-700 uppercase block">Resolved</span>
          <div className="text-2xl font-black text-emerald-700 mt-1">{resolvedCount}</div>
          <span className="text-[10px] text-emerald-600 font-semibold">Field verified</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-cyan-700 uppercase block">Water Reports</span>
          <div className="text-2xl font-black text-cyan-700 mt-1">{waterIssuesCount}</div>
          <span className="text-[10px] text-slate-400">Leaks & supplies</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-[11px] font-bold text-amber-700 uppercase block">IoT Sensor Alerts</span>
          <div className="text-2xl font-black text-amber-700 mt-1">{sensorWarningsCount}</div>
          <span className="text-[10px] text-slate-400">Pressure / TDS flag</span>
        </div>
      </div>

      {/* TAB 1: KPI Overview Dashboard */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Department Performance Bar Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Department Resolution Efficiency & SLA Compliance
                </h3>
                <p className="text-xs text-slate-500">Live SLA adherence rates based on database records</p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                Target: 92% SLA
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { dept: 'Roads & Buildings (R&B)', total: 18, resolved: 14, pct: 78, color: 'bg-amber-500' },
                { dept: 'Rural Water Supply (RWSS)', total: 24, resolved: 21, pct: 88, color: 'bg-cyan-600' },
                { dept: 'Solid Waste Management', total: 31, resolved: 28, pct: 90, color: 'bg-emerald-600' },
                { dept: 'Drainage & Sewerage Board', total: 15, resolved: 12, pct: 80, color: 'bg-indigo-600' },
                { dept: 'Electricity Distribution Discom', total: 19, resolved: 18, pct: 95, color: 'bg-purple-600' },
              ].map((item, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{item.dept}</span>
                    <span className="text-slate-600 font-semibold">
                      {item.resolved} / {item.total} Solved ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Action Queue / Overdue Escalations */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span>Overdue Escalations (&gt;48h)</span>
            </h3>

            <div className="space-y-2.5">
              {complaints
                .filter((c) => c.status === 'ESCALATED' || c.isEscalated)
                .map((esc) => (
                  <div
                    key={esc.id}
                    onClick={() => {
                      setSelectedTicket(esc);
                      setActiveTab('complaints');
                    }}
                    className="p-3 rounded-xl bg-red-50 border border-red-200 cursor-pointer hover:bg-red-100 transition-colors space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-red-900">
                        {esc.referenceNumber}
                      </span>
                      <span className="text-[10px] bg-red-600 text-white font-bold px-1.5 py-0.2 rounded-xs">
                        ESCALATED
                      </span>
                    </div>
                    <h5 className="font-bold text-xs text-slate-900 line-clamp-1">
                      {esc.title}
                    </h5>
                    <p className="text-[11px] text-slate-600">📍 {esc.location.address}</p>
                  </div>
                ))}

              {complaints.filter((c) => c.status === 'ESCALATED' || c.isEscalated).length === 0 && (
                <p className="text-xs text-slate-400 text-center py-4">
                  No overdue complaints at this time. All departments operating within charter SLA.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Grievance Management Workbench */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchGrievance}
                onChange={(e) => setSearchGrievance(e.target.value)}
                placeholder="Search by ticket ID, citizen name, or keywords..."
                className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="SUBMITTED">SUBMITTED</option>
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="RESOLVED">RESOLVED</option>
              <option value="ESCALATED">ESCALATED</option>
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-bold border-b">
                  <tr>
                    <th className="p-3.5">Reference ID</th>
                    <th className="p-3.5">Citizen</th>
                    <th className="p-3.5">Category & Title</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredComplaints.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-slate-900">
                        {c.referenceNumber}
                      </td>
                      <td className="p-3.5">
                        <span className="font-bold text-slate-800 block">{c.citizenName}</span>
                        <span className="text-[11px] text-slate-500">{c.citizenPhone}</span>
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded-xs border border-emerald-200">
                          {c.category}
                        </span>
                        <p className="font-semibold text-slate-900 mt-1 truncate">{c.title}</p>
                      </td>
                      <td className="p-3.5 text-slate-600">
                        {c.location.address}, {c.location.district}
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`font-black px-2.5 py-1 rounded-full text-[10px] ${
                            c.status === 'RESOLVED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : c.status === 'IN_PROGRESS'
                              ? 'bg-blue-100 text-blue-800'
                              : c.status === 'ESCALATED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => {
                            setSelectedTicket(c);
                            setActionStatus(c.status === 'SUBMITTED' ? 'IN_PROGRESS' : 'RESOLVED');
                          }}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-xs shadow-xs"
                        >
                          Manage / Resolve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Telemetry stream */}
      {activeTab === 'telemetry' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-base">
              IoT Sensor Telemetry Grid & Anomaly Monitor
            </h3>
            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" /> Live SCADA Gateway
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {waterSensors.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-700">{s.sensorCode}</span>
                  <span
                    className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      s.alertStatus === 'OK' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {s.alertStatus}
                  </span>
                </div>
                <h4 className="font-bold text-xs text-slate-900 truncate">{s.location}</h4>
                <div className="p-3 bg-slate-50 rounded-xl text-center">
                  <span className="text-2xl font-black text-slate-900">{s.currentValue}</span>
                  <span className="text-xs font-semibold text-slate-500 ml-1">{s.unit}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Normal: {s.normalRange.join(' - ')}</span>
                  <span>{s.lastSync}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: Security & Audit Logs */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Cryptographic Audit & Transparency Trail
              </h3>
              <p className="text-xs text-slate-500">Immutable administrative actions logged with SHA-256 signatures</p>
            </div>
            <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded-md text-slate-600">
              Zero-Trust Audit Log
            </span>
          </div>

          <div className="space-y-2">
            {auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1 font-mono"
              >
                <div className="flex items-center justify-between flex-wrap gap-2 text-slate-700">
                  <span className="font-bold text-indigo-700">
                    [{log.action}] by {log.userName} ({log.userRole})
                  </span>
                  <span className="text-slate-400">{new Date(log.timestamp).toLocaleString()}</span>
                </div>
                <p className="text-slate-600 font-sans">{log.details}</p>
                <div className="text-[10px] text-slate-400 flex items-center justify-between">
                  <span>IP: {log.ipAddress}</span>
                  <span className="truncate max-w-xs">Hash: {log.verificationHash}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Municipal Heavy Fleet & Machinery Resource Routing */}
      {activeTab === 'fleet' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Municipal Heavy Fleet & Machinery Live Deployment
              </h3>
              <p className="text-xs text-slate-500">Real-time GPS telematics and field operator assignment</p>
            </div>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-md border border-indigo-200">
              Fleet GPS Active
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fleetVehicles.map((veh) => (
              <div
                key={veh.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 text-sm">{veh.name}</span>
                  <span
                    className={`font-black px-2 py-0.5 rounded-full text-[10px] ${
                      veh.status === 'ON_MISSION'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : veh.status === 'DISPATCHED'
                        ? 'bg-blue-100 text-blue-900 border border-blue-300'
                        : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    }`}
                  >
                    {veh.status}
                  </span>
                </div>

                <div className="space-y-1 text-slate-600">
                  <p>Department: <strong>{veh.dept}</strong></p>
                  <p>Assigned Operator: <strong>{veh.driver}</strong></p>
                  <p>Target Worksite: <strong className="text-slate-900">{veh.target}</strong></p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[11px] text-slate-500">
                  <span>Fuel: <strong>{veh.fuelPct}%</strong></span>
                  <button
                    onClick={() => showToast(`Radio ping dispatched to operator ${veh.driver}`, 'info')}
                    className="font-bold text-indigo-700 hover:underline"
                  >
                    Ping Field Radio →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: Official Gazette & Public Circulars */}
      {activeTab === 'gazette' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Official Government Orders (GOs), Circulars & Gazette Notifications
              </h3>
              <p className="text-xs text-slate-500">Statutory public notices, administrative sanctions, and standard operating procedures</p>
            </div>
            <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-1 rounded-md">
              NIC e-Gazette Sync
            </span>
          </div>

          <div className="space-y-3">
            {gazetteOrders.map((g, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-indigo-700">{g.no}</span>
                    <span className="text-[10px] bg-white border border-slate-200 text-slate-600 px-1.5 py-0.2 rounded-xs font-semibold">
                      {g.type}
                    </span>
                  </div>
                  <h4 className="font-extrabold text-slate-900 text-sm">{g.title}</h4>
                  <p className="text-slate-500">Issued by: {g.dept} • {g.date}</p>
                </div>

                <button
                  onClick={() => showToast(`Downloading authenticated copy of ${g.no}`, 'success')}
                  className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-800 rounded-xl font-bold border border-slate-300 shadow-2xs flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
                >
                  <Download className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Download PDF Order</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Field Officer Update Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <span className="font-mono text-xs font-black text-indigo-700">
                  {selectedTicket.referenceNumber}
                </span>
                <h3 className="font-extrabold text-slate-900 text-base">
                  Officer Field Action & Work Completion Proof
                </h3>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Transition Status To:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['IN_PROGRESS', 'RESOLVED', 'REJECTED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setActionStatus(st)}
                      className={`py-2 px-2 rounded-xl border font-bold text-xs ${
                        actionStatus === st
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Officer Note / Work Action Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={actionComment}
                  onChange={(e) => setActionComment(e.target.value)}
                  placeholder="e.g. Deployed cold bitumen patch mix. Leveling completed, road restored for traffic."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Attach Field Resolution Photo Proof
                </label>
                <label className="cursor-pointer w-full py-2.5 px-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-slate-50 flex items-center justify-center gap-2 text-xs font-bold text-slate-700">
                  <Camera className="w-4 h-4 text-indigo-600" />
                  <span>Upload Work Evidence Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEvidencePhotoSelect}
                    className="hidden"
                  />
                </label>
                {evidencePhotoUrl && (
                  <div className="mt-2 w-32 h-20 rounded-lg overflow-hidden border border-indigo-300">
                    <img src={evidencePhotoUrl} alt="Evidence" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-xs"
                >
                  Commit Status Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
