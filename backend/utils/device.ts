import { calculateMid, generateWebGLHash, getGuid, randomString } from '../api/src/util';

export const generateNewDevice = () => {
	const guid = getGuid();
	const device = {
		dev: randomString(10).toUpperCase(),
		guid,
		mac: '02:00:00:00:00:00',
		mid: calculateMid(guid),
		webgl: generateWebGLHash()
	}
	return device;
}