import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  GitBranch,
  ListChecks,
  Scale,
  Database,
  Headphones,
  Download,
  Printer,
  Menu,
  X,
  Play,
  Pause,
} from 'lucide-react';
import {
  AUDIO_DURATION_SEC,
  AUDIO_FILE_PATH,
  DOCUMENT_INFO,
  FUNCTIONAL_REQUIREMENTS,
  MEETING_SEGMENTS,
  generateSrsMarkdown,
  getSegmentByMeetingRef,
  type MeetingSegment,
  type ReviewStatus,
} from './data/srsData';
import { OverviewSection } from './components/OverviewSection';
import { WorkflowSection } from './components/WorkflowSection';
import { RequirementsSection } from './components/RequirementsSection';
import { RulesAndNfrSection } from './components/RulesAndNfrSection';
import { DataAndApiSection } from './components/DataAndApiSection';
import {
  TranscriptAudioSection,
  type AudioPlaybackState,
} from './components/TranscriptAudioSection';

type SectionId = 'overview' | 'workflow' | 'requirements' | 'rules' | 'data' | 'trace';

const NAV_ITEMS: Array<{
  id: SectionId;
  num: string;
  label: string;
  icon: typeof BookOpen;
}> = [
  { id: 'overview', num: '01', label: 'ภาพรวมและบทบาทผู้ใช้', icon: BookOpen },
  { id: 'workflow', num: '02', label: 'ผังกระบวนการทำงาน', icon: GitBranch },
  { id: 'requirements', num: '03', label: 'ข้อกำหนดเชิงฟังก์ชัน', icon: ListChecks },
  { id: 'rules', num: '04', label: 'กฎระบบและแผนนำร่อง', icon: Scale },
  { id: 'data', num: '05', label: 'โครงสร้างข้อมูลและ API', icon: Database },
  { id: 'trace', num: '06', label: 'เสียงพูดและถอดความแยกช่วง', icon: Headphones },
];

const STORAGE_KEY = 'ict_up_pre_coop_srs_review_v1';

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('trace');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [highlightedReqId, setHighlightedReqId] = useState<string | null>(null);
  const [reviewStatuses, setReviewStatuses] = useState<Record<string, ReviewStatus>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as Record<string, ReviewStatus>;
    } catch {
      // Ignore storage read failures
    }
    return {};
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [hasInteractedAudio, setHasInteractedAudio] = useState(false);
  const [audioState, setAudioState] = useState<AudioPlaybackState>({
    isPlaying: false,
    currentTime: 0,
    duration: AUDIO_DURATION_SEC,
    playbackRate: 1,
    isMuted: false,
    stopAtSegmentEnd: true,
    activeSegmentId: null,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewStatuses));
    } catch {
      // Ignore storage write failures
    }
  }, [reviewStatuses]);

  // Sync audio element listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      const time = audio.currentTime;
      setAudioState((prev) => {
        if (prev.stopAtSegmentEnd && prev.activeSegmentId && !audio.paused) {
          const seg = MEETING_SEGMENTS.find((s) => s.id === prev.activeSegmentId);
          if (seg && time >= seg.endSec) {
            audio.pause();
            return { ...prev, currentTime: seg.endSec, isPlaying: false };
          }
        }
        return { ...prev, currentTime: time };
      });
    };

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setAudioState((prev) => ({ ...prev, duration: audio.duration }));
      }
    };

    const handlePlay = () => setAudioState((prev) => ({ ...prev, isPlaying: true }));
    const handlePause = () => setAudioState((prev) => ({ ...prev, isPlaying: false }));

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handlePause);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handlePause);
    };
  }, []);

  const handlePlaySegment = (segment: MeetingSegment) => {
    const audio = audioRef.current;
    if (!audio) return;
    setHasInteractedAudio(true);
    audio.currentTime = segment.startSec;
    audio.playbackRate = audioState.playbackRate;
    setAudioState((prev) => ({
      ...prev,
      activeSegmentId: segment.id,
      currentTime: segment.startSec,
    }));
    void audio.play().catch(() => {
      // Ignore autoplay errors if browser blocks playback
    });
  };

  const handlePlayMeetingRef = (meetingRef: string) => {
    const seg = getSegmentByMeetingRef(meetingRef);
    if (seg) {
      handlePlaySegment(seg);
    }
  };

  const handleTogglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setHasInteractedAudio(true);
    if (audio.paused) {
      void audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  const handleSeekTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(seconds, audioState.duration || AUDIO_DURATION_SEC));
    audio.currentTime = clamped;
    const matchedSeg = MEETING_SEGMENTS.find(
      (s) => clamped >= s.startSec && clamped < s.endSec
    );
    setAudioState((prev) => ({
      ...prev,
      currentTime: clamped,
      activeSegmentId: matchedSeg ? matchedSeg.id : prev.activeSegmentId,
    }));
  };

  const handleSkip = (deltaSeconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    handleSeekTo(audio.currentTime + deltaSeconds);
  };

  const handleChangeSpeed = (rate: number) => {
    const audio = audioRef.current;
    if (audio) audio.playbackRate = rate;
    setAudioState((prev) => ({ ...prev, playbackRate: rate }));
  };

  const handleToggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !audio.muted;
    setAudioState((prev) => ({ ...prev, isMuted: audio.muted }));
  };

  const handleToggleStopAtEnd = () => {
    setAudioState((prev) => ({ ...prev, stopAtSegmentEnd: !prev.stopAtSegmentEnd }));
  };

  const handleChangeReviewStatus = (reqId: string, status: ReviewStatus) => {
    setReviewStatuses((prev) => ({ ...prev, [reqId]: status }));
  };

  const handleResetAllReviewStatuses = () => {
    setReviewStatuses({});
  };

  const handleJumpToSection = (sectionId: string) => {
    setActiveSection(sectionId as SectionId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToRequirement = (reqId: string) => {
    setHighlightedReqId(reqId);
    setActiveSection('requirements');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExportMarkdown = () => {
    const md = generateSrsMarkdown(reviewStatuses);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${DOCUMENT_INFO.docCode}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const confirmedCount = FUNCTIONAL_REQUIREMENTS.filter(
    (r) => (reviewStatuses[r.id] ?? r.defaultStatus) === 'confirmed'
  ).length;
  const pendingCount = FUNCTIONAL_REQUIREMENTS.filter(
    (r) => (reviewStatuses[r.id] ?? r.defaultStatus) === 'pending-team'
  ).length;

  const activeNav = NAV_ITEMS.find((item) => item.id === activeSection) ?? NAV_ITEMS[0];
  const currentActiveSegment =
    MEETING_SEGMENTS.find((s) => s.id === audioState.activeSegmentId) ??
    MEETING_SEGMENTS.find(
      (s) => audioState.currentTime >= s.startSec && audioState.currentTime < s.endSec
    );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Persistent Audio Element */}
      <audio ref={audioRef} src={AUDIO_FILE_PATH} preload="metadata" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 no-print">
        <div className="px-5 py-5 border-b border-slate-200">
          <div className="text-sm font-bold text-slate-900 tracking-tight">
            Web SRS & Audio Transcript
          </div>
          <div className="text-xs text-slate-500 mt-1 leading-snug">
            ระบบเตรียมฝึกงานและสหกิจศึกษา
          </div>
          <div className="text-xs font-mono text-slate-400 mt-1">
            {DOCUMENT_INFO.docCode}
          </div>
        </div>

        <nav aria-label="สารบัญเอกสาร SRS" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJumpToSection(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md transition-colors text-left ${
                  isActive
                    ? 'bg-blue-50 text-blue-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">
                  <span className="font-mono text-xs mr-1.5 tabular-nums opacity-70">
                    {item.num}.
                  </span>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-600">
            <span>ยืนยันสเปคแล้ว</span>
            <span className="font-mono font-semibold text-emerald-700 tabular-nums">
              {confirmedCount}/{FUNCTIONAL_REQUIREMENTS.length}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-600">
            <span>รอทบทวนทีมย่อย</span>
            <span className="font-mono font-semibold text-amber-700 tabular-nums">
              {pendingCount}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col z-50">
            <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">สารบัญเอกสาร SRS</span>
              <button
                type="button"
                aria-label="ปิดเมนู"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleJumpToSection(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-md text-left ${
                      isActive
                        ? 'bg-blue-50 text-blue-800 font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {item.num}. {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-8 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="เปิดเมนูสารบัญ"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 -ml-1 text-slate-600 hover:text-slate-900"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="text-slate-500 hidden sm:inline whitespace-nowrap">
                SRS · เตรียมฝึกงาน ICT UP
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {activeNav.num}. {activeNav.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>ส่งออก .md</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 whitespace-nowrap shrink-0"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>พิมพ์ / PDF</span>
            </button>
          </div>
        </header>

        {/* Active Section Viewport */}
        <main className="flex-1 px-4 sm:px-8 py-8 pb-24 max-w-6xl w-full mx-auto">
          {activeSection === 'overview' && (
            <OverviewSection
              reviewStatuses={reviewStatuses}
              onJumpToSection={handleJumpToSection}
            />
          )}
          {activeSection === 'workflow' && <WorkflowSection />}
          {activeSection === 'requirements' && (
            <RequirementsSection
              reviewStatuses={reviewStatuses}
              onChangeReviewStatus={handleChangeReviewStatus}
              highlightedReqId={highlightedReqId}
              onClearHighlight={() => setHighlightedReqId(null)}
              onPlayMeetingRef={handlePlayMeetingRef}
            />
          )}
          {activeSection === 'rules' && (
            <RulesAndNfrSection onPlayMeetingRef={handlePlayMeetingRef} />
          )}
          {activeSection === 'data' && <DataAndApiSection />}
          {activeSection === 'trace' && (
            <TranscriptAudioSection
              audioState={audioState}
              onPlaySegment={handlePlaySegment}
              onTogglePlayPause={handleTogglePlayPause}
              onSeekTo={handleSeekTo}
              onSkip={handleSkip}
              onChangeSpeed={handleChangeSpeed}
              onToggleMute={handleToggleMute}
              onToggleStopAtEnd={handleToggleStopAtEnd}
              onJumpToRequirement={handleJumpToRequirement}
              onResetAllReviewStatuses={handleResetAllReviewStatuses}
            />
          )}
        </main>

        {/* Persistent Slim Audio Controller (visible when audio is active on other SRS tabs) */}
        {hasInteractedAudio && activeSection !== 'trace' && (
          <div className="fixed bottom-0 right-0 left-0 lg:left-64 z-30 bg-white border-t border-slate-200 px-4 sm:px-8 h-12 flex items-center justify-between gap-4 no-print">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={handleTogglePlayPause}
                aria-label={audioState.isPlaying ? 'หยุดเสียงชั่วคราว' : 'เล่นเสียงต่อ'}
                className="p-1.5 rounded-md bg-blue-700 text-white hover:bg-blue-800 shrink-0"
              >
                {audioState.isPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
              </button>
              <div className="text-xs min-w-0 truncate">
                <span className="font-mono font-semibold text-blue-700 mr-2 tabular-nums">
                  {currentActiveSegment?.timeRange ?? '00:00'}
                </span>
                <span className="text-slate-800 font-medium">
                  {currentActiveSegment?.topic ?? 'บันทึกการประชุม'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs font-mono text-slate-500 tabular-nums hidden sm:inline">
                {formatClock(audioState.currentTime)} / {formatClock(audioState.duration)}
              </span>
              <button
                type="button"
                onClick={() => handleJumpToSection('trace')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap"
              >
                เปิดหน้าถอดความ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
