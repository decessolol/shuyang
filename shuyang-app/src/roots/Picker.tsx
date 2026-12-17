import React, { useEffect, useState } from 'react';
import { byId, towns, short, former, type Here, type Home, type Town } from './identity';
import { readings, sharedNames, sharedMatch, hasExactClue, matchKeyword } from '../data/hometownReading';
import {
  CHINA_HOMETOWN_PLACES,
  OVERSEAS_PLACES,
  OVERSEAS_MAJOR_CITIES,
  loadChinaAdminPlaces,
  placeLabel,
  type CityCoord,
} from '../data/cityCoords';
export function Picker({
  isHome,
  here,
  initial,
  selectHome,
  selectHere,
  visited,
}: {
  isHome: boolean;
  here: Here;
  initial?: string;
  selectHome: (h: Home) => void;
  selectHere: (h: Here) => void;
  visited: string[];
}) {
  const [external, setExternal] = useState(initial !== undefined);
  const [q, query] = useState(initial ?? '');
  const [group, choose] = useState('');
  const [city, setCity] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [oldId, expand] = useState('');
  const word = q.trim();
  useEffect(() => {
    if (external) void loadChinaAdminPlaces().then(setLoaded);
  }, [external]);
  const hints = isHome ? sharedMatch(word) : [];
  const ids = hints.flatMap((h) => h.places);
  const exact = hasExactClue(word, hints);
  const local = towns.filter(
    (t) => ids.includes(t.id) || (!exact && (t.name.includes(word) || (isHome && matchKeyword(t.id, word)))),
  );
  const oldWord = word.replace(/^原(?=.+)/, '').replace(/^大沭城镇$/, '沭城镇');
  const historic = former.filter((t) => t.name.includes(oldWord) || ('老' + t.name).includes(oldWord));
  const homeTown = (town: Town) => (isHome ? selectHome({ town }) : selectHere(town));
  const top = Array.from(new Set([here?.id, ...visited, ...towns.map((t) => t.id)]))
    .map((id) => byId(id))
    .filter((t): t is Town => !!t)
    .slice(0, 6);
  const [count, more] = useState(40);
  const list = external
    ? Array.from(
        new Map(
          [...CHINA_HOMETOWN_PLACES, ...OVERSEAS_MAJOR_CITIES, ...OVERSEAS_PLACES]
            .filter((p) => p.id !== 'CHN' && !p.name.includes('沭阳'))
            .map((p) => [p.id, p]),
        ).values(),
      )
    : [];
  const bucket = (p: CityCoord) => p.province || p.region || p.group;
  const places = list.filter((p) =>
    word
      ? placeLabel(p).includes(word) || p.name.includes(word)
      : bucket(p) === group && (!city ? p.level !== 'district' : p.level === 'district' && p.city === city),
  );
  function reset() {
    query('');
    choose('');
    setCity('');
    more(40);
    expand('');
  }
  const grid = (ts: Town[]) => (
    <div className="rc-grid">
      {ts.map((t) => (
        <button key={t.id} title={t.name} onClick={() => homeTown(t)}>
          {short(t.name)}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <div className="rc-tabs">
        {[false, true].map((ext) => (
          <button
            key={String(ext)}
            aria-pressed={external === ext}
            onClick={() => {
              setExternal(ext);
              reset();
            }}
          >
            {ext ? (isHome ? '来自其他' : '我在其他地方') : '沭阳镇街'}
          </button>
        ))}
      </div>
      <input
        type="search"
        aria-label={isHome ? '搜索家乡' : '搜索所在地'}
        placeholder={
          external ? '搜索国内城市、区县或海外地点' : isHome ? '搜镇街、旧乡、村名或家乡味' : '搜索现行镇街'
        }
        value={q}
        onChange={(e) => {
          query(e.target.value);
          more(40);
          choose('');
          setCity('');
          expand('');
        }}
      />
      {!isHome && here && (
        <button className="rc-link" onClick={() => selectHere(null)}>
          清除所在地
        </button>
      )}
      {external ? (
        <>
          {!word && !group ? (
            <>
              <p>国内 · 省市区县</p>
              <div className="rc-grid">
                {Array.from(new Set(list.filter((p) => p.province).map(bucket))).map((g) => (
                  <button key={g} onClick={() => choose(g)}>
                    {g}
                  </button>
                ))}
              </div>
              <p>海外及其他地区</p>
              <div className="rc-grid">
                {Array.from(new Set(list.filter((p) => !p.province).map(bucket))).map((g) => (
                  <button key={g} onClick={() => choose(g)}>
                    {g}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              {group && (
                <button className="rc-link" onClick={() => (city ? setCity('') : reset())}>
                  ‹ {group} {city}
                </button>
              )}
              {!loaded && <p>区县名录未载入，可先选择城市。</p>}
              {places.slice(0, count).map((p) => (
                <div key={p.id} className="rc-place">
                  <button onClick={() => (isHome ? selectHome(p) : selectHere(p))}>{placeLabel(p)}</button>
                  {p.level !== 'district' &&
                    p.province &&
                    list.some(
                      (d) => d.province === p.province && d.city === p.fullName && d.level === 'district',
                    ) && (
                      <button
                        onClick={() => {
                          choose(bucket(p));
                          query('');
                          setCity(p.fullName);
                        }}
                      >
                        区县 ›
                      </button>
                    )}
                </div>
              ))}
              {!places.length && <p>未找到地点，请试试其他名称。</p>}
              {places.length > count && (
                <button className="rc-link" onClick={() => more(count + 40)}>
                  显示更多
                </button>
              )}
            </>
          )}
        </>
      ) : (
        <>
          {hints.map((h) => (
            <p key={h.name}>{h.note}</p>
          ))}
          {!word && (
            <>
              <p>常用镇街</p>
              {grid(top)}
            </>
          )}
          {local.length > 0 && <p>{word ? '相关镇街 · 请点选确认' : '其余镇街'}</p>}
          {grid(word ? local : local.filter((t) => !top.includes(t)))}
          {word &&
            isHome &&
            local.flatMap((t) =>
              Array.from(
                new Set([
                  ...readings[t.id].keywords.filter((k) => k.endsWith('村')),
                  ...sharedNames
                    .filter(
                      (h) => h.places.length === 1 && h.places[0] === t.id && /村$|^西张圩$/.test(h.name),
                    )
                    .map((h) => h.name),
                  ...readings[t.id].keywords.filter((k) =>
                    [
                      '仲湾乡',
                      '阴平乡',
                      '太平乡',
                      '汉东乡',
                      '汉西乡',
                      '庸中乡',
                      '新河乡',
                      '十字镇',
                      '官田',
                      '阴平街',
                      '滥泥洪',
                      '太平集',
                      '陇西集',
                      '叶来圩',
                      '鸣九乡',
                      '半边店',
                      '钱家集',
                      '湖东口',
                    ].includes(k),
                  ),
                ]),
              )
                .filter((k) => k.includes(word))
                .map((v) => (
                  <button
                    className="rc-link"
                    key={t.id + v}
                    onClick={() => selectHome({ town: t, village: v })}
                  >
                    {v} · {t.name}
                  </button>
                )),
            )}
          {isHome && historic.length > 0 && (
            <>
              <p>旧乡旧镇 · 保留老地名</p>
              {historic.map((old) => (
                <div key={old.name}>
                  <button
                    className="rc-row"
                    onClick={() =>
                      old.kind === 'merge'
                        ? selectHome({ old, town: byId(old.successors[0])! })
                        : expand(old.name)
                    }
                  >
                    {old.name}
                    <span>
                      {old.year} 年 · {old.kind === 'merge' ? byId(old.successors[0])?.name : '涉及多个街道'}{' '}
                      ›
                    </span>
                  </button>
                  {oldId === old.name && (
                    <>
                      <p>{old.note}</p>
                      <button className="rc-link" onClick={() => selectHome({ old })}>
                        只保留老{old.name}
                      </button>
                      <div className="rc-grid">
                        {old.successors.map((id) => (
                          <button key={id} onClick={() => selectHome({ old, town: byId(id)! })}>
                            {byId(id)?.name}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
          {!local.length && !hints.length && (!isHome || !historic.length) && (
            <p>未找到对应地点，请试试简称。</p>
          )}
        </>
      )}
    </>
  );
}
