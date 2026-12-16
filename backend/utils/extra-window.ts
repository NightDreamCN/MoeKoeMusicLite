type ExtraWindowSize = { width: number, height: number };
type ExtraWindowPos = { x: number, y: number };

interface ExtraWindowOptions {
	title?: string;
	url?: string;
	borderless?: boolean;
	transparent?: boolean;
	/** inital size */
	size: ExtraWindowSize;
	minSize?: ExtraWindowSize;
	/** inital pos */
	pos?: ExtraWindowPos;
}

export class ExtraWindow {
	private id: string;
	private dataKey: string;
	private _window: TinyWindowHandle | null = null;

	constructor(id: string) {
		this.id = id;
		this.dataKey = `${id}-data`;
	}

	public async open(app: TinyApp, options?: ExtraWindowOptions) {
		if(this._window) return this._window.show({ activate: true });
		const screens = await app.screens();
		const external = screens.find((s) => !s.internal) ?? screens[0];
		const width = external.width * 0.7;
		const height = external.height * 0.7;
		if(options) {
			options.size = {
				width: options.size.width > external.width? width: options.size.width,
				height: options.size.height > external.width? width: options.size.width
			}
		}
		options = options ?? {
			size: { width, height }
		};
		const winData = await app.store.get(this.dataKey);
		if(!winData || !winData.size) await app.store.set(this.dataKey, options);
		else options = winData;
		app.win.open(this.id, {
			chrome: {
				frame: !options!.borderless,
				menu: false,
				panel: false,
				transparent: options!.transparent,
				windowControls: !options!.borderless
			},
			title: options!.title,
			page: options!.url,
			size: `${options!.size.width}x${options!.size.height}`,
			minSize: options!.minSize && `${options!.minSize.width}x${options!.minSize.height}`,
			...options!.pos
		});
		
		this._window = app.window(this.id);
	}

	public close() {
		if(!this._window) return;
		this._window.close();
		this._window = null;
	}

	public async toggle(app: TinyApp) {
		if(this._window) return this.close();
		else return await this.open(app);
	}

	public send(channel: string, data: any) {
		this._window?.push(channel, data);
	}

	public get isOpen(): boolean {
		return !!this._window;
	}
	
}