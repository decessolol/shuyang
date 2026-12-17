import { details } from '../data/hometownDetails';
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ChevronRight, LocateFixed, MapPin, X, Footprints, ImagePlus, Download, Share2 } from 'lucide-react';
import type { MapJumpIntent } from '../data/shuyangData';
import { readings, adjustmentSource } from '../data/hometownReading';
import { placeLabel } from '../data/cityCoords';
import { getVisitedIds, subscribeCheckins, getTownCheckinCount } from '../utils/checkinLedger';
import { saveFile, sharePosterImage } from '../utils/posterShare';
import { getLocal } from '../volume/navigation';
import { Picker } from '../roots/Picker';
import { checkLocation, CheckInMapSvg } from '../roots/Footprint';
import { render, initial, type Sheet } from '../roots/print';
import {
  isMobileDevice,
  derive,
  byId,
  towns,
  short,
  former,
  templates,
  transferUrl,
  POSTER_COPY,
  type Home,
  type Here,
  type Style,
} from '../roots/identity';
import './roots.css';

type Panel =
  '大图预览' | '我来自' | '我在' | '署名与寄语' | '我的足迹' | '保存家乡名片' | '读家乡' | '手机制作';
function Modal({ title, close, children }: { title: Panel; close: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return createPortal(
    <dialog
      className="rc rc-dialog"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <div>
        <header>
          <strong>{title}</strong>
          <button aria-label="关闭" onClick={close}>
            <X size={19} />
          </button>
        </header>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
const gallery = import.meta.glob<string>('../roots/paintings/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});
function usePicture(url?: string, retry = 0) {
  const [loaded, set] = useState<{ url: string; image?: HTMLImageElement }>();
  useEffect(() => {
    if (!url) {
      set(undefined);
      return;
    }
    let live = true;
    const image = new Image();
    image.onload = () => {
      if (live) set({ url, image });
    };
    image.onerror = () => {
      if (live) set({ url });
    };
    image.src = url;
    return () => {
      live = false;
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    };
  }, [url, retry]);
  return loaded?.url === url ? loaded : undefined;
}
function initialHome(id?: string | null): Home {
  const town = byId(id) ?? byId(getLocal('town')) ?? towns[0];
  const old = former.find(
    (o) =>
      'old-' + encodeURIComponent(o.name) === location.hash.split('/')[3] && o.successors.includes(town.id),
  );
  return old ? (old.kind === 'split' ? { old } : { town, old }) : { town };
}
export function RootsCardView({
  initialTownshipId,
  onLocateTownOnMap,
}: {
  initialTownshipId?: string | null;
  onLocateTownOnMap: (intent: MapJumpIntent) => void;
}) {
  const mobile = isMobileDevice(navigator);
  const [home, setHome] = useState<Home>(() => initialHome(initialTownshipId));
  const [here, setHere] = useState<Here>(null);
  const [style, setStyle] = useState<Style>(() => {
    const s = location.hash.split('/')[3];
    return s === 'map' ? '山河籍贯' : s === 'photo' ? '岁月乡愁' : '故乡长卷';
  });
  const [panel, open] = useState<Panel>();
  const [suggestion, suggest] = useState<string>();
  const [status, say] = useState('');
  const [sign, setSign] = useState<string>();
  const [note, setNote] = useState('');
  const [year, setYear] = useState('');
  const [hideHere, hide] = useState(false),
    [hideDistance, conceal] = useState(false);
  const [crop, frame] = useState(initial);
  const [photoUrl, photo] = useState<string>();
  const [visited, setVisited] = useState<string[]>(() => getVisitedIds());
  const [browsing, browse] = useState('');
  const [exported, show] = useState<{ file: File; url: string }>();
  const [busy, wait] = useState(false);
  const [locating, locate] = useState(false);
  const pending = useRef(0);
  const preview = useRef<HTMLCanvasElement>(null);
  const card = derive(home, here, hideHere, hideDistance);
  const town = card.blocked ? undefined : card.town;
  const reading = town ? readings[town.id] : undefined;
  const detail = reading && details[reading.townCode];
  const changes = card.blocked
    ? []
    : card.old
      ? [{ name: card.old.name, year: card.old.year, note: card.old.note }]
      : former.filter((old) => !!town && old.successors.includes(town.id));
  const references = reading ? [...reading.sources] : [];
  if (
    changes.some((old) => old.year === 2021) &&
    !references.some(([, url]) => url === adjustmentSource[1])
  ) {
    references.push(adjustmentSource);
  }
  const artUrl = reading && gallery['../roots/paintings/' + reading.townCode + '.webp'];
  const [retry, retryArt] = useState(0);
  const art = usePicture(style === '故乡长卷' ? artUrl : undefined, retry);
  const picture = usePicture(photoUrl);
  const signText = sign ?? (card.blocked ? '' : card.signature);
  const sheet: Sheet | undefined = card.blocked
    ? undefined
    : {
        card,
        style,
        signature: signText,
        note,
        year,
        crop,
        picture: style === '岁月乡愁' ? picture?.image : art?.image,
        complete: visited.length >= towns.length,
      };
  const ready =
    sheet &&
    !locating &&
    (style === '岁月乡愁' ? !!picture?.image : style !== '故乡长卷' || !artUrl || !!art);
  const key = useRef(0);
  useLayoutEffect(() => {
    key.current++;
    if (sheet && preview.current) render(preview.current, sheet);
  }, [home, here, style, sign, note, year, crop, picture, art, hideHere, hideDistance, visited]);
  useEffect(() => subscribeCheckins(() => setVisited(getVisitedIds())), []);
  useEffect(
    () => () => {
      if (exported) URL.revokeObjectURL(exported.url);
    },
    [exported],
  );
  useEffect(
    () => () => {
      pending.current++;
      key.current++;
    },
    [],
  );
  function close() {
    open(undefined);
    show(undefined);
    suggest(undefined);
    say('');
  }
  function changeHere(h: Here) {
    pending.current++;
    locate(false);
    setHere(h);
    close();
  }
  function gps() {
    if (!mobile || locating) return;
    if (!navigator.geolocation || !isSecureContext) {
      say('定位需在支持定位的 HTTPS 页面使用。也可以手动选择所在地。');
      return;
    }
    locate(true);
    say('定位中…');
    key.current++;
    const request = ++pending.current;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (request !== pending.current) return;
        locate(false);
        const result = checkLocation(pos);
        say(result.msg);
        if (result.place) {
          setHere(result.place);
          browse(result.place.id);
        }
        if (result.query !== undefined) {
          setHere(null);
          suggest(result.query);
          open('我在');
        }
      },
      () => {
        if (request === pending.current) {
          locate(false);
          say('未取得位置，请手动选择或检查定位权限。');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
    );
  }
  async function produce(share = false) {
    if (!sheet || !ready || busy || !isMobileDevice(navigator)) return;
    const revision = key.current;
    wait(true);
    say('');
    try {
      const canvas = document.createElement('canvas');
      render(canvas, sheet, true);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      canvas.width = 1;
      if (!blob) throw new Error();
      if (revision !== key.current) return;
      const file = new File([blob], POSTER_COPY[sheet.card.mode].file + '-' + sheet.card.name + '.png', {
        type: 'image/png',
      });
      if (share && (await sharePosterImage(file))) return;
      if (revision !== key.current) return;
      show({ file, url: URL.createObjectURL(file) });
      open('保存家乡名片');
    } catch {
      say('生成失败，请更换图片或重试。');
    } finally {
      wait(false);
    }
  }
  const homeText = 'lng' in home ? placeLabel(home) : home.village || home.old?.name || home.town?.name;
  const hereText = here ? ('lng' in here ? placeLabel(here) : here.name) : '选填 · 当前所在地';
  const watch = byId(browsing) ?? town;
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const base = loopback ? import.meta.env.VITE_MOBILE_PREVIEW_URL : location.href;
  const qr = base && /^https?:/.test(base) ? transferUrl(base, town?.id, style) : '';
  const locationButton = mobile && (
    <button className="rc-link" disabled={locating} onClick={gps}>
      <LocateFixed size={15} />
      {locating ? '定位中' : '定位打卡'}
    </button>
  );
  return (
    <section className="rc rc-editor">
      <header>
        <div>
          <h2>家乡名片</h2>
          <small>三十处故乡，三十种沭阳</small>
        </div>
        <button className="rc-link" onClick={() => open('我的足迹')}>
          <Footprints size={16} />
          我的足迹 {visited.length}/{towns.length}
        </button>
      </header>
      <div className="rc-columns">
        <div className="rc-stage">
          {card.blocked ? (
            <div className="rc-blank">
              <MapPin />
              <h3>家乡名片，牵着沭阳</h3>
              <p>{card.reason}</p>
              <button className="rc-btn" onClick={() => open('我在')}>
                选择所在地
              </button>
            </div>
          ) : (
            <button className="rc-enlarge" aria-label="放大名片" onClick={() => open('大图预览')}>
              <canvas
                ref={preview}
                role="img"
                aria-busy={style === '故乡长卷' && !!artUrl && !art}
                aria-label={'名片预览 · ' + card.line}
                onContextMenu={(e) => e.preventDefault()}
              />
            </button>
          )}
        </div>
        <div className="rc-controls">
          <div className="rc-tabs">
            {templates.map((t) => (
              <button
                key={t}
                aria-pressed={style === t}
                onClick={() => {
                  setStyle(t);
                  say('');
                }}
              >
                {t}
              </button>
            ))}
          </div>
          {style === '故乡长卷' && art && !art.image && (
            <p role="status">
              风物画未载入，已改用地域印记。
              <button className="rc-link" onClick={() => retryArt((n) => n + 1)}>
                重新载入
              </button>
            </p>
          )}
          {style === '岁月乡愁' && (
            <div className="rc-photo">
              <label className="rc-link">
                <ImagePlus size={17} />
                {photoUrl ? '更换照片' : '选一张老家照片'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (!f) return;
                    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) {
                      say('请选择 JPG、PNG 或 WebP 图片。');
                      return;
                    }
                    photo(URL.createObjectURL(f));
                    frame(initial);
                    say('');
                  }}
                />
              </label>
              {photoUrl && (
                <button
                  className="rc-link"
                  onClick={() => {
                    photo(undefined);
                    setYear('');
                  }}
                >
                  移除
                </button>
              )}
              <small>
                {picture && !picture.image
                  ? '无法读取，请重新选图。'
                  : '照片只在本机处理。请使用有权分享的照片，留意他人隐私。'}
              </small>
              {picture?.image && (
                <details>
                  <summary>调整构图与色调</summary>
                  {(['zoom', 'x', 'y', 'light'] as const).map((k, i) => (
                    <label key={k}>
                      {['缩放', '左右', '上下', '明暗'][i]}
                      <input
                        type="range"
                        min={[1, 0, 0, 55][i]}
                        max={[4, 100, 100, 150][i]}
                        step={i === 0 ? 0.05 : 1}
                        value={crop[k]}
                        onChange={(e) => frame({ ...crop, [k]: +e.target.value })}
                      />
                    </label>
                  ))}
                  <label>
                    <input
                      type="checkbox"
                      checked={crop.sepia}
                      onChange={() => frame({ ...crop, sepia: !crop.sepia })}
                    />{' '}
                    旧照色调
                  </label>
                  <input
                    placeholder="拍摄年份（选填）"
                    value={year}
                    maxLength={4}
                    inputMode="numeric"
                    onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))}
                  />
                </details>
              )}
            </div>
          )}
          <button className="rc-row" onClick={() => open('我来自')}>
            我来自<span>{homeText}</span>
            <ChevronRight size={16} />
          </button>
          <div className="rc-place">
            <button className="rc-row" onClick={() => open('我在')}>
              我在<span>{hereText}</span>
              <ChevronRight size={16} />
            </button>
            {locationButton}
          </div>
          <button className="rc-row" onClick={() => open('署名与寄语')}>
            署名<span>{signText || '不署名'}</span>
            <ChevronRight size={16} />
          </button>
          {status && !panel && <p role="status">{status}</p>}
          <div className="rc-cta">
            {mobile ? (
              <>
                <button className="rc-btn" disabled={!ready || busy} onClick={() => produce()}>
                  <Download size={17} />
                  {busy ? '正在制图…' : '保存到手机'}
                </button>
                <button disabled={!ready || busy} onClick={() => produce(true)}>
                  <Share2 size={17} />
                  分享
                </button>
              </>
            ) : (
              <button className="rc-btn" disabled={card.blocked} onClick={() => open('手机制作')}>
                扫码到手机制作
              </button>
            )}
          </div>
          {!card.blocked && (
            <footer>
              <button onClick={() => open('读家乡')}>读家乡 · 沿革与考据</button>
              {town && (
                <button
                  aria-label="回沙盘"
                  onClick={() =>
                    onLocateTownOnMap({ layer: 'evolution', adminAreaMode: 'townships', townshipId: town.id })
                  }
                >
                  回沙盘
                </button>
              )}
            </footer>
          )}
        </div>
      </div>
      {panel && (
        <Modal title={panel} close={close}>
          {panel === '大图预览' && sheet && (
            <canvas
              className="rc-zoom"
              role="img"
              aria-label={sheet.card.line}
              ref={(c) => {
                if (c) render(c, sheet);
              }}
              onContextMenu={(e) => e.preventDefault()}
            />
          )}
          {status && <p role="status">{status}</p>}
          {(panel === '我来自' || panel === '我在') && (
            <Picker
              key={panel + suggestion}
              isHome={panel === '我来自'}
              here={here}
              initial={suggestion}
              selectHome={(h) => {
                setHome(h);
                close();
              }}
              selectHere={changeHere}
              visited={visited}
            />
          )}
          {panel === '我的足迹' && (
            <>
              <p>
                实地到访 {visited.length}/{towns.length} {visited.length === towns.length ? ' · 沭阳通' : ''}
              </p>
              <CheckInMapSvg checkedIds={visited} selectedId={watch?.id ?? ''} onSelect={browse} />
              <p>
                <i className="rc-green" /> 已到访　
                <i className="rc-grey" /> 未到访
              </p>
              <p>点地图只查看记录。镇街边界依据 2021 年区划调整后的公开行政界线绘制，仅供游览参考。</p>
              {watch && (
                <p>
                  {watch.name} · 到访 {getTownCheckinCount(watch.id)} 次　
                  <a href={'#town/' + watch.id}>阅读风物 ↗</a>
                </p>
              )}
              {locationButton}
              <div className="rc-grid">
                {towns.map((t) => (
                  <button key={t.id} aria-pressed={visited.includes(t.id)} onClick={() => browse(t.id)}>
                    {short(t.name)}
                  </button>
                ))}
              </div>
            </>
          )}
          {panel === '手机制作' && (
            <div className="rc-center">
              {qr ? (
                <>
                  <QRCodeSVG value={qr} size={200} marginSize={4} />
                  <h3>扫码，在手机上制作与保存</h3>
                  <p>仅带入画面对应的镇街与样式。请在手机上确认家乡，重新选择所在地、署名和照片。</p>
                  {loopback && <small>本机预览请连接同一无线网络</small>}
                </>
              ) : (
                <p>本机地址不能在手机上访问，请在手机可访问的站点打开家乡名片。</p>
              )}
            </div>
          )}
          {panel === '署名与寄语' && (
            <>
              <label>
                署名 · 留空可不署名
                <input value={signText} maxLength={16} onChange={(e) => setSign(e.target.value)} />
              </label>
              <button className="rc-link" onClick={() => setSign(undefined)}>
                恢复自动
              </button>
              <button
                aria-label="随机署名"
                className="rc-link"
                onClick={() => {
                  const list = ['故乡人', '沭水人家', '家乡来客', '故园来信'];
                  setSign(
                    !card.blocked && card.mode === 'visitor'
                      ? '沭阳过客'
                      : list[Math.floor(Math.random() * list.length)],
                  );
                }}
              >
                随机署名
              </button>
              <button className="rc-link" aria-label="清空署名" onClick={() => setSign('')}>
                清空署名
              </button>
              <label>
                个人寄语
                <input
                  maxLength={26}
                  value={note}
                  placeholder="留空使用地方寄语"
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <label>
                <input type="checkbox" checked={hideHere} onChange={() => hide(!hideHere)} /> 隐去所在地与飞线
              </label>
              <label>
                <input type="checkbox" checked={hideDistance} onChange={() => conceal(!hideDistance)} />{' '}
                隐去直线距离
              </label>
              <p>距离按两地公开参考点估算。无法确认地点精度时不标公里数。</p>
              <button className="rc-btn" onClick={close}>
                完成
              </button>
            </>
          )}
          {panel === '保存家乡名片' && mobile && exported && (
            <>
              <img src={exported.url} alt="长按保存高清名片" className="rc-result" />
              <p>长按图片保存至相册，或下载 1440 × 1920 的 PNG。</p>
              <div className="rc-cta">
                <button className="rc-btn" onClick={() => saveFile(exported.file)}>
                  下载图片
                </button>
                <button
                  onClick={async () => {
                    if (!sheet) return;
                    const line = sheet.card.line + (note ? '。' + note : '');
                    try {
                      await navigator.clipboard.writeText(line);
                      say('配文已复制');
                    } catch {
                      say(line);
                    }
                  }}
                >
                  复制配文
                </button>
              </div>
              <button className="rc-link" onClick={close}>
                返回修改
              </button>
            </>
          )}
          {panel === '读家乡' && !card.blocked && (
            <>
              {reading && detail && (
                <>
                  <h3>{reading.title}</h3>
                  <h4>{detail.origin ? '地名由来' : '地名线索'}</h4>
                  <p>{detail.name}</p>
                  {detail.feature && (
                    <>
                      <h4>家乡风物</h4>
                      <p>{detail.feature}</p>
                    </>
                  )}
                  <p>{reading.question}</p>
                </>
              )}
              {(reading || card.old) && (
                <details className="rc-evidence" open={!!card.old}>
                  <summary>历史沿革与考据</summary>
                  {changes.map((old) => (
                    <p key={old.name}>
                      <strong>
                        {old.year} 年 · {old.name}
                      </strong>
                      <br />
                      {old.note}
                    </p>
                  ))}
                  {changes.some((old) => old.year < 2021) && (
                    <p>
                      <a href="#read/gazetteer/admin">地方文库 · 建制沿革 →</a>
                    </p>
                  )}
                  {reading && (
                    <>
                      <p>{reading.passage}</p>
                      {references.map(([name, href]) => (
                        <p key={href}>
                          <a href={href} target="_blank" rel="noreferrer">
                            {name} ↗
                          </a>
                        </p>
                      ))}
                      {['huachong', 'xixu', 'shizi', 'qingyihu', 'liuji', 'qianji', 'wuji', 'gaoxu'].includes(
                        reading.townCode,
                      ) && (
                        <p>
                          <a href="#rivers">沿水读沭阳 · 古今水道对照 →</a>
                        </p>
                      )}
                      <a href={'#town/' + town?.id}>阅读{town?.name}完整资料 →</a>
                    </>
                  )}
                </details>
              )}
              {!town &&
                card.old?.successors.map((id) => (
                  <a key={id} className="rc-link" href={'#town/' + id}>
                    {byId(id)?.name}
                  </a>
                ))}
              <p>风物画与寄语均为艺术创作。历史区划与现行镇街分开标记。</p>
            </>
          )}
        </Modal>
      )}
    </section>
  );
}
