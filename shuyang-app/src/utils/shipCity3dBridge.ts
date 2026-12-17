/**
 * 2D 工程与独立 3D 船城工程（shuyang-3d-app）的轻量桥接模块。
 * 保持 2D 工程零 Three.js 依赖与零 3D 模型资产包袱，仅保留轻量类型、地标 ID 映射与外部跳转函数。
 */

import { returnAddress } from './cityReturn';

export type AtmosphereMode = 'day' | 'dusk' | 'mist';

export type CityCameraPresetId =
  | 'overview'
  | 'southMoat'
  | 'yingxun'
  | 'chenghui'
  | 'xuanyi'
  | 'jukui'
  | 'yamen'
  | 'lyufu'
  | 'chengjia'
  | 'northWall'
  | 'streetPlan'
  | 'crossStreet'
  | 'streetWalk'
  | 'aerialTour';

export const SITE_ID_TO_3D_LANDMARK: Record<string, string> = {
  gate_yingxun: 'gate_yingxun',
  gate_jukui: 'gate_jukui',
  gate_chenghui: 'gate_chenghui',
  gate_xuanyi: 'gate_xuanyi',
  relic_xianshu: 'lm_yamen',
  relic_lyufu: 'lm_lyufu',
  relic_dachengdian: 'lm_wenmiao',
  relic_wenfengta: 'lm_wenfeng_pagoda',
  relic_chengbei: 'lm_north_garden',
  relic_wenfeng: 'gate_yingxun',
  relic_dongxing: 'gate_chenghui',
  relic_chengjia: 'lm_chengjia',
  relic_xiguan: 'gate_xuanyi',
  relic_silao: 'lm_cross_street',
  relic_chenghuangmiao: 'lm_chenghuang',
  relic_shejitan: 'lm_shejitan',
  relic_shanchuantan: 'lm_shanchuantan',
  relic_yilitan: 'lm_yilitan',
  relic_qingyuan: 'lm_qingyuan_temple',
  relic_guandi: 'lm_guandi_temple',
  relic_bala: 'lm_bala_temple',
};

export interface OpenExternalShipCity3DOptions {
  landmarkId?: string | null;
  presetId?: CityCameraPresetId | null;
  atmosphere?: AtmosphereMode | null;
}

/**
 * 跳转至融合部署或外部指定的 3D 船城项目。
 * 未配置 VITE_SHIP_CITY_3D_URL 时，默认使用单域名同源子路径 `/3d/`。
 */
export function openExternalShipCity3D(options: OpenExternalShipCity3DOptions = {}): void {
  if (typeof window === 'undefined') return;
  const configured = (import.meta.env.VITE_SHIP_CITY_3D_URL as string | undefined)?.trim();
  const baseTarget = configured || '/3d/';

  const targetUrl = new URL(baseTarget, window.location.origin);
  if (options.landmarkId) targetUrl.searchParams.set('landmark', options.landmarkId);
  if (options.presetId) targetUrl.searchParams.set('preset', options.presetId);
  if (options.atmosphere) targetUrl.searchParams.set('atmosphere', options.atmosphere);
  targetUrl.searchParams.set('returnUrl', returnAddress());
  window.location.assign(targetUrl.toString());
}
