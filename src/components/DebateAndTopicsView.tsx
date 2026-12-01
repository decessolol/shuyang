import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Columns2,
  Film,
  Map as MapIcon,
} from 'lucide-react';
import { CopyQuoteButton } from './CopyQuoteButton';
import {
  DEBATE_LIST,
  ZHONGCHENG_BRIEF,
  MapJumpIntent,
  SHUCHENG_FOLK_RHYMES,
  SONG_JIANG_STAGES,
  WALL_CHRONICLE,
  WALL_DISCREPANCIES,
  WALL_DOC_SOURCES,
  WALL_TIMELINE_COMPARISON,
  WallDocSourceId,
} from '../data/shuyangData';

interface DebateAndTopicsViewProps {
  onOpenOnMap: (intent: MapJumpIntent) => void;
}

type TopicTab = 'zhongcheng' | 'boatcity' | 'wallcompare' | 'songjiang';

export const DebateAndTopicsView: React.FC<DebateAndTopicsViewProps> = ({ onOpenOnMap }) => {
  const [topic, setTopic] = useState<TopicTab>('zhongcheng');
  // 中城之辩证据链视图：两派并排 / 只看沭阳说 / 只看曲阜说
  const [debateView, setDebateView] = useState<'both' | 'shuyang' | 'qufu'>('both');

  // 中城之辩 · 读者考据表态（本机只记一次票）
  const [votedSide, setVotedSide] = useState<'shuyang' | 'qufu' | null>(null);
  const [counts, setCounts] = useState({ shuyang: 128, qufu: 43 });
  const [voteNotice, setVoteNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('sy_voted') as 'shuyang' | 'qufu' | null;
      if (saved === 'shuyang' || saved === 'qufu') setVotedSide(saved);
      const savedCounts = localStorage.getItem('sy_vote_counts');
      if (savedCounts) {
        const parsed = JSON.parse(savedCounts);
        if (
          typeof parsed?.shuyang === 'number' &&
          typeof parsed?.qufu === 'number'
        ) {
          setCounts(parsed);
        }
      }
    } catch {
      /* 忽略本地存储异常 */
    }
  }, []);

  const handleVote = (side: 'shuyang' | 'qufu') => {
    if (votedSide) {
      setVoteNotice('已完成考据表态，再次点击不重复计票。');
      return;
    }
    setVotedSide(side);
    setVoteNotice(
      side === 'shuyang'
        ? '已记录你的观点：支持「沭阳建陵即古中城说」。'
        : '已记录你的观点：支持「曲阜内城说」。',
    );
    const next = { shuyang: counts.shuyang, qufu: counts.qufu, [side]: counts[side] + 1 };
    setCounts(next);
    try {
      localStorage.setItem('sy_voted', side);
      localStorage.setItem('sy_vote_counts', JSON.stringify(next));
    } catch {
      /* 忽略本地存储异常 */
    }
  };

  const totalVotes = counts.shuyang + counts.qufu;
  const shuyangPct = Math.round((counts.shuyang / Math.max(1, totalVotes)) * 100);
  const qufuPct = 100 - shuyangPct;

  // Side-by-side wall document comparator state
  const [leftSourceId, setLeftSourceId] = useState<WallDocSourceId>('gazetteer_1997');
  const [rightSourceId, setRightSourceId] = useState<WallDocSourceId>('qing_republic_gazetteer');
  const [onlyConflicts, setOnlyConflicts] = useState<boolean>(false);

  const leftSource = useMemo(
    () => WALL_DOC_SOURCES.find((s) => s.id === leftSourceId) || WALL_DOC_SOURCES[0],
    [leftSourceId],
  );
  const rightSource = useMemo(
    () => WALL_DOC_SOURCES.find((s) => s.id === rightSourceId) || WALL_DOC_SOURCES[1],
    [rightSourceId],
  );

  const comparedRows = useMemo(() => {
    return WALL_TIMELINE_COMPARISON.map((row) => {
      const left = row.records[leftSourceId];
      const right = row.records[rightSourceId];
      const isConflict = left.timelineKey !== right.timelineKey;
      return { row, left, right, isConflict };
    });
  }, [leftSourceId, rightSourceId]);

  const conflictCount = useMemo(
    () => comparedRows.filter((r) => r.isConflict).length,
    [comparedRows],
  );

  const visibleComparedRows = useMemo(
    () => (onlyConflicts ? comparedRows.filter((r) => r.isConflict) : comparedRows),
    [comparedRows, onlyConflicts],
  );

  return (
    <div className="h-full overflow-y-auto bg-[#f7f4ee]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 pb-16">
        {/* Editorial Section Header + Topic Segmented Control */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#dfd7c8]">
          <div className="space-y-1.5">
            <p className="text-xs text-[#7c7163]">方志考据与专题文献馆 · 1674—2013</p>
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#1f1b16] font-editorial">
              历史考据与三大专题
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="专题切换"
            className="inline-flex items-center p-1 rounded-lg bg-[#ede7dc] border border-[#dfd7c8] self-start md:self-auto overflow-x-auto max-w-full no-scrollbar scroll-fade-x"
          >
            {(
              [
                { id: 'zhongcheng', label: '鲁国中城之谜' },
                { id: 'boatcity', label: '船城六百年' },
                { id: 'wallcompare', label: '城墙文献并排校勘' },
                { id: 'songjiang', label: '宋江兵败沭阳' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={topic === item.id}
                onClick={() => setTopic(item.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md whitespace-nowrap shrink-0 transition-colors min-h-[40px] cursor-pointer ${
                  topic === item.id
                    ? 'bg-[#fcfaf6] text-[#8c2d19] shadow-xs'
                    : 'text-[#574e44] hover:text-[#1f1b16]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </header>

        {/* TOPIC 1: 鲁国中城之谜 */}
        {topic === 'zhongcheng' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-8 space-y-5 order-2 lg:order-1">
              {/* 定调：一句话点明这是千年学术辩论 */}
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                  鲁国中城之谜：两派考据证据链
                </h2>
                <p className="text-sm text-[#574e44] leading-relaxed">{ZHONGCHENG_BRIEF.intro}</p>
              </div>

              {/* 视图切换：两派对阵 / 只看沭阳 / 只看曲阜 */}
              <div
                role="tablist"
                aria-label="证据链视图切换"
                className="inline-flex items-center p-1 rounded-lg bg-[#ede7dc] border border-[#dfd7c8] overflow-x-auto max-w-full no-scrollbar scroll-fade-x"
              >
                {(
                  [
                    { id: 'both', label: '两派并排' },
                    { id: 'shuyang', label: '只看沭阳说' },
                    { id: 'qufu', label: '只看曲阜说' },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={debateView === v.id}
                    onClick={() => setDebateView(v.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors min-h-[40px] cursor-pointer ${
                      debateView === v.id
                        ? 'bg-[#fcfaf6] text-[#8c2d19] shadow-xs'
                        : 'text-[#574e44] hover:text-[#1f1b16]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              {/* 简明对照：两派一句话立场，不给定论 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ZHONGCHENG_BRIEF.schools.map((school) => (
                  <div
                    key={school.id}
                    className={`p-3.5 rounded-lg border space-y-1.5 ${
                      school.id === 'shuyang'
                        ? 'bg-[#fbf3ee] border-[#e7c7b9]'
                        : 'bg-[#eef3f7] border-[#c4d5e2]'
                    }`}
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-sm font-semibold font-editorial ${
                          school.id === 'shuyang' ? 'text-[#8c2d19]' : 'text-[#2b506e]'
                        }`}
                      >
                        {school.name}
                      </span>
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#f7f4ee] text-[#7c7163]">
                        {school.alias}
                      </span>
                    </div>
                    <p className="text-xs text-[#2c251d] leading-relaxed">{school.claim}</p>
                    <p className="text-[11px] text-[#7c7163] leading-relaxed border-t border-[#e6dfd2] pt-1.5">
                      源流：{school.source}
                    </p>
                  </div>
                ))}
              </div>

              {/* 经文起点：两派共本，单独置顶 */}
              {(() => {
                const base = DEBATE_LIST.find((d) => d.stance === 'baseline');
                if (!base) return null;
                return (
                  <div className="p-4 rounded-lg bg-[#f4efe4] border border-[#dfd7c8] space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-data text-[#7c7163]">{base.order}</span>
                      <span className="text-[#cfc4b0]">·</span>
                      <span className="font-semibold text-[#8b6834]">{base.tag}</span>
                      <span className="text-[#cfc4b0]">·</span>
                      <span className="text-[#7c7163]">{base.year}</span>
                    </div>
                    <blockquote className="text-sm text-[#2c251d] font-editorial leading-relaxed">
                      “{base.quote}”
                    </blockquote>
                    <p className="text-[11px] text-[#7c7163] leading-relaxed">{base.book} · {base.desc}</p>
                  </div>
                );
              })()}

              {/* 两派左右交锋证据链：按各派内部年代顺排，真古籍原文才用引文框 */}
              <div
                className={
                  debateView === 'both'
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                    : 'grid grid-cols-1 gap-3'
                }
              >
                {(debateView === 'both' || debateView === 'shuyang') && (
                  <div className="space-y-3">
                    {debateView === 'both' && (
                      <h3 className="text-sm font-semibold text-[#8c2d19] font-editorial border-b border-[#e7c7b9] pb-2">
                        沭阳说 · 厚丘 / 建陵一派（{DEBATE_LIST.filter((d) => d.school === 'shuyang' && d.stance !== 'baseline').length} 条）
                      </h3>
                    )}
                    {DEBATE_LIST.filter((d) => d.school === 'shuyang' && d.stance !== 'baseline').map((item) => (
                      <article
                        key={item.id}
                        className="p-4 rounded-lg bg-[#fcfaf6] border border-[#e7c7b9] space-y-2"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-data text-[#7c7163]">{item.order}</span>
                          <span className="text-[#cfc4b0]">·</span>
                          <span className="font-semibold text-[#8c2d19]">{item.tag}</span>
                          <span className="text-[#cfc4b0]">·</span>
                          <span className="text-[#7c7163]">{item.year}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#1f1b16] font-editorial">
                          {item.book}
                        </h4>
                        {item.isVerbatimQuote ? (
                          <blockquote className="py-2 px-3 rounded bg-[#f4efe4] border-l-2 border-[#8c2d19]/60 text-xs sm:text-sm text-[#2c251d] font-editorial leading-relaxed">
                            “{item.quote}”
                          </blockquote>
                        ) : (
                          <p className="text-xs text-[#7c7163] leading-relaxed">{item.quote}</p>
                        )}
                        <p className="text-[11px] text-[#574e44] leading-relaxed">
                          <span className="font-semibold text-[#8b6834]">考据点睛：</span>
                          {item.desc}
                        </p>
                        <details className="group">
                          <summary className="text-[11px] text-[#8c2d19] cursor-pointer inline-flex items-center gap-1 list-none hover:underline">
                            原文细读 / 复制
                            <span className="text-[#b8ac99] group-open:hidden">▾</span>
                            <span className="text-[#b8ac99] hidden group-open:inline">▴</span>
                          </summary>
                          <div className="mt-2 space-y-2">
                            <p className="text-xs text-[#2c251d] font-editorial leading-relaxed p-2.5 rounded bg-[#f7f2e8]">
                              {item.book}：{item.quote}
                            </p>
                            <CopyQuoteButton text={`${item.book}：${item.quote}`} label={item.book} />
                          </div>
                        </details>
                      </article>
                    ))}
                  </div>
                )}

                {(debateView === 'both' || debateView === 'qufu') && (
                  <div className="space-y-3">
                    {debateView === 'both' && (
                      <h3 className="text-sm font-semibold text-[#2b506e] font-editorial border-b border-[#c4d5e2] pb-2">
                        曲阜说 · 鲁都内城一派（{DEBATE_LIST.filter((d) => d.school === 'qufu').length} 条）
                      </h3>
                    )}
                    {DEBATE_LIST.filter((d) => d.school === 'qufu').map((item) => (
                      <article
                        key={item.id}
                        className="p-4 rounded-lg bg-[#fcfaf6] border border-[#c4d5e2] space-y-2"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-data text-[#7c7163]">{item.order}</span>
                          <span className="text-[#cfc4b0]">·</span>
                          <span className="font-semibold text-[#2b506e]">{item.tag}</span>
                          <span className="text-[#cfc4b0]">·</span>
                          <span className="text-[#7c7163]">{item.year}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-[#1f1b16] font-editorial">
                          {item.book}
                        </h4>
                        {item.isVerbatimQuote ? (
                          <blockquote className="py-2 px-3 rounded bg-[#f4efe4] border-l-2 border-[#2b506e]/60 text-xs sm:text-sm text-[#2c251d] font-editorial leading-relaxed">
                            “{item.quote}”
                          </blockquote>
                        ) : (
                          <p className="text-xs text-[#7c7163] leading-relaxed">{item.quote}</p>
                        )}
                        <p className="text-[11px] text-[#574e44] leading-relaxed">
                          <span className="font-semibold text-[#8b6834]">考据点睛：</span>
                          {item.desc}
                        </p>
                        <details className="group">
                          <summary className="text-[11px] text-[#2b506e] cursor-pointer inline-flex items-center gap-1 list-none hover:underline">
                            原文细读 / 复制
                            <span className="text-[#b8ac99] group-open:hidden">▾</span>
                            <span className="text-[#b8ac99] hidden group-open:inline">▴</span>
                          </summary>
                          <div className="mt-2 space-y-2">
                            <p className="text-xs text-[#2c251d] font-editorial leading-relaxed p-2.5 rounded bg-[#f7f2e8]">
                              {item.book}：{item.quote}
                            </p>
                            <CopyQuoteButton text={`${item.book}：${item.quote}`} label={item.book} />
                          </div>
                        </details>
                      </article>
                    ))}
                  </div>
                )}
              </div>

              {/* 折叠焦点：两处疑点 + 辩论本质 */}
              <details className="p-4 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] group">
                <summary className="text-sm font-semibold text-[#1f1b16] font-editorial cursor-pointer list-none flex items-center justify-between">
                  <span>两处辩论焦点与本质（展开细读）</span>
                  <span className="text-xs text-[#7c7163] group-open:hidden">展开 ＋</span>
                  <span className="text-xs text-[#7c7163] hidden group-open:inline">收起 －</span>
                </summary>
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ZHONGCHENG_BRIEF.focuses.map((focus) => (
                      <div key={focus.title} className="space-y-1">
                        <p className="text-xs font-semibold text-[#8c2d19]">· {focus.title}</p>
                        <p className="text-xs text-[#574e44] leading-relaxed">{focus.detail}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-[#3b332a] leading-relaxed font-editorial pt-2 border-t border-[#e6dfd2]">
                    {ZHONGCHENG_BRIEF.essence}
                  </p>
                </div>
              </details>
            </div>

            <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6 order-1 lg:order-2">
              {/* 读者考据表态：两派投票 */}
              <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-4">
                <div className="space-y-1">
                  <p className="text-xs text-[#8c2d19] font-medium">读者考据表态</p>
                  <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                    读完两派史料，你更倾向哪种观点？
                  </h3>
                  <p className="text-[11px] text-[#7c7163] leading-relaxed">
                    在你看来，「中城」是指位于沭阳建陵的边境城邑，还是曲阜国都的内城？
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    title="沭阳建陵边境城邑说"
                    onClick={() => handleVote('shuyang')}
                    className={`min-h-[44px] px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      votedSide === 'shuyang'
                        ? 'bg-[#8c2d19] text-[#fcfaf6] border-[#732312]'
                        : 'bg-[#f7f4ee] text-[#1f1b16] border-[#cfc4b0] hover:bg-[#ede7dc]'
                    }`}
                  >
                    {votedSide === 'shuyang' && <Check className="w-4 h-4" />}
                    <span>沭阳说</span>
                  </button>
                  <button
                    type="button"
                    title="曲阜国都内城说"
                    onClick={() => handleVote('qufu')}
                    className={`min-h-[44px] px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      votedSide === 'qufu'
                        ? 'bg-[#2b506e] text-[#fcfaf6] border-[#1f3b52]'
                        : 'bg-[#f7f4ee] text-[#1f1b16] border-[#cfc4b0] hover:bg-[#ede7dc]'
                    }`}
                  >
                    {votedSide === 'qufu' && <Check className="w-4 h-4" />}
                    <span>曲阜说</span>
                  </button>
                </div>
                {voteNotice && (
                  <p className="text-[11px] text-[#8b6834] leading-relaxed">{voteNotice}</p>
                )}
                <div className="pt-3 border-t border-[#ebe3d5] space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#8c2d19] font-medium">沭阳说 {shuyangPct}%</span>
                    <span className="text-[#7c7163]">共 {totalVotes} 次表态</span>
                    <span className="text-[#2b506e] font-medium">曲阜说 {qufuPct}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#ede7dc] overflow-hidden flex">
                    <div className="h-full bg-[#8c2d19]" style={{ width: `${shuyangPct}%` }} />
                    <div className="h-full bg-[#2b506e]" style={{ width: `${qufuPct}%` }} />
                  </div>
                </div>
              </div>

              <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-3">
                <h3 className="text-sm font-semibold text-[#1f1b16]">在舆图沙盘中对照方位</h3>
                <p className="text-xs text-[#574e44] leading-relaxed">
                  查看古中城（建陵城）与厚丘故城、阴平城之间的相对空间方位，体察杜预「厚丘县西南有中城」之注疏。
                </p>
                <button
                  type="button"
                  onClick={() => onOpenOnMap({ layer: 'evolution', siteId: 'site_zhongcheng' })}
                  className="w-full min-h-[44px] px-4 py-2 rounded-lg bg-[#1f1b16] hover:bg-[#383129] text-[#fcfaf6] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MapIcon className="w-4 h-4" />
                  <span>定位至古中城（建陵城）</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          </div>
        )}
        {/* TOPIC 2: 船城六百年 */}
        {topic === 'boatcity' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                    沭城「船城」六百年兴修史（1512—1987）
                  </h2>
                  <p className="text-sm text-[#574e44]">
                    城形似船，东西长、南北窄，北为船底不设北门以防「漏水」——杜从心诗云：「而今连堡三门外，一路围墙似航船。」
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenOnMap({ layer: 'boatcity', siteId: 'gate_chenghui', baseMap: 'swipe' })
                    }
                    className="min-h-[42px] px-3.5 py-2 rounded-lg border border-[#8c2d19] bg-[#fcfaf6] hover:bg-[#f4ebe0] text-[#8c2d19] text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <Columns2 className="w-4 h-4" />
                    <span>开启古今卷帘对比</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenOnMap({ layer: 'boatcity', siteId: 'gate_chenghui' })}
                    className="min-h-[42px] px-3.5 py-2 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                  >
                    <MapIcon className="w-4 h-4" />
                    <span>沙盘查看船城</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: 'gate_chenghui',
                    name: '正东 · 承晖门',
                    meaning: '迎接朝阳 · 今新阳路与城内大街交汇处',
                    note: '门外跨前沭河为东兴桥（1885建）',
                  },
                  {
                    id: 'gate_xuanyi',
                    name: '正西 · 宣义门',
                    meaning: '宣扬礼义 · 今敬老院与柴沂路西关一带',
                    note: '1512年易瓒始筑土城即起于西关',
                  },
                  {
                    id: 'gate_yingxun',
                    name: '正南 · 迎薰门',
                    meaning: '薰风自南至 · 南门外文峰桥北侧',
                    note: '1668大地震南墙塌半，1903年拆门楼',
                  },
                  {
                    id: 'gate_jukui',
                    name: '小南 · 聚奎门',
                    meaning: '魁星聚集 · 正南门沿东数十步',
                    note: '无北门而增小南门凑四门，1892年倾圮',
                  },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onOpenOnMap({ layer: 'boatcity', siteId: g.id })}
                    className="p-4 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] hover:border-[#8c2d19] text-left transition-colors space-y-1.5 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#1f1b16] font-editorial">
                        {g.name}
                      </span>
                      <span className="text-xs text-[#8c2d19]">沙盘定位 →</span>
                    </div>
                    <p className="text-xs text-[#574e44]">{g.meaning}</p>
                    <p className="text-xs text-[#7c7163]">{g.note}</p>
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                  历次筑城、灾毁与重修纪年
                </h3>
                <div className="divide-y divide-[#dfd7c8] border border-[#dfd7c8] rounded-lg bg-[#fcfaf6]">
                  {WALL_CHRONICLE.map((ev) => (
                    <div key={ev.year} className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                      <div className="sm:col-span-3 space-y-0.5">
                        <div className="text-sm font-semibold font-data text-[#8c2d19]">
                          {ev.year}
                        </div>
                        <div className="text-xs text-[#7c7163]">{ev.reign}</div>
                        <div className="text-xs text-[#574e44]">{ev.leader}</div>
                      </div>
                      <div className="sm:col-span-9 space-y-1">
                        <h4 className="text-sm font-semibold text-[#1f1b16]">{ev.title}</h4>
                        <p className="text-xs sm:text-sm text-[#574e44] leading-relaxed">
                          {ev.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-5">
              <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-3">
                <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                  史料异文对照（县志 vs 专题资料）
                </h3>
                <p className="text-xs text-[#7c7163] leading-relaxed">
                  恪守修志规范：凡专题资料与1997版《沭阳县志》年份有出入者，并列存疑、不强行取舍。
                </p>
                <div className="divide-y divide-[#ede7dc] text-xs">
                  {WALL_DISCREPANCIES.map((row) => (
                    <div key={row.item} className="py-2.5 space-y-1">
                      <div className="font-semibold text-[#1f1b16]">{row.item}</div>
                      <div className="text-[#574e44]">县志：{row.gazetteer}</div>
                      <div className="text-[#574e44]">专题：{row.monograph}</div>
                      <div className="text-[#8b6834]">{row.resolution}</div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setTopic('wallcompare')}
                  className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>打开侧向并排文献校勘工具 →</span>
                </button>
              </div>

              <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-3">
                <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                  老沭城民间歌谣
                </h3>
                <ul className="space-y-2.5">
                  {SHUCHENG_FOLK_RHYMES.map((line, i) => (
                    <li
                      key={i}
                      className="text-sm font-editorial text-[#3b332a] py-2 px-3 rounded bg-[#f4efe4]"
                    >
                      「{line}」
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}

        {/* TOPIC 2.5: 城墙修筑文献侧向并排校勘工具 */}
        {topic === 'wallcompare' && (
          <div className="space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                  历代城墙修筑文献 · 侧向并排校勘器
                </h2>
                <p className="text-sm text-[#574e44] leading-relaxed">
                  任选两部史料并排对照刘宋土城、正德易瓒土城、万历船形砖城、乾隆重修与近代拆复记录，系统自动识别并高亮存在时间线或尺度冲突的描述。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setLeftSourceId('gazetteer_1997');
                    setRightSourceId('fangyu_jiyao');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#cfc4b0] bg-[#fcfaf6] hover:bg-[#ede7dc] text-xs text-[#574e44] transition-colors cursor-pointer"
                >
                  快选：1997县志 vs 古舆地原文
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLeftSourceId('gazetteer_1997');
                    setRightSourceId('heritage_2023');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-[#cfc4b0] bg-[#fcfaf6] hover:bg-[#ede7dc] text-xs text-[#574e44] transition-colors cursor-pointer"
                >
                  快选：1997县志 vs 2023地名遗产
                </button>
              </div>
            </div>

            {/* Source Selector Bar + Conflict Counter */}
            <div className="p-4 rounded-xl bg-[#fcfaf6] border border-[#dfd7c8] space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
                <div className="space-y-1">
                  <label
                    htmlFor="wall-doc-left"
                    className="block text-[11px] font-medium text-[#7c7163]"
                  >
                    左栏基准文献
                  </label>
                  <select
                    id="wall-doc-left"
                    value={leftSourceId}
                    onChange={(e) => setLeftSourceId(e.target.value as WallDocSourceId)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#f7f4ee] border border-[#cfc4b0] text-xs sm:text-sm font-medium text-[#1f1b16] focus:outline-none focus:border-[#8c2d19]"
                  >
                    {WALL_DOC_SOURCES.map((src) => (
                      <option key={src.id} value={src.id}>
                        {src.name}（{src.era}）
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[#7c7163]">{leftSource.authorityNote}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setLeftSourceId(rightSourceId);
                    setRightSourceId(leftSourceId);
                  }}
                  title="交换左右文献"
                  className="mx-auto min-h-[38px] min-w-[38px] rounded-full border border-[#cfc4b0] bg-[#f7f4ee] hover:bg-[#ede7dc] text-[#574e44] inline-flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="交换左右对比文献"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>

                <div className="space-y-1">
                  <label
                    htmlFor="wall-doc-right"
                    className="block text-[11px] font-medium text-[#7c7163]"
                  >
                    右栏对照文献
                  </label>
                  <select
                    id="wall-doc-right"
                    value={rightSourceId}
                    onChange={(e) => setRightSourceId(e.target.value as WallDocSourceId)}
                    className="w-full min-h-[40px] px-3 py-2 rounded-lg bg-[#f7f4ee] border border-[#cfc4b0] text-xs sm:text-sm font-medium text-[#1f1b16] focus:outline-none focus:border-[#8c2d19]"
                  >
                    {WALL_DOC_SOURCES.map((src) => (
                      <option key={src.id} value={src.id}>
                        {src.name}（{src.era}）
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-[#7c7163]">{rightSource.authorityNote}</p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#ede7dc] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium ${
                      conflictCount > 0
                        ? 'bg-[#f8e1d8] text-[#8c2d19]'
                        : 'bg-[#e6efe9] text-[#2d5e43]'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>
                      共校勘 {comparedRows.length} 处修筑节点 · 自动检出 {conflictCount} 处时间线/尺度冲突
                    </span>
                  </span>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-[#574e44] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyConflicts}
                    onChange={(e) => setOnlyConflicts(e.target.checked)}
                    className="accent-[#8c2d19] w-3.5 h-3.5 rounded cursor-pointer"
                  />
                  <span>仅显示存在冲突的条目</span>
                </label>
              </div>
            </div>

            {/* Side-by-Side Comparison Rows */}
            <div className="space-y-3.5">
              {visibleComparedRows.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[#fcfaf6] border border-[#dfd7c8] text-sm text-[#7c7163]">
                  当前所选两部文献在这五处城墙修筑节点中未检出时间线冲突。
                </div>
              ) : (
                visibleComparedRows.map(({ row, left, right, isConflict }) => (
                  <article
                    key={row.id}
                    className={`rounded-xl border overflow-hidden transition-colors ${
                      isConflict
                        ? 'bg-[#fdf9f5] border-[#c96a4b]/60 shadow-2xs'
                        : 'bg-[#fcfaf6] border-[#dfd7c8]'
                    }`}
                  >
                    <div
                      className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 ${
                        isConflict
                          ? 'bg-[#f8eae3]/70 border-[#e7c7b9]'
                          : 'bg-[#f4efe4]/60 border-[#ede7dc]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-data font-semibold text-[#7c7163]">
                          {row.phaseLabel}
                        </span>
                        <span className="text-[#cfc4b0]">·</span>
                        <h3 className="text-sm font-semibold text-[#1f1b16] font-editorial">
                          {row.topic}
                        </h3>
                      </div>
                      {isConflict ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#8c2d19] text-[#fcfaf6] text-[11px] font-medium">
                          <AlertTriangle className="w-3 h-3" />
                          <span>时间线 / 尺度冲突</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#e6efe9] text-[#2d5e43] text-[11px] font-medium">
                          <Check className="w-3 h-3" />
                          <span>纪年一致</span>
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#e6dfd2]">
                      {/* Left Column */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#1f1b16]">
                            {leftSource.shortName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-data text-[11px] ${
                              isConflict
                                ? 'bg-[#f8e1d8] text-[#8c2d19] font-semibold'
                                : 'bg-[#ede7dc] text-[#574e44]'
                            }`}
                          >
                            {left.dateLabel}
                          </span>
                        </div>
                        {left.dimensionLabel && (
                          <p className="text-[11px] text-[#7c7163]">
                            尺度 / 方位：{left.dimensionLabel}
                          </p>
                        )}
                        <p className="text-xs sm:text-sm text-[#2c251d] leading-relaxed font-editorial">
                          {left.text}
                        </p>
                        {isConflict && left.highlightToken && (
                          <div className="pt-1">
                            <mark className="px-2 py-0.5 rounded bg-[#f8e1d8] text-[#8c2d19] text-[11px] font-medium">
                              差异焦点：{left.highlightToken}
                            </mark>
                          </div>
                        )}
                      </div>

                      {/* Right Column */}
                      <div className="p-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#1f1b16]">
                            {rightSource.shortName}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded font-data text-[11px] ${
                              isConflict
                                ? 'bg-[#fce8cc] text-[#8b4c14] font-semibold'
                                : 'bg-[#ede7dc] text-[#574e44]'
                            }`}
                          >
                            {right.dateLabel}
                          </span>
                        </div>
                        {right.dimensionLabel && (
                          <p className="text-[11px] text-[#7c7163]">
                            尺度 / 方位：{right.dimensionLabel}
                          </p>
                        )}
                        <p className="text-xs sm:text-sm text-[#2c251d] leading-relaxed font-editorial">
                          {right.text}
                        </p>
                        {isConflict && right.highlightToken && (
                          <div className="pt-1">
                            <mark className="px-2 py-0.5 rounded bg-[#fce8cc] text-[#8b4c14] text-[11px] font-medium">
                              差异焦点：{right.highlightToken}
                            </mark>
                          </div>
                        )}
                      </div>
                    </div>

                    {isConflict && (
                      <div className="px-4 py-2.5 bg-[#f4efe4]/75 border-t border-[#e6dfd2] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#574e44]">
                        <p className="leading-relaxed">
                          <strong className="text-[#8c2d19] font-semibold">考据辨正：</strong>
                          {row.conflictExplanation}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            onOpenOnMap({
                              layer: 'boatcity',
                              siteId: 'gate_yingxun',
                              baseMap: 'swipe',
                            })
                          }
                          className="shrink-0 text-[#8c2d19] font-medium hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <MapIcon className="w-3.5 h-3.5" />
                          <span>沙盘叠层核对 →</span>
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {/* TOPIC 3: 宋江兵败沭阳 */}
        {topic === 'songjiang' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold text-[#1f1b16] font-editorial">
                    北宋宣和三年（1121）：宋江兵败沭阳考
                  </h2>
                  <p className="text-sm text-[#574e44]">
                    以《王师心墓志铭》与《宋史·张叔夜传》为实证，还原宋江起义军由盛转衰的苏北行军轨迹。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenOnMap({
                      layer: 'theater',
                      storylineId: 'story_songjiang',
                      storyActIndex: 1,
                    })
                  }
                  className="min-h-[44px] px-4 py-2 rounded-lg bg-[#8c2d19] hover:bg-[#732312] text-[#fcfaf6] text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  <Film className="w-4 h-4" />
                  <span>进入「宋江战报」时空剧场</span>
                </button>
              </div>

              <div className="space-y-3">
                {SONG_JIANG_STAGES.map((stage) => (
                  <article
                    key={stage.step}
                    className="p-4 sm:p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-data font-semibold text-[#8c2d19]">
                          0{stage.step}
                        </span>
                        <span className="text-[#cfc4b0]">·</span>
                        <span className="text-[#574e44] font-medium">{stage.place}</span>
                        <span className="text-[#cfc4b0]">·</span>
                        <span className="text-[#7c7163]">{stage.time}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenOnMap({
                            layer: 'theater',
                            storylineId: 'story_songjiang',
                            storyActIndex: stage.step - 1,
                          })
                        }
                        className="text-xs font-medium text-[#8c2d19] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        剧场第{stage.step}幕定位 →
                      </button>
                    </div>
                    <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                      {stage.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#574e44] leading-relaxed">
                      {stage.detail}
                    </p>
                    <p className="text-xs text-[#7c7163]">依据：{stage.source}</p>
                  </article>
                ))}
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-4">
              <div className="p-5 rounded-lg bg-[#fcfaf6] border border-[#dfd7c8] space-y-4">
                <h3 className="text-base font-semibold text-[#1f1b16] font-editorial">
                  两大核心原始引文
                </h3>
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#8c2d19]">《王师心墓志铭》</p>
                  <blockquote className="p-3 rounded bg-[#f4efe4] text-xs sm:text-sm font-editorial text-[#2c251d] leading-relaxed">
                    “河北剧贼宋江者，肆行莫之御。既转掠京东，径趋沭阳。公独引兵要击于境上，败之，贼遁去。”
                  </blockquote>
                </div>
                <div className="space-y-2 pt-3 border-t border-[#ede7dc]">
                  <p className="text-xs font-semibold text-[#2b506e]">《宋史·张叔夜传》</p>
                  <blockquote className="p-3 rounded bg-[#f4efe4] text-xs sm:text-sm font-editorial text-[#2c251d] leading-relaxed">
                    “（叔夜）于是募死士，得千人，设伏近城，而出轻兵踞海，诱之战。先匿壮卒海旁，伺兵合，举火焚其舟。贼闻之，皆无斗志。伏兵乘之，禽其副贼，江乃降。”
                  </blockquote>
                </div>
              </div>

              <div className="p-5 rounded-lg bg-[#f3ede2] border border-[#dfd7c8] space-y-2">
                <h3 className="text-sm font-semibold text-[#1f1b16]">考据辨伪提示</h3>
                <ul className="text-xs text-[#574e44] leading-relaxed space-y-1.5 list-disc pl-4">
                  <li>小说《水浒传》文学情节不作史实采信，应以墓志铭与《宋史》为据。</li>
                  <li>民间流传之「白虎山好汉茔」属地方传说，正史未载，仅作文化参照。</li>
                  <li>部分传抄文献误作「元和三年」，当校订为北宋徽宗「宣和三年（1121）」。</li>
                </ul>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};
