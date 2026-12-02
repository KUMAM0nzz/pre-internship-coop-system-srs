import { useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AUDIO_DURATION_SEC,
  DOCUMENT_INFO,
  MEETING_SEGMENTS,
  type MeetingSegment,
} from '../data/srsData';

export interface AudioPlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  isMuted: boolean;
  stopAtSegmentEnd: boolean;
  activeSegmentId: string | null;
}

interface TranscriptAudioSectionProps {
  audioState: AudioPlaybackState;
  onPlaySegment: (segment: MeetingSegment) => void;
  onTogglePlayPause: () => void;
  onSeekTo: (seconds: number) => void;
  onSkip: (deltaSeconds: number) => void;
  onChangeSpeed: (rate: number) => void;
  onToggleMute: () => void;
  onToggleStopAtEnd: () => void;
  onJumpToRequirement: (reqId: string) => void;
  onResetAllReviewStatuses: () => void;
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function TranscriptAudioSection({
  audioState,
  onPlaySegment,
  onTogglePlayPause,
  onSeekTo,
  onSkip,
  onChangeSpeed,
  onToggleMute,
  onToggleStopAtEnd,
  onJumpToRequirement,
  onResetAllReviewStatuses,
}: TranscriptAudioSectionProps) {
  const [viewMode, setViewMode] = useState<'full-segments' | 'summary'>('full-segments');
  const [searchQuery, setSearchQuery] = useState('');

  const effectiveDuration = audioState.duration > 0 ? audioState.duration : AUDIO_DURATION_SEC;

  const currentPlayingSegment = useMemo(() => {
    if (audioState.activeSegmentId) {
      return MEETING_SEGMENTS.find((s) => s.id === audioState.activeSegmentId) ?? null;
    }
    return (
      MEETING_SEGMENTS.find(
        (s) => audioState.currentTime >= s.startSec && audioState.currentTime < s.endSec
      ) ?? MEETING_SEGMENTS[0]
    );
  }, [audioState.activeSegmentId, audioState.currentTime]);

  const filteredSegments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MEETING_SEGMENTS;
    return MEETING_SEGMENTS.filter((seg) => {
      const text = [
        seg.id,
        seg.timeRange,
        seg.topic,
        seg.summary,
        ...seg.speakers,
        ...seg.keyPoints,
        ...seg.detailedNotes,
        ...seg.linkedReqIds,
      ]
        .join(' ')
        .toLowerCase();
      return text.includes(q);
    });
  }, [searchQuery]);

  const overallPercent = Math.min(100, Math.max(0, (audioState.currentTime / effectiveDuration) * 100));

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            6. เสียงพูดประชุมแยกช่วงและถอดความ (Audio & Transcript)
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-3xl">
            ไฟล์เสียงบันทึกการประชุม ({DOCUMENT_INFO.sourceAudio}) แบ่งออกเป็น{' '}
            <span className="font-mono tabular-nums">{MEETING_SEGMENTS.length}</span> ช่วงเวลา
            พร้อมเครื่องเล่นเสียงแยกช่วงและคำถอดความแบบย่อ–แบบเต็มที่เชื่อมโยงกับข้อกำหนด SRS
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAllReviewStatuses}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 no-print"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          รีเซ็ตสถานะทบทวน SRS
        </button>
      </section>

      {/* Master Segment Audio Player */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 no-print">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs font-mono text-slate-500 tabular-nums">
              {currentPlayingSegment
                ? `${currentPlayingSegment.id} · ${currentPlayingSegment.timeRange}`
                : 'พร้อมเล่นเสียงประชุม'}
            </div>
            <div className="text-base font-semibold text-slate-900 mt-0.5 truncate">
              {currentPlayingSegment?.topic ?? DOCUMENT_INFO.systemNameTh}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSkip(-15)}
              title="ย้อนหลัง 15 วินาที"
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-mono font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              15s
            </button>

            <button
              type="button"
              onClick={onTogglePlayPause}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
            >
              {audioState.isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>หยุดชั่วคราว</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>เล่นเสียง</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onSkip(15)}
              title="ข้ามไปข้างหน้า 15 วินาที"
              className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-mono font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
            >
              15s
              <RotateCw className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-md">
              {[1, 1.25, 1.5, 2].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => onChangeSpeed(rate)}
                  className={`px-2 py-1.5 text-xs font-mono rounded transition-colors tabular-nums ${
                    audioState.playbackRate === rate
                      ? 'bg-white text-slate-900 font-semibold shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={audioState.isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
              className="p-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-md"
            >
              {audioState.isMuted ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Interactive Timeline with Segment Markers */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-600 tabular-nums w-12">
              {formatTime(audioState.currentTime)}
            </span>
            <div className="relative flex-1">
              <input
                type="range"
                aria-label="แถบเวลาเสียงประชุม"
                min={0}
                max={effectiveDuration}
                step={1}
                value={Math.min(audioState.currentTime, effectiveDuration)}
                onChange={(e) => onSeekTo(Number(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
              {/* Segment boundary ticks */}
              <div className="relative h-2 mt-0.5 hidden sm:block" aria-hidden="true">
                {MEETING_SEGMENTS.map((seg) => {
                  const leftPct = (seg.startSec / effectiveDuration) * 100;
                  return (
                    <span
                      key={seg.id}
                      style={{ left: `${leftPct}%` }}
                      className="absolute top-0 w-px h-2 bg-slate-300"
                    />
                  );
                })}
                <div
                  style={{ width: `${overallPercent}%` }}
                  className="h-0.5 bg-blue-200 rounded-full"
                />
              </div>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums w-12 text-right">
              {formatTime(effectiveDuration)}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-xs">
            <label className="inline-flex items-center gap-2 text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={audioState.stopAtSegmentEnd}
                onChange={onToggleStopAtEnd}
                className="rounded border-slate-300 text-blue-700 focus:ring-blue-600"
              />
              <span>หยุดอัตโนมัติเมื่อเล่นจบช่วงที่เลือก</span>
            </label>

            <div className="text-slate-500">
              กดปุ่ม <span className="font-medium text-slate-700">เล่นช่วงนี้</span>{' '}
              ในการ์ดด้านล่างเพื่อกระโดดไปยังช่วงเสียงพูดนั้นทันที
            </div>
          </div>
        </div>
      </section>

      {/* Mode Switcher & Search */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setViewMode('full-segments')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'full-segments'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            แบบเต็มแยกช่วงเวลา ({MEETING_SEGMENTS.length} ช่วง)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('summary')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'summary'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            แบบย่อ (สรุปสาระสำคัญและมติ)
          </button>
        </div>

        {viewMode === 'full-segments' && (
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ค้นหาช่วงเวลา หัวข้อ ผู้พูด หรือ FR-xx..."
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-200 rounded-md focus:outline-none focus:border-blue-600"
            />
          </div>
        )}
      </section>

      {/* View 1: Executive Summary (แบบย่อ) */}
      {viewMode === 'summary' ? (
        <section className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200 text-sm">
          <div className="p-6 space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              สรุปภาพรวมการประชุมแบบย่อ (Executive Summary)
            </h2>
            <p className="text-slate-600 leading-relaxed">
              การประชุมสาธิตและทบทวนความต้องการระบบบริหารจัดการรายวิชาเตรียมฝึกงานและสหกิจศึกษา
              (ความยาว 134 นาที 13 วินาที) ครอบคลุม 4 บทบาทผู้ใช้งาน (Admin พี่จอม, อาจารย์ประจำรายวิชา,
              อาจารย์ที่ปรึกษา, และนิสิต) โดยมีมติปรับปรุงหลัก 7 ประเด็นก่อนทดสอบนำร่องในสาขา SE, CS และ CPE
            </p>
          </div>

          <div className="p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">
              7 ประเด็นสำคัญและมติที่ประชุม
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">1. โปรไฟล์ รูปถ่าย และคู่มือ (09:45–22:25)</div>
                <p className="text-slate-600">
                  บังคับ Validate เบอร์โทร 10 หลักและอีเมล ให้นิสิตอัปโหลดรูปถ่ายปัจจุบันเองแทน API รูปเก่าจาก REG และเพิ่มคู่มือการใช้งาน
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">2. ชั่วโมงอบรม 3 หมวดและตรวจเกียรติบัตร (22:25–40:25)</div>
                <p className="text-slate-600">
                  ตัดการ์ดรวมออก แยกเป็น 3 การ์ด (ม. 12 ชม. / คณะ Soft Skill 6 ชม. / สาขา Hard Skill 12 ชม.) รวม Modal ดูไฟล์+อนุมัติ และให้อาจารย์แก้ตัวเลขชั่วโมงจริงได้
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">3. แจ้งเตือนอีเมลอาจารย์ (40:25–44:15)</div>
                <p className="text-slate-600">
                  ส่ง Email แจ้งเตือนอาจารย์ทันทีเมื่อนิสิตยื่นเกียรติบัตรหรือคำร้องใหม่เข้าระบบ
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">4. คลังสถานประกอบการและ Checklist กลาง (44:15–61:55)</div>
                <p className="text-slate-600">
                  ปลดล็อกให้ทำ Checklist ก่อนครบ 30 ชม. (ล็อกเฉพาะปุ่มยื่นสมัคร) ใช้ Dropdown คลังกลาง, ดาว Premium จาก Coop03 และซ่อน Blacklist เฉพาะภายใน
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">5. กติกาสมัครทีละ 1 บริษัทและเอกสารราชการ (61:55–91:00)</div>
                <p className="text-slate-600">
                  ขอหนังสือคณะได้ครั้งละ 1 บริษัท (ปลดล็อกเมื่อถูกปฏิเสธหรือรอ 1–2 สัปดาห์) และดึงชื่อ-อีเมลอาจารย์ประจำรายวิชาของสาขาลงในหนังสือราชการ
                </p>
              </div>
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">6. สถานะส่งตัว, REG Cross-match และ Export (95:50–125:55)</div>
                <p className="text-slate-600">
                  เพิ่มสถานะออกหนังสือส่งตัว/ส่งตัวเรียบร้อย/ยังไม่ไปฝึกงาน (ติด F) เทียบรายชื่อ REG ตั้ง Deadline รายขั้น และ Sync พิกัดกับระบบ อ.แดง
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-semibold text-slate-900">7. แผนนำร่อง (125:55–134:13)</div>
              <p className="text-slate-600 mt-0.5">
                นำร่องใช้งานในสาขา SE, CS และ CPE และนัดประชุมทีมย่อยเพื่อสรุปหัวข้อ Checklist กลางในสัปดาห์ถัดไป
              </p>
            </div>
            <button
              type="button"
              onClick={() => setViewMode('full-segments')}
              className="px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md whitespace-nowrap no-print"
            >
              สลับไปฟังเสียงแยกช่วงแบบเต็ม →
            </button>
          </div>
        </section>
      ) : (
        /* View 2: Full Segment-by-Segment Transcript + Audio */
        <section className="space-y-4">
          {filteredSegments.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-2">
              <div className="text-sm font-semibold text-slate-900">
                ไม่พบช่วงเวลาที่ตรงกับคำค้นหา
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-md"
              >
                แสดงทั้ง 10 ช่วงเวลา
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
              {filteredSegments.map((seg) => {
                const isInTimeRange =
                  audioState.currentTime >= seg.startSec && audioState.currentTime < seg.endSec;
                const isSegmentActive =
                  audioState.activeSegmentId === seg.id ||
                  (audioState.isPlaying && isInTimeRange);
                const segDuration = Math.max(1, seg.endSec - seg.startSec);
                const segProgress = isInTimeRange
                  ? Math.min(100, Math.max(0, ((audioState.currentTime - seg.startSec) / segDuration) * 100))
                  : 0;

                return (
                  <article
                    key={seg.id}
                    className={`p-6 transition-colors ${
                      isSegmentActive ? 'bg-blue-50/40' : 'hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-semibold text-blue-700 tabular-nums">
                            {seg.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono font-medium text-slate-800 tabular-nums">
                            {seg.timeRange} นาที
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>ความยาว {Math.round(segDuration / 60)} นาที</span>
                          <span aria-hidden="true">·</span>
                          <span>ผู้พูด/ผู้เกี่ยวข้อง: {seg.speakers.join(', ')}</span>
                        </div>
                        <h2 className="text-lg font-semibold text-slate-900">
                          {seg.topic}
                        </h2>
                        <p className="text-sm text-slate-700 font-medium">
                          {seg.summary}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 no-print">
                        <button
                          type="button"
                          onClick={() => {
                            if (isSegmentActive && audioState.isPlaying) {
                              onTogglePlayPause();
                            } else {
                              onPlaySegment(seg);
                            }
                          }}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                            isSegmentActive && audioState.isPlaying
                              ? 'bg-slate-900 text-white hover:bg-slate-800'
                              : 'bg-blue-700 text-white hover:bg-blue-800'
                          }`}
                        >
                          {isSegmentActive && audioState.isPlaying ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>หยุดช่วงนี้</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>เล่นเสียงช่วงนี้ ({seg.timeRange})</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Active segment local progress bar */}
                    {isInTimeRange && (
                      <div className="mt-4 space-y-1 no-print">
                        <div className="flex justify-between text-xs font-mono text-blue-700 tabular-nums">
                          <span>กำลังอยู่ที่ตำแหน่ง {formatTime(audioState.currentTime)}</span>
                          <span>{Math.round(segProgress)}% ของช่วงนี้</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${segProgress}%` }}
                            className="h-full bg-blue-700 transition-all duration-150"
                          />
                        </div>
                      </div>
                    )}

                    {/* Detailed Full Breakdown */}
                    <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5 text-sm">
                      <div className="lg:col-span-9 space-y-2">
                        <div className="text-xs font-medium text-slate-500">
                          รายละเอียดการถอดความช่วงเวลา {seg.timeRange}
                        </div>
                        <ul className="list-disc pl-5 space-y-1.5 text-slate-700 leading-relaxed">
                          {seg.detailedNotes.map((note, idx) => (
                            <li key={idx}>{note}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="lg:col-span-3">
                        <div className="text-xs font-medium text-slate-500 mb-2">
                          ข้อกำหนด SRS ที่อ้างอิง
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {seg.linkedReqIds.map((reqId) => (
                            <button
                              key={reqId}
                              type="button"
                              onClick={() => onJumpToRequirement(reqId)}
                              className="px-2.5 py-1 text-xs font-mono font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded transition-colors tabular-nums"
                            >
                              {reqId}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
