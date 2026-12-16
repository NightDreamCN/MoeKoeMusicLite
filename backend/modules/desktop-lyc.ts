import { ExtraWindow } from '../utils/extra-window';

const desktopLyc = new ExtraWindow('lyrics-win');

export const closeDesktopLyc = desktopLyc.close;

export const openDesktopLyc = async (app: TinyApp) => {
	const screens = await app.screens();
	const external = screens.find((s) => !s.internal) ?? screens[0];
	const width = external.width * 0.7;
	const pos = {
		x: Math.floor((external.width - width) / 2),
		y: external.height - 120,
	}
	await desktopLyc.open(app, {
		borderless: true,
		transparent: true,
		size: { width, height: 120 },
		pos,
		url: 'index.html#/lyrics',
		title: 'Desktop Lyrics'
	});
}

export const toggleDesktopLyc = (app: TinyApp) => {
	desktopLyc.toggle(app)?.then(() => app.store.get('settings').then(settings => {
		settings.desktopLyrics = desktopLyc.isOpen? 'on': 'off';
		app.store.set('settings', settings);
	}));
}

export const onLycData = (data: any) => {
	desktopLyc.send('lyrics-data', data);
}