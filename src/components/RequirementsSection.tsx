import { useMemo, useState } from 'react';
import { Search, ChevronDown, ChevronRight, RotateCcw, Play } from 'lucide-react';
import {
  FUNCTIONAL_REQUIREMENTS,
  type FunctionalRequirement,
  type PriorityLevel,
  type ReviewStatus,
  type RoleName,
} from '../data/srsData';

interface RequirementsSectionProps {
  reviewStatuses: Record<string, ReviewStatus>;
  onChangeReviewStatus: (reqId: string, status: ReviewStatus) => void;
  highlightedReqId: string | null;
  onClearHighlight: () => void;
  onPlayMeetingRef: (meetingRef: string) => void;
}

const ROLE_FILTERS: Array<'All' | RoleName> = [
  'All',
  'นิสิต',
  'อาจารย์ประจำรายวิชา',
  'อาจารย์ที่ปรึกษา',
  'เจ้าหน้าที่คณะ (Admin)',
  'ระบบภายนอก',
];

const PRIORITY_FILTERS: Array<'All' | PriorityLevel> = ['All', 'Must Have', 'Should Have', 'Phase 2'];

export function RequirementsSection({
  reviewStatuses,
  onChangeReviewStatus,
  highlightedReqId,
  onClearHighlight,
  onPlayMeetingRef,
}: RequirementsSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState<string>('All');
  const [selectedRole, setSelectedRole] = useState<'All' | RoleName>('All');
  const [selectedPriority, setSelectedPriority] = useState<'All' | PriorityLevel>('All');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'All' | ReviewStatus>('All');
  const [expandedId, setExpandedId] = useState<string | null>(highlightedReqId ?? 'FR-06');

  const modules = useMemo(() => {
    const map = new Map<string, string>();
    FUNCTIONAL_REQUIREMENTS.forEach((r) => map.set(r.moduleId, r.moduleName));
    return Array.from(map.entries());
  }, []);

  const filteredRequirements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FUNCTIONAL_REQUIREMENTS.filter((req) => {
      const currentStatus = reviewStatuses[req.id] ?? req.defaultStatus;
      if (selectedModule !== 'All' && req.moduleId !== selectedModule) return false;
      if (selectedRole !== 'All' && !req.roles.includes(selectedRole)) return false;
      if (selectedPriority !== 'All' && req.priority !== selectedPriority) return false;
      if (selectedStatusFilter !== 'All' && currentStatus !== selectedStatusFilter) return false;
      if (q) {
        const haystack = [
          req.id,
          req.title,
          req.description,
          req.moduleName,
          req.uiSpec,
          req.stakeholderMentioned ?? '',
          ...req.acceptanceCriteria,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [searchQuery, selectedModule, selectedRole, selectedPriority, selectedStatusFilter, reviewStatuses]);

  const effectiveExpandedId = highlightedReqId ?? expandedId;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedModule('All');
    setSelectedRole('All');
    setSelectedPriority('All');
    setSelectedStatusFilter('All');
    onClearHighlight();
  };

  const renderStatusText = (status: ReviewStatus) => {
    if (status === 'confirmed') {
      return <span className="text-emerald-700 font-medium">ยืนยันสเปคแล้ว</span>;
    }
    if (status === 'in-progress') {
      return <span className="text-blue-700 font-medium">กำลังพัฒนา</span>;
    }
    return <span className="text-amber-700 font-medium">รอทบทวนทีมย่อย</span>;
  };

  const renderPriorityText = (priority: PriorityLevel) => {
    if (priority === 'Must Have') {
      return <span className="text-red-700 font-medium">Must Have</span>;
    }
    if (priority === 'Should Have') {
      return <span className="text-amber-700 font-medium">Should Have</span>;
    }
    return <span className="text-slate-600 font-medium">Phase 2</span>;
  };

  return (
    <div className="space-y-6">
      <section className="border-b border-slate-200 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              3. ข้อกำหนดเชิงฟังก์ชัน (Functional Requirements Matrix)
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
              รายละเอียดความต้องการทั้ง 8 โมดูล ({FUNCTIONAL_REQUIREMENTS.length} ข้อกำหนด)
              คลิกแต่ละรายการเพื่อเปิดดูเกณฑ์การยอมรับ (Acceptance Criteria) แนวทาง UI และบันทึกสถานะการทบทวน
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
            แสดงผล {filteredRequirements.length} / {FUNCTIONAL_REQUIREMENTS.length} รายการ
          </div>
        </div>
      </section>

      {/* Filter & Search Toolbar */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 no-print">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                onClearHighlight();
              }}
              placeholder="ค้นหารหัส (FR-06), ชื่อฟีเจอร์, เกณฑ์การยอมรับ, ชื่อผู้เกี่ยวข้อง..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />
          </div>

          <select
            aria-label="กรองตามโมดูล"
            value={selectedModule}
            onChange={(e) => {
              setSelectedModule(e.target.value);
              onClearHighlight();
            }}
            className="px-3 py-2 text-sm border border-slate-200 rounded-md bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="All">ทุกโมดูล (MOD-01 – MOD-08)</option>
            {modules.map(([id, name]) => (
              <option key={id} value={id}>
                {id} · {name}
              </option>
            ))}
          </select>

          <select
            aria-label="กรองตามสถานะทบทวน"
            value={selectedStatusFilter}
            onChange={(e) => {
              setSelectedStatusFilter(e.target.value as 'All' | ReviewStatus);
              onClearHighlight();
            }}
            className="px-3 py-2 text-sm border border-slate-200 rounded-md bg-white focus:outline-none focus:border-blue-600"
          >
            <option value="All">ทุกสถานะการทบทวน</option>
            <option value="confirmed">ยืนยันสเปคแล้ว</option>
            <option value="pending-team">รอทบทวนทีมย่อย</option>
            <option value="in-progress">กำลังพัฒนา</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500 mr-1">บทบาท:</span>
            {ROLE_FILTERS.map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => {
                  setSelectedRole(role);
                  onClearHighlight();
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedRole === role
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {role === 'All' ? 'ทั้งหมด' : role}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md">
              {PRIORITY_FILTERS.map((prio) => (
                <button
                  key={prio}
                  type="button"
                  onClick={() => {
                    setSelectedPriority(prio);
                    onClearHighlight();
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                    selectedPriority === prio
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {prio === 'All' ? 'ทุกระดับ' : prio}
                </button>
              ))}
            </div>

            {(searchQuery ||
              selectedModule !== 'All' ||
              selectedRole !== 'All' ||
              selectedPriority !== 'All' ||
              selectedStatusFilter !== 'All') && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                ล้างตัวกรอง
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Requirements High-Density Table */}
      {filteredRequirements.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-12 text-center space-y-3">
          <div className="text-sm font-semibold text-slate-900">
            ไม่พบข้อกำหนดที่ตรงกับเงื่อนไขการค้นหา
          </div>
          <p className="text-xs text-slate-500">
            ลองปรับคำค้นหา โมดูล หรือตัวกรองบทบาทผู้ใช้งานใหม่
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-md hover:bg-slate-800"
          >
            แสดงข้อกำหนดทั้งหมด
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
          {filteredRequirements.map((req: FunctionalRequirement) => {
            const isExpanded = effectiveExpandedId === req.id;
            const currentStatus = reviewStatuses[req.id] ?? req.defaultStatus;

            return (
              <div key={req.id} className="transition-colors">
                <button
                  type="button"
                  onClick={() => {
                    onClearHighlight();
                    setExpandedId(isExpanded ? null : req.id);
                  }}
                  className={`w-full text-left px-4 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-2 hover:bg-slate-50 transition-colors ${
                    isExpanded ? 'bg-slate-50/90' : ''
                  }`}
                >
                  <div className="flex items-start lg:items-center gap-3 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-slate-400 mt-0.5 lg:mt-0 shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400 mt-0.5 lg:mt-0 shrink-0" />
                    )}
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums shrink-0 w-12">
                      {req.id}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 leading-snug">
                        {req.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono">{req.moduleId}</span>
                        <span aria-hidden="true">·</span>
                        <span>{req.moduleName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{req.roles.join(', ')}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pl-7 lg:pl-0 text-xs shrink-0">
                    <span className="font-mono text-slate-500 tabular-nums">
                      {req.meetingRef}
                    </span>
                    <span className="w-24 text-left">{renderPriorityText(req.priority)}</span>
                    <span className="w-28 text-right">{renderStatusText(currentStatus)}</span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-6 pb-6 pt-3 bg-slate-50/50 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
                    <div className="lg:col-span-2 space-y-4">
                      <div>
                        <div className="text-xs font-medium text-slate-500 mb-1">
                          คำอธิบายความต้องการ (Requirement Description)
                        </div>
                        <p className="text-slate-800 leading-relaxed">{req.description}</p>
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-500 mb-1.5">
                          เกณฑ์การยอมรับ (Acceptance Criteria)
                        </div>
                        <ul className="list-disc pl-5 space-y-1.5 text-slate-700">
                          {req.acceptanceCriteria.map((ac, index) => (
                            <li key={index}>{ac}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="text-xs font-medium text-slate-500 mb-1">
                          แนวทางการออกแบบหน้าจอ (UI / UX Specification)
                        </div>
                        <p className="text-slate-700">{req.uiSpec}</p>
                      </div>
                    </div>

                    <div className="space-y-4 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6">
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between gap-2">
                          <span className="text-slate-500">ประเภทการเปลี่ยนแปลง</span>
                          <span className="font-medium text-slate-900">{req.changeType}</span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-500">ช่วงเวลาในไฟล์เสียง</span>
                          <button
                            type="button"
                            onClick={() => onPlayMeetingRef(req.meetingRef)}
                            className="inline-flex items-center gap-1 font-mono font-medium text-blue-700 hover:text-blue-900 hover:underline tabular-nums no-print"
                          >
                            <Play className="w-3 h-3" />
                            <span>{req.meetingRef}</span>
                          </button>
                          <span className="hidden print:inline font-mono text-slate-900 tabular-nums">
                            {req.meetingRef}
                          </span>
                        </div>
                        {req.stakeholderMentioned && (
                          <div className="flex justify-between gap-2">
                            <span className="text-slate-500">ผู้เกี่ยวข้องที่อ้างอิง</span>
                            <span className="font-medium text-slate-900">
                              {req.stakeholderMentioned}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-200 no-print">
                        <div className="text-xs font-medium text-slate-600 mb-2">
                          บันทึกสถานะการทบทวนทีมย่อย
                        </div>
                        <div className="grid grid-cols-1 gap-1.5">
                          {(
                            [
                              { val: 'confirmed', label: 'ยืนยันสเปคแล้ว' },
                              { val: 'pending-team', label: 'รอทบทวนทีมย่อย' },
                              { val: 'in-progress', label: 'กำลังพัฒนา' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => onChangeReviewStatus(req.id, opt.val)}
                              className={`px-3 py-1.5 text-xs font-medium text-left rounded-md border transition-colors ${
                                currentStatus === opt.val
                                  ? 'bg-slate-900 text-white border-slate-900'
                                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
