import type { MoeKoeSettings } from '@latedream/moekoe-latelib-types';
import { api } from '../api/src';
import apiUtils from '../api/src/util';
import { env, setEnv } from '../api/src/util/env';
import { Buffer } from '../api/node_modules/buffer';
import { generateNewDevice } from '../utils/device';

const coventPath = (p: string) => p.split('?')[0].slice(1).replace(/\//g, '_');

const getParamsFromSearch = (path: string) => {
	const url = new URL(path, 'moekoe://parse');
	return url.search ? Object.fromEntries(url.searchParams.entries()) : {};
}

const parseCookieStr = (cookie?: string | Record<string, any> | null) => {
	if (!cookie) return {};
	if (typeof cookie !== 'string') return cookie;
	return apiUtils.cookieToJson(cookie);
}

type ApiPayload = {
	/** 认证 cookie */
	cookie?: Record<string, any> | string | null;
	/** api 请求体 */
	params?: Record<string, any> | null;
	/** 请求标头 */
	headers?: Record<string, string> | null;
}
type ApiFunc = (params?: any) => Promise<any>;
type ApiDevice = {
	dev: string;
	guid: string;
	mac: string;
	mid: string;
	webgl: string;
}

/** 创建 api 请求 */
export const createRequest = async (app: TinyApp, path: string, payload?: ApiPayload) => {
	const module: ApiFunc | undefined = api[coventPath(path)];

	if(!module) {
		return {
			status: 404,
			body: {
				data: null,
				status: 0,
				error_code: 0,
				error_msg: 'Not Found'
			},
			cookie: [],
			headers: {}
		}
	}

	const settings: MoeKoeSettings = await app.store.get('settings');
	let device: ApiDevice | undefined = await app.store.get('device');
	if(!device) device = generateNewDevice(), app.store.set('device', device);

	setEnv('platform', settings.dataSource === 'concept'? 'lite': '');

	const params: Record<string, any> = {
		...getParamsFromSearch(path),
		...payload?.params,
		cookie: {
			...device,
			// 部分接口必须调用 KUGOU_API_* 关键字
			// 所以保留以保证兼容性
			KUGOU_API_DEV: device.dev,
			KUGOU_API_GUID: device.guid,
			KUGOU_API_MAC: device.mac,
			KUGOU_API_MID: device.mid,
			KUGOU_API_PLATFORM: env.platform,
			KUGOU_API_WEBGL: device.webgl,
			...parseCookieStr(getParamsFromSearch(path)?.cookie),
			...parseCookieStr(payload?.cookie),
			...parseCookieStr(payload?.headers?.authorization || payload?.headers?.Authorization)
		}
	}
	if (params.data instanceof ArrayBuffer) {
		params.data = Buffer.from(params.data);
	} else if (ArrayBuffer.isView(params.data)) {
		// @ts-ignore
		params.data = Buffer.from(params.data.buffer, params.data.byteOffset, params.data.byteLength);
	}

	try {
		const result = await module(params);
		console.log('内置 API 输出: [OK]', path);
		return result;
	} catch (e) {
		console.error('内置 API 输出: [ERR]', path, e);
		return e;
	}
}