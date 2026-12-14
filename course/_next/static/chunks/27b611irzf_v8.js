(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,716332,a=>{"use strict";var b=a.i(195372),c=a.i(190072),d=a.i(843662);class e{constructor(a,b){this.uid=a,this.cid=a.match(/^(.*):f(\d+)$/)[1],this.name=b,this.timestamp=0,this.cpu=0,this.gpu=0,this.fps=0,this.children=[],this.parent=null}}class f extends e{constructor(a,b,c,d){let e=b.name;""===e&&(b.isScene?e="Scene":b.isQuadMesh&&(e="QuadMesh")),super(a,e),this.scene=b,this.camera=c,this.renderTarget=d,this.isRenderStats=!0}}class g extends e{constructor(a,b){super(a,b.name||(b.isComputeNode?"Compute":"Compute Group")),this.computeNode=b,this.isComputeStats=!0}}function h(a){return a.renders.length>0||a.computes.length>0}class i extends b.InspectorBase{constructor(){super(),this.currentFrame=null,this.currentContext=null,this.currentRender=null,this.currentCompute=null,this.currentNodes=null,this.lastFrame=null,this.frames=[],this.framesLib={},this.maxFrames=512,this._lastFinishTime=0,this._lastRenderedFinishTime=0,this._resolveTimestampPromise=null,this._rAFId=null,this.overdraw=!1,this._overdrawMaterial=null,this._renderingOverdraw=!1,this.isRendererInspector=!0}getParent(){return this.currentContext||this.getFrame()}begin(){super.begin(),this.currentFrame=this._createFrame(),this.currentContext=this.currentFrame,this.currentRender=null,this.currentCompute=null,this.currentNodes=[]}finish(){super.finish();let a=performance.now(),b=this.currentFrame;b.finishTime=a,h(b)?(b.deltaTime=a-(this._lastRenderedFinishTime>0?this._lastRenderedFinishTime:a),this._lastRenderedFinishTime=a):b.deltaTime=a-(this._lastFinishTime>0?this._lastFinishTime:a),this.addFrame(b),this.fps=this._getFPS(),this.lastFrame=b,this.currentFrame=null,this.currentContext=null,this.currentRender=null,this.currentCompute=null,this.currentNodes=null,this._lastFinishTime=a}_renderOverdraw(){let a=this.getPrimaryPass();if(null===a)return;let e=this.getRenderer();null===this._overdrawMaterial&&(this._overdrawMaterial=new d.LM({colorNode:(0,b.vec3)(.25),blending:c.tq,depthTest:!0,depthWrite:!0}));let{scene:f,camera:g}=a,h=b.RendererUtils.resetRendererAndSceneState(e,f);e.toneMapping=c.rK,e.outputColorSpace=c.Rg,f.overrideMaterial=this._overdrawMaterial,this._renderingOverdraw=!0,e.render(f,g),this._renderingOverdraw=!1,b.RendererUtils.restoreRendererAndSceneState(e,f,h)}_getFPS(){let a=0,b=0;for(let c=this.frames.length-1;c>=0;c--){let d=this.frames[c];if(!1!==h(d)&&(a++,(b+=d.deltaTime)>=1e3))break}return b>0?1e3*a/b:0}_createFrame(){return{frameId:this.nodeFrame.frameId,resolvedCompute:!1,resolvedRender:!1,deltaTime:0,startTime:performance.now(),finishTime:0,miscellaneous:0,children:[],renders:[],computes:[]}}getPrimaryPass(){let a=this.getFrame(),b=null;for(let c of a.renders)if(!0===c.scene.isScene){b=c;break}return b}getFrame(){return this.currentFrame||this.lastFrame}getFrameById(a){return this.framesLib[a]||null}updateTabs(){}resolveFrame(){}async resolveTimestamp(){return null!==this._resolveTimestampPromise||(this._resolveTimestampPromise=new Promise(a=>{this._rAFId=requestAnimationFrame(async()=>{this._rAFId=null;let b=this.getRenderer();if(null===b){this._resolveTimestampPromise=null,a();return}if(b.backend.hasTimestamp){if(await b.resolveTimestampsAsync(c.RG.COMPUTE),await b.resolveTimestampsAsync(c.RG.RENDER),b!==this.getRenderer()){this._resolveTimestampPromise=null,a();return}let d=b.backend.getTimestampFrames(c.RG.COMPUTE),e=b.backend.getTimestampFrames(c.RG.RENDER);for(let a of[...new Set([...d,...e])]){let c=this.getFrameById(a);if(null!==c){if(!1===c.resolvedCompute)if(c.computes.length>0){if(d.includes(a)){for(let a of c.computes)b.backend.hasTimestampQuery(a.uid)?a.gpu=b.backend.getTimestamp(a.uid):(a.gpu=0,a.gpuNotAvailable=!0);c.resolvedCompute=!0}}else c.resolvedCompute=!0;if(!1===c.resolvedRender)if(c.renders.length>0){if(e.includes(a)){for(let a of c.renders)b.backend.hasTimestampQuery(a.uid)?a.gpu=b.backend.getTimestamp(a.uid):(a.gpu=0,a.gpuNotAvailable=!0);c.resolvedRender=!0}}else c.resolvedRender=!0;!0===c.resolvedCompute&&!0===c.resolvedRender&&this.resolveFrame(c)}}}else for(let a of this.frames)if((!0!==a.resolvedCompute||!0!==a.resolvedRender)&&null!==this.getFrameById(a.frameId-1)){if(!1===a.resolvedCompute){for(let b of a.computes)b.gpu=0,b.gpuNotAvailable=!0;a.resolvedCompute=!0}if(!1===a.resolvedRender){for(let b of a.renders)b.gpu=0,b.gpuNotAvailable=!0;a.resolvedRender=!0}!0===a.resolvedCompute&&!0===a.resolvedRender&&this.resolveFrame(a)}this._resolveTimestampPromise=null,a()})})),this._resolveTimestampPromise}get isAvailable(){return null!==this.getRenderer()}addFrame(a){if(this.frames.length>=this.maxFrames){let a=this.frames.shift();delete this.framesLib[a.frameId]}this.frames.push(a),this.framesLib[a.frameId]=a,this.isAvailable&&(this.updateTabs(),this.resolveTimestamp())}inspect(a){if(!1===this.enabled)return;let b=this.currentNodes;null!==b?b.push(a):(0,c.DM)('RendererInspector: Unable to inspect node outside of frame scope. Use "renderer.setAnimationLoop()".')}beginCompute(a,b){let c=this.getFrame();if(!c)return;let d=new g(a,b);d.timestamp=performance.now(),d.parent=this.getParent(),c.computes.push(d),d.parent.children.push(d),this.currentCompute=d,this.currentContext=d}finishCompute(){if(!this.getFrame())return;let a=this.currentCompute;a.cpu=performance.now()-a.timestamp,this.currentContext=a.parent,this.currentCompute=a.parent&&a.parent.isComputeStats?a.parent:null}beginRender(a,b,c,d){let e=this.getFrame();if(!e)return;let g=new f(a,b,c,d);g.timestamp=performance.now(),g.parent=this.getParent(),e.renders.push(g),g.parent.children.push(g),this.currentRender=g,this.currentContext=g}finishRender(){let a=this.getFrame();if(!a)return;let b=this.currentRender;b.cpu=performance.now()-b.timestamp,this.currentContext=b.parent,this.currentRender=b.parent&&b.parent.isRenderStats?b.parent:null,!0===this.overdraw&&!1===this._renderingOverdraw&&b.parent===a&&null===this.getRenderer().getRenderTarget()&&this._renderOverdraw()}dispose(){null!==this._rAFId&&(cancelAnimationFrame(this._rAFId),this._rAFId=null),this._resolveTimestampPromise=null,null!==this._overdrawMaterial&&(this._overdrawMaterial.dispose(),this._overdrawMaterial=null),super.dispose()}}var j=c;class k{static init(a,b=null){let c=`
@scope (.three-inspector) {

	:scope {
		--profiler-background: #1e1e24f5;
		--profiler-header-background: #2a2a33aa;
		--profiler-header: #2a2a33;
		--profiler-border: #4a4a5a;
		--text-primary: #e0e0e0;
		--text-secondary: #9a9aab;
		--color-accent: #00aaff;
		--color-green: #4caf50;
		--color-yellow: #ffc107;
		--color-red: #f44336;
		--color-fps: rgb(63, 81, 181);
		--color-call: rgba(255, 185, 34, 1);
		--font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
		--font-mono: 'Courier New', Courier, monospace;

		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 1000;
		overflow: hidden;
		color-scheme: dark;
	}

	:scope * {
		pointer-events: auto;
	}

	.profiler-panel, .profiler-toggle, .detached-tab-panel,
	.profiler-panel *, .profiler-toggle *, .detached-tab-panel * {
		text-transform: initial;
		line-height: normal;
		box-sizing: border-box;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
		-webkit-tap-highlight-color: transparent;
	}

	.profiler-toggle {
		position: absolute;
		top: 15px;
		right: 15px;
		background-color: rgba(30, 30, 36, 0.85);
		border: 1px solid #4a4a5a54;
		border-radius: 12px 6px 6px 12px;
		color: var(--text-primary);
		cursor: pointer;
		z-index: 1002;
		transition: all 0.2s ease-in-out;
		/*font-size: 14px;*/
		font-size: 15px;
		backdrop-filter: blur(8px);
		box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
		display: flex;
		align-items: stretch;
		padding: 0;
		overflow: hidden;
		font-family: var(--font-family);
	}

	.profiler-toggle-graph {
		position: absolute;
		bottom: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		pointer-events: none;
		background: transparent;
		border: none;
		border-radius: inherit;
		opacity: 0.5;
	}

	.profiler-toggle.toggle-left {
		right: auto;
		left: 15px;
		border-radius: 6px 12px 12px 6px;
		flex-direction: row-reverse;
	}

	.profiler-toggle.toggle-left .builtin-tabs-container {
		border-right: none;
		border-left: 1px solid #262636;
	}

	.profiler-toggle:hover {
		border-color: var(--color-accent);
	}

	.profiler-toggle.panel-open .toggle-icon {
		background-color: rgba(0, 170, 255, 0.2);
		color: var(--color-accent);
	}

	.toggle-icon {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		font-size: 20px;
		transition: background-color 0.2s;
	}

	.console-badge-container {
		position: absolute;
		top: 2px;
		right: 2px;
		display: flex;
		gap: 2px;
		pointer-events: none;
	}

	.console-badge,
	.tab-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 14px;
		height: 14px;
		padding: 0 4px;
		border-radius: 7px;
		font-size: 9px;
		font-weight: bold;
		color: #ffffff;
		line-height: 1;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
		border: 1px solid rgba(0, 0, 0, 0.2);
	}

	.tab-badge-container {
		position: absolute;
		top: 1px;
		right: 3px;
		display: flex;
		gap: 2px;
		pointer-events: none;
	}

	.console-badge.error,
	.tab-badge.error {
		background-color: var(--color-red);
	}

	.console-badge.warn,
	.tab-badge.warn {
		background-color: var(--color-yellow);
		color: #111111;
	}

	.profiler-toggle:hover .toggle-icon {
		background-color: rgba(255, 255, 255, 0.05);
	}

	.profiler-toggle.panel-open:hover .toggle-icon {
		background-color: rgba(0, 170, 255, 0.3);
	}

	.toggle-separator {
		width: 1px;
		background-color: var(--profiler-border);
	}

	.toggle-text {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: baseline;
		padding: 8px 14px;
		min-width: 80px;
		justify-content: right;
	}

	.toggle-text .fps-label {
		font-size: 0.7em;
		margin-left: 10px;
		color: #999;
	}

	.builtin-tabs-container {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: stretch;
		gap: 0;
		border-right: 1px solid #262636;
		order: -1;
	}

	.builtin-tab-btn {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		cursor: pointer;
		padding: 8px 14px;
		font-family: var(--font-family);
		font-size: 13px;
		font-weight: 600;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		min-width: 32px;
		position: relative;
	}

	.builtin-tab-btn svg {
		width: 20px;
		height: 20px;
		stroke: currentColor;
	}

	.builtin-tab-btn:hover {
		background-color: rgba(255, 255, 255, 0.08);
		color: var(--color-accent);
	}

	.builtin-tab-btn:active {
		background-color: rgba(255, 255, 255, 0.12);
	}

	.builtin-tab-btn.active {
		background-color: rgba(0, 170, 255, 0.2);
		color: var(--color-accent);
	}

	.builtin-tab-btn.active:hover {
		background-color: rgba(0, 170, 255, 0.3);
	}

	.profiler-mini-panel {
		position: absolute;
		top: 60px;
		right: 15px;
		background-color: rgba(30, 30, 36, 0.85);
		border: 1px solid #4a4a5a54;
		border-radius: 8px;
		color: var(--text-primary);
		z-index: 9999;
		backdrop-filter: blur(8px);
		box-shadow: 0 6px 24px rgba(0, 0, 0, 0.5);
		font-family: var(--font-family);
		font-size: 11px;
		width: 350px;
		max-width: calc(100vw - 30px);
		min-width: 170px;
		max-height: calc(100vh - 100px);
		overflow-y: auto;
		overflow-x: hidden;
		display: none;
		opacity: 0;
		transform: translateY(-10px) scale(0.98);
		transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1), 
					transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
	}

	.profiler-mini-panel.toggle-left {
		right: auto;
		left: 15px;
	}

	.profiler-mini-panel.visible {
		display: block;
		opacity: 1;
		transform: translateY(0) scale(1);
	}

	.profiler-toggle.toggle-bottom {
		top: auto;
		bottom: 15px;
	}

	.profiler-mini-panel.toggle-bottom {
		top: auto;
		bottom: 60px;
	}

	.profiler-mini-panel::-webkit-scrollbar {
		width: 6px;
	}

	.profiler-mini-panel::-webkit-scrollbar-track {
		background: transparent;
	}

	.profiler-mini-panel::-webkit-scrollbar-thumb {
		background: rgba(255, 255, 255, 0.15);
		border-radius: 3px;
		transition: background 0.2s;
	}

	.profiler-mini-panel::-webkit-scrollbar-thumb:hover {
		background: rgba(255, 255, 255, 0.25);
	}

	.mini-panel-content {
		padding: 0;
		font-size: 11px;
		line-height: 1.5;
		font-family: var(--font-mono);
		letter-spacing: 0.3px;
		user-select: none;
		-webkit-user-select: none;
	}

	.mini-panel-content .profiler-content {
		display: block !important;
		background: transparent;
	}

	.mini-panel-content .list-scroll-wrapper {
		max-height: calc(100vh - 120px);
		overflow-y: auto;
		overflow-x: hidden;
		width: 100%;
	}

	.mini-panel-content .list-scroll-wrapper::-webkit-scrollbar {
		width: 4px;
	}

	.mini-panel-content .list-scroll-wrapper::-webkit-scrollbar-track {
		background: transparent;
	}

	.mini-panel-content .list-scroll-wrapper::-webkit-scrollbar-thumb {
		background: rgba(255, 255, 255, 0.1);
		border-radius: 2px;
	}

	.mini-panel-content .list-scroll-wrapper::-webkit-scrollbar-thumb:hover {
		background: rgba(255, 255, 255, 0.2);
	}

	.mini-panel-content .parameters {
		background: transparent;
		border: none;
		box-shadow: none;
		padding: 4px;
	}

	@media screen and (max-width: 340px) {

		.mini-panel-content .parameters {
			min-width: 0 !important;
		}

	}

	.mini-panel-content .list-container.parameters {
		padding: 2px 6px 0px 6px !important;
	}

	.mini-panel-content .list-header {
		display: none;
		padding: 2px 4px;
		font-size: 11px;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.mini-panel-content .list-item {
		border-bottom: 1px solid rgba(74, 74, 90, 0.2);
		transition: background-color 0.15s;
	}

	.mini-panel-content .list-item:last-child {
		border-bottom: none;
	}

	.mini-panel-content .list-item:hover {
		background-color: rgba(255, 255, 255, 0.04);
	}

	.mini-panel-content .list-item.actionable:hover {
		background-color: rgba(255, 255, 255, 0.06);
		cursor: pointer;
	}

	.info-icon {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background-color: rgba(255, 255, 255, 0.1);
		color: var(--text-secondary);
		font-size: 10px;
		font-style: italic;
		margin-left: 6px;
		cursor: help;
		position: relative;
		vertical-align: middle;
		top: -1px;
	}

	.info-icon.active {
		background-color: var(--color-accent);
		color: white;
	}

	@media (hover: hover) {
		.info-icon:hover {
			background-color: var(--color-accent);
			color: white;
		}
	}

	.info-tooltip {
		position: fixed;
		transform: translate(-50%, -100%);
		background-color: rgba(30, 30, 36, 0.95);
		border: 1px solid var(--profiler-border);
		border-radius: 6px;
		padding: 10px 14px;
		color: var(--text-primary);
		font-size: 12px;
		width: max-content;
		max-width: 250px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
		opacity: 0;
		visibility: hidden;
		transition: opacity 0.2s, visibility 0.2s;
		z-index: 999999;
		font-style: normal;
		font-family: var(--font-family);
		text-align: left;
		white-space: normal;
	}

	.info-tooltip h3 {
		margin: 0 0 6px 0;
		font-size: 13px;
		color: var(--color-accent);
	}

	.info-tooltip strong {
		font-weight: 600;
		color: white;
	}

	/* Style adjustments for lil-gui look */
	.mini-panel-content .item-row {
		padding: 3px 8px;
		min-height: 24px;
	}

	.mini-panel-content .list-item-row {
		padding: 1px 4px;
		gap: 8px;
		min-height: 21px;
		align-items: center;
	}

	.mini-panel-content input[type="checkbox"] {
		width: 12px;
		height: 12px;
	}

	.mini-panel-content input[type="range"] {
		height: 18px;
	}

	.mini-panel-content .value-number input,
	.mini-panel-content .value-slider input {
		background-color: rgba(0, 0, 0, 0.3);
		border: 1px solid rgba(74, 74, 90, 0.5);
		font-size: 10px;
	}

	.mini-panel-content .value-number input:focus,
	.mini-panel-content .value-slider input:focus {
		border-color: var(--color-accent);
	}

	.mini-panel-content .value-slider {
		gap: 6px;
	}

	/* Compact nested items */
	.mini-panel-content .list-item .list-item {
		margin-left: 8px;
	}

	.mini-panel-content .list-item .list-item .item-row,
	.mini-panel-content .list-item .list-item .list-item-row {
		padding: 2px 6px;
		min-height: 22px;
	}

	/* Compact collapsible headers */
	.mini-panel-content .collapsible .item-row,
	.mini-panel-content .list-item-row.collapsible {
		padding: 2px 8px;
		font-weight: 600;
		min-height: 16px;
		display: flex;
		align-items: center;
		line-height: 1;
	}

	.mini-panel-content .collapsible-icon {
		font-size: 10px;
		width: 14px;
		height: 14px;
	}

	.mini-panel-content .param-control input[type="range"] {
		height: 12px;
		margin-top: 1px;
		padding-top: 5px;
		user-select: none;
		-webkit-user-select: none;
		outline: none;
	}

	.mini-panel-content .param-control input[type="range"]::-webkit-slider-thumb {
		width: 14px;
		height: 14px;
		margin-top: -5px;
		user-select: none;
		-webkit-user-select: none;
	}

	.mini-panel-content .param-control input[type="range"]::-moz-range-thumb {
		width: 14px;
		height: 14px;
		user-select: none;
		-moz-user-select: none;
	}

	.mini-panel-content .list-children-container {
		padding-left: 0;
	}

	.mini-panel-content .param-control input[type="number"] {
		flex-basis: 60px !important;
	}

	.mini-panel-content .param-control {
		align-items: center;
	}

	.mini-panel-content .param-control select {
		font-size: 11px;
	}

	.mini-panel-content .list-item-wrapper {
		margin-top: 0;
		margin-bottom: 0;
	}

	.profiler-panel {
		position: absolute;
		z-index: 1001 !important;
		bottom: 0;
		left: 0;
		right: 0;
		height: 350px;
		background-color: var(--profiler-background);
		backdrop-filter: blur(8px);
		border-top: 2px solid var(--profiler-border);
		color: var(--text-primary);
		display: flex;
		flex-direction: column;
		z-index: 1000;
		/*box-shadow: 0 -5px 25px rgba(0, 0, 0, 0.5);*/
		transform: translateY(100%);
		transition: transform 0.35s cubic-bezier(0.25, 0.46, 0.45, 0.94), height 0.3s ease-out, width 0.3s ease-out;
		font-family: var(--font-mono);
	}

	.profiler-panel.resizing,
	.profiler-panel.dragging {
		transition: none;
	}

	.profiler-panel.visible {
		transform: translateY(0);
	}

	.profiler-panel.maximized {
		height: 100%;
		z-index: 10000 !important;
	}

	/* Position-specific styles */
	.profiler-panel.position-top {
		bottom: auto;
		top: 0;
		border-top: none;
		border-bottom: 2px solid var(--profiler-border);
		transform: translateY(-100%);
	}

	.profiler-panel.position-top.visible {
		transform: translateY(0);
	}

	.profiler-panel.position-bottom {
		/* Default position - already defined above */
	}

	.profiler-panel.position-left {
		top: 0;
		bottom: 0;
		left: 0;
		right: auto;
		width: 350px;
		height: 100%;
		border-top: none;
		border-right: 2px solid var(--profiler-border);
		transform: translateX(-100%);
	}

	.profiler-panel.position-left.visible {
		transform: translateX(0);
	}

	.profiler-panel.position-right {
		top: 0;
		bottom: 0;
		left: auto;
		right: 0;
		width: 350px;
		height: 100%;
		border-top: none;
		border-left: 2px solid var(--profiler-border);
		transform: translateX(100%);
	}

	.profiler-panel.position-right.visible {
		transform: translateX(0);
	}

	.profiler-panel.position-floating {
		border: 2px solid var(--profiler-border);
		border-radius: 8px;
		box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
		transform: none !important;
		overflow: hidden;
	}

	.profiler-panel.position-floating.visible {
		transform: none !important;
	}

	.profiler-panel.position-floating .profiler-header {
		border-radius: 6px 6px 0 0;
	}

	.profiler-panel.position-floating .panel-resizer {
		bottom: 0;
		right: 0;
		top: auto;
		left: auto;
		width: 16px;
		height: 16px;
		cursor: nwse-resize;
		border-radius: 0 0 6px 0;
	}

	.profiler-panel.position-floating .panel-resizer::after {
		content: '';
		position: absolute;
		right: 2px;
		bottom: 2px;
		width: 10px;
		height: 10px;
		background: linear-gradient(135deg, transparent 0%, transparent 45%, var(--profiler-border) 45%, var(--profiler-border) 55%, transparent 55%);
	}


	.panel-resizer {
		position: absolute;
		top: -2px;
		left: 0;
		width: 100%;
		height: 5px;
		cursor: ns-resize;
		z-index: 1001;
		touch-action: none;
	}

	.profiler-panel.position-top .panel-resizer {
		top: auto;
		bottom: -2px;
	}

	.profiler-panel.position-left .panel-resizer {
		top: 0;
		left: auto;
		right: -2px;
		width: 5px;
		height: 100%;
		cursor: ew-resize;
	}

	.profiler-panel.position-right .panel-resizer {
		top: 0;
		left: -2px;
		right: auto;
		width: 5px;
		height: 100%;
		cursor: ew-resize;
	}

	.profiler-header {
		display: flex;
		background-color: var(--profiler-header-background);
		border-bottom: 1px solid var(--profiler-border);
		flex-shrink: 0;
		justify-content: space-between;
		align-items: stretch;

		overflow-x: auto;
		overflow-y: hidden;
		width: calc(100% - 120px);
		height: 32px;
		user-select: none;
		-webkit-user-select: none;
	}

	.profiler-panel.has-horizontal-scroll .profiler-header {
		height: 38px;
	}

	/* Adjust header width based on panel position */
	.profiler-panel.position-right .profiler-header,
	.profiler-panel.position-left .profiler-header {
		width: calc(100% - 120px);
	}

	.profiler-panel.position-bottom .profiler-header,
	.profiler-panel.position-top .profiler-header {
		width: calc(100% - 120px);
	}

	/* Adjust header width when position toggle button is hidden (mobile) */
	.profiler-panel.hide-position-toggle .profiler-header {
		width: calc(100% - 80px);
	}

	/* Adjust header width when maximized (floating position toggle button is hidden) */
	.profiler-panel.maximized .profiler-header {
		width: calc(100% - 80px);
	}

	/* ===== RULES FOR WHEN THERE ARE NO TABS ===== */

	/* Horizontal mode (bottom/top) without tabs */
	.profiler-panel.position-bottom.no-tabs:not(.maximized),
	.profiler-panel.position-top.no-tabs:not(.maximized) {
		height: 32px !important;
		min-height: 32px !important;
	}

	.profiler-panel.position-bottom.no-tabs .profiler-header,
	.profiler-panel.position-top.no-tabs .profiler-header {
		width: 100%;
		height: 32px;
		border-bottom: none;
	}

	.profiler-panel.position-bottom.no-tabs .profiler-content-wrapper,
	.profiler-panel.position-top.no-tabs .profiler-content-wrapper {
		display: none;
	}

	.profiler-panel.position-bottom.no-tabs .panel-resizer,
	.profiler-panel.position-top.no-tabs .panel-resizer {
		display: none;
	}

	/* Vertical mode (right/left) without tabs */
	.profiler-panel.position-right.no-tabs:not(.maximized),
	.profiler-panel.position-left.no-tabs:not(.maximized) {
		width: 40px !important;
		min-width: 40px !important;
	}

	/* Vertical layout for header when no tabs */
	.profiler-panel.position-right.no-tabs .profiler-header,
	.profiler-panel.position-left.no-tabs .profiler-header {
		width: 100%;
		flex-direction: column;
		height: 100%;
		border-bottom: none;
	}

	/* Vertical layout for controls when no tabs */
	.profiler-panel.position-right.no-tabs .profiler-controls,
	.profiler-panel.position-left.no-tabs .profiler-controls {
		position: static;
		flex-direction: column-reverse;
		justify-content: flex-end;
		width: 100%;
		height: 100%;
		border-bottom: none;
		border-left: none;
		background: transparent;
	}

	.profiler-panel.position-right.no-tabs .profiler-controls button,
	.profiler-panel.position-left.no-tabs .profiler-controls button {
		width: 100%;
		height: 40px;
		border-left: none;
		border-top: none;
		border-bottom: 1px solid var(--profiler-border);
	}

	.profiler-panel.position-right.no-tabs .profiler-content-wrapper,
	.profiler-panel.position-left.no-tabs .profiler-content-wrapper {
		display: none;
	}

	.profiler-panel.position-right.no-tabs .profiler-tabs,
	.profiler-panel.position-left.no-tabs .profiler-tabs {
		display: none;
		padding-left: 2px;
	}

	.profiler-panel.position-right.no-tabs .panel-resizer,
	.profiler-panel.position-left.no-tabs .panel-resizer {
		display: none;
	}

	/* Hide position toggle on mobile without tabs */
	.profiler-panel.hide-position-toggle.position-right.no-tabs:not(.maximized),
	.profiler-panel.hide-position-toggle.position-left.no-tabs:not(.maximized) {
		width: 40px !important;
		min-width: 40px !important;
	}

	/* Hide drag indicator on mobile devices */
	.profiler-panel.is-mobile .tab-btn.active::before {
		display: none;
	}

	.profiler-header::-webkit-scrollbar,
	.profiler-tabs::-webkit-scrollbar,
	.profiler-content::-webkit-scrollbar,
	.detached-tab-content::-webkit-scrollbar,
	.console-log::-webkit-scrollbar,
	.timelineTrack::-webkit-scrollbar,
	.list-scroll-wrapper::-webkit-scrollbar {
		width: 4px;
		height: 4px;
	}

	.profiler-header::-webkit-scrollbar-track,
	.profiler-tabs::-webkit-scrollbar-track,
	.profiler-content::-webkit-scrollbar-track,
	.detached-tab-content::-webkit-scrollbar-track,
	.console-log::-webkit-scrollbar-track,
	.timelineTrack::-webkit-scrollbar-track,
	.list-scroll-wrapper::-webkit-scrollbar-track {
		background: transparent;
	}

	.profiler-header::-webkit-scrollbar-thumb,
	.profiler-tabs::-webkit-scrollbar-thumb,
	.profiler-content::-webkit-scrollbar-thumb,
	.detached-tab-content::-webkit-scrollbar-thumb,
	.console-log::-webkit-scrollbar-thumb,
	.timelineTrack::-webkit-scrollbar-thumb,
	.list-scroll-wrapper::-webkit-scrollbar-thumb {
		background-color: rgba(255, 255, 255, 0.15);
		border-radius: 2px;
	}

	.profiler-header::-webkit-scrollbar-thumb:hover,
	.profiler-tabs::-webkit-scrollbar-thumb:hover,
	.profiler-content::-webkit-scrollbar-thumb:hover,
	.detached-tab-content::-webkit-scrollbar-thumb:hover,
	.console-log::-webkit-scrollbar-thumb:hover,
	.timelineTrack::-webkit-scrollbar-thumb:hover,
	.list-scroll-wrapper::-webkit-scrollbar-thumb:hover {
		background-color: rgba(255, 255, 255, 0.3);
	}

	.profiler-header::-webkit-scrollbar-corner,
	.profiler-tabs::-webkit-scrollbar-corner,
	.profiler-content::-webkit-scrollbar-corner,
	.detached-tab-content::-webkit-scrollbar-corner,
	.console-log::-webkit-scrollbar-corner,
	.timelineTrack::-webkit-scrollbar-corner,
	.list-scroll-wrapper::-webkit-scrollbar-corner {
		background: transparent;
	}

	.profiler-header,
	.profiler-tabs,
	.profiler-content,
	.detached-tab-content,
	.console-log,
	.timelineTrack,
	.list-scroll-wrapper {
		scrollbar-width: thin;
		scrollbar-color: rgba(255, 255, 255, 0.15) transparent;
	}

	.profiler-panel.dragging .profiler-header {
		cursor: grabbing !important;
	}

	.profiler-panel.dragging {
		opacity: 0.8;
	}

	.profiler-tabs {
		display: flex;
		cursor: grab;
		position: relative;
		margin-left: 2px;
	}

	.profiler-tabs:active {
		cursor: grabbing;
	}


	.profiler-controls {
		display: flex;
		position: absolute;
		right: 0;
		top: 0;
		height: 32px;
		background: var(--profiler-header-background);
		border-bottom: 1px solid var(--profiler-border);
	}

	.profiler-panel.has-horizontal-scroll .profiler-controls {
		height: 38px;
	}

	.tab-btn {
		position: relative;
		background: transparent;
		border: none;
		/*border-right: 1px solid var(--profiler-border);*/
		color: var(--text-secondary);
		padding: 0 15px 2px 15px;
		height: 100%;
		box-sizing: border-box;
		cursor: default;
		display: flex;
		align-items: center;
		font-family: var(--font-family);
		font-weight: 600;
		font-size: 13px;
		user-select: none;
		transition: opacity 0.2s, transform 0.2s;
		touch-action: pan-x;
		white-space: nowrap;
	}

	.tab-btn.active {
		border-bottom: 2px solid var(--color-accent);
		color: white;
	}

	.tab-btn.active::before {
		content: '';
		position: absolute;
		left: 2px;
		top: 50%;
		transform: translateY(-50%);
		width: 8px;
		height: 14px;
		background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg width='8' height='14' viewBox='0 0 8 14' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='2' cy='3' r='1' fill='%234a4a5a'/%3E%3Ccircle cx='2' cy='7' r='1' fill='%234a4a5a'/%3E%3Ccircle cx='2' cy='11' r='1' fill='%234a4a5a'/%3E%3Ccircle cx='6' cy='3' r='1' fill='%234a4a5a'/%3E%3Ccircle cx='6' cy='7' r='1' fill='%234a4a5a'/%3E%3Ccircle cx='6' cy='11' r='1' fill='%234a4a5a'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: center;
		opacity: 0.6;
	}

	.tab-btn.no-detach.active::before {
		display: none;
	}

	.floating-btn,
	.maximize-btn,
	.hide-panel-btn {
		background: transparent;
		border: none;
		border-left: 1px solid var(--profiler-border);
		color: var(--text-secondary);
		width: 40px;
		height: 100%;
		cursor: pointer;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	/* Disable transitions in vertical mode to avoid broken animations */
	.profiler-panel.position-right .floating-btn,
	.profiler-panel.position-right .maximize-btn,
	.profiler-panel.position-right .hide-panel-btn,
	.profiler-panel.position-left .floating-btn,
	.profiler-panel.position-left .maximize-btn,
	.profiler-panel.position-left .hide-panel-btn {
		transition: background-color 0.2s, color 0.2s;
	}

	.floating-btn:hover,
	.maximize-btn:hover,
	.hide-panel-btn:hover {
		background-color: rgba(255, 255, 255, 0.1);
		color: var(--text-primary);
	}

	/* Hide maximize button when there are no tabs */
	.profiler-panel.position-right.no-tabs .maximize-btn,
	.profiler-panel.position-left.no-tabs .maximize-btn,
	.profiler-panel.position-bottom.no-tabs .maximize-btn,
	.profiler-panel.position-top.no-tabs .maximize-btn {
		display: none !important;
	}

	/* Hide floating button when maximized */
	.profiler-panel.maximized .floating-btn {
		display: none !important;
	}

	.profiler-content-wrapper {
		flex-grow: 1;
		overflow: hidden;
		position: relative;
	}

	.profiler-content {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		overflow-y: auto;
		font-size: 13px;
		visibility: hidden;
		opacity: 0;
		transition: opacity 0.2s, visibility 0.2s;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		user-select: none;
		-webkit-user-select: none;
	}

	.profiler-content.active {
		visibility: visible;
		opacity: 1;
	}

	.profiler-content {
		overflow: auto; /* make sure scrollbars can appear */
	}


	.list-item-row {
		display: grid;
		grid-template-columns: var(--list-grid-template, none);
		align-items: center;
		padding: 4px 8px;
		border-radius: 3px;
		transition: background-color 0.2s;
		gap: 10px;
		border-bottom: none;
		user-select: none;
		-webkit-user-select: none;
	}

	.parameters .list-item-row {
		min-height: 23px;
	}

	.mini-panel-content .parameters .list-item-row {
		min-height: 21px;
	}

	.list-item-wrapper {
		margin-top: 2px;
		margin-bottom: 2px;
		user-select: none;
		-webkit-user-select: none;
	}

	.list-item-wrapper:has(> .list-item-row .graph-container) {
		margin-left: -1.5em;
	}

	.list-item-wrapper:first-child {
		/*margin-top: 0;*/
	}

	.list-item-wrapper:not(.header-wrapper):nth-child(odd) > .list-item-row {
		background-color: rgba(0,0,0,0.1);
	}

	.list-item-wrapper.header-wrapper>.list-item-row {
		color: var(--color-accent);
		background-color: rgba(0, 170, 255, 0.1);
	}

	.list-item-wrapper.header-wrapper>.list-item-row>.list-item-cell:first-child {
		font-weight: 600;
	}

	.list-item-row.collapsible,
	.list-item-row.actionable {
		cursor: pointer;
	}

	.list-item-row.collapsible {
		background-color: rgba(0, 170, 255, 0.15) !important;
		min-height: 23px;
	}

	.list-item-row.collapsible.alert,
	.list-item-row.alert {
		background-color: rgba(244, 67, 54, 0.1) !important;
	}

	@media (hover: hover) {

		.list-item-row:hover:not(.collapsible):not(.no-hover),
		.list-item-row:hover:not(.no-hover),
		.list-item-row.actionable:hover,
		.list-item-row.collapsible.actionable:hover {
			background-color: rgba(255, 255, 255, 0.05) !important;
		}

		.list-item-row.collapsible:hover {
			background-color: rgba(0, 170, 255, 0.25) !important;
		}

	}

	.list-item-cell {
		white-space: pre;
		display: flex;
		align-items: center;
		user-select: none;
		-webkit-user-select: none;
	}

	.list-item-cell:not(:first-child) {
		justify-content: flex-end;
		font-weight: 600;
	}

	.list-header {
		display: grid;
		grid-template-columns: var(--list-grid-template, none);
		align-items: center;
		padding: 4px 8px;
		font-weight: 600;
		color: var(--text-secondary);
		padding-bottom: 6px;
		border-bottom: 1px solid var(--profiler-border);
		margin-bottom: 5px;
		gap: 10px;
		user-select: none;
		-webkit-user-select: none;
	}

	.list-item-wrapper.section-start {
		margin-top: 5px;
		margin-bottom: 5px;
	}

	.list-header .list-header-cell:not(:first-child) {
		text-align: right;
	}

	.list-children-container {
		padding-left: 1.5em;
		overflow: hidden;
		transition: max-height 0.1s ease-out;
		margin-top: 2px;
	}

	.list-children-container.closed {
		max-height: 0;
		display: none !important;
	}

	.item-toggler {
		display: inline-block;
		margin-right: 0.8em;
		text-align: left;
	}

	.list-item-row.open .item-toggler::before {
		content: '-';
	}

	.list-item-row:not(.open) .item-toggler::before {
		content: '+';
	}

	.list-item-cell .value.good {
		color: var(--color-green);
	}

	.list-item-cell .value.warn {
		color: var(--color-yellow);
	}

	.list-item-cell .value.bad {
		color: var(--color-red);
	}

	.list-scroll-wrapper {
		width: max-content;
		min-width: 100%;
		display: flex;
		flex-direction: column;
		min-height: 100%;
	}

	.list-container.parameters .list-item-row:not(.collapsible) {
	}

	.graph-container {
		width: 100%;
		box-sizing: border-box;
		padding: 8px 0;
		position: relative;
	}

	.graph-svg, .graph-canvas {
		width: 0;
		min-width: 100%;
		height: 80px;
		background-color: var(--profiler-header);
		border: 1px solid var(--profiler-border);
		border-radius: 4px;
		display: block;
	}

	.graph-path {
		stroke-width: 2;
		fill-opacity: 0.4;
	}

	.console-buttons-group {
		display: flex;
		gap: 20px;
	}

	.console-filter-input {
		background-color: var(--profiler-background);
		border: 1px solid var(--profiler-border);
		color: var(--text-primary);
		border-radius: 4px;
		padding: 4px 10px 2px 10px;
		font-family: var(--font-mono);
		flex-grow: 1;
		max-width: 300px;
		border-radius: 15px;
	}

	.console-filter-input:focus {
		outline: none;
		border-color: var(--text-secondary);
	}

	.console-copy-button {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		cursor: pointer;
		padding: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 4px;
		transition: color 0.2s, background-color 0.2s;
	}

	.console-copy-button:hover {
		color: var(--text-primary);
		background-color: var(--profiler-hover);
	}

	.console-copy-button.copied {
		color: var(--color-green);
	}

	.console-log {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 10px;
		overflow-y: auto;
		flex-grow: 1;
		user-select: text;
		-webkit-user-select: text;
	}

	.log-message {
		display: flex;
		align-items: flex-start;
		gap: 6px;
		padding: 3px 5px;
		border-radius: 3px;
		line-height: 1.5 !important;
	}

	.log-count-badge {
		display: inline-block;
		text-align: center;
		min-width: 14px;
		height: 14px;
		border-radius: 7px;
		padding: 0 3px;
		font-size: 9px;
		font-weight: bold;
		line-height: 14px;
		box-sizing: border-box;
		margin-top: 0;
		flex-shrink: 0;
	}

	.log-icon {
		display: inline-block;
		text-align: center;
		width: 14px;
		height: 14px;
		font-size: 11px;
		line-height: 14px;
		margin-top: 0;
		flex-shrink: 0;
	}

	.log-body {
		flex-grow: 1;
		white-space: pre-wrap;
		word-break: break-all;
	}

	.log-message.info .log-count-badge {
		background-color: rgba(255, 255, 255, 0.12);
		border: 1px solid rgba(255, 255, 255, 0.2);
		color: var(--text-secondary);
	}

	.log-message.warn .log-count-badge {
		background-color: rgba(255, 193, 7, 0.18);
		border: 1px solid rgba(255, 193, 7, 0.35);
		color: var(--color-yellow);
	}

	.log-message.error .log-count-badge {
		background-color: rgba(244, 67, 54, 0.18);
		border: 1px solid rgba(244, 67, 54, 0.35);
		color: #ff8a80;
	}

	.log-message.hidden {
		display: none;
	}

	.log-message.info {
		color: var(--text-primary);
	}

	.log-message.warn {
		color: var(--color-yellow);
	}

	.log-message.error {
		color: #f9dedc;
		background-color: rgba(244, 67, 54, 0.1);
	}

	.log-prefix {
		color: var(--text-secondary);
		margin-right: 8px;
	}

	.log-code {
		background-color: rgba(255, 255, 255, 0.1);
		border-radius: 3px;
		padding: 1px 4px;
	}

	.thumbnail-container {
		display: flex;
		align-items: center;
	}

	.thumbnail-svg {
		width: 40px;
		height: 22.5px;
		flex-shrink: 0;
		margin-right: 8px;
	}

	.param-control {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 10px;
		width: 100%;
	}

	.param-control input,
	.param-control select,
	.param-control button {
		background-color: var(--profiler-background);
		border: 1px solid var(--profiler-border);
		color: var(--text-primary);
		border-radius: 4px;
		padding: 4px 6px;
		padding-bottom: 2px;
		font-family: var(--font-mono);
		width: 100%;
		box-sizing: border-box;
		color-scheme: dark;
	}

	.param-control input:focus {
		outline: none;
		border-color: var(--color-accent);
	}

	.param-control select {
		padding-top: 3px;
		padding-bottom: 1px;
	}

	.param-control input[type="number"] {
		cursor: ns-resize;
	}

	.param-control input[type="color"] {
		padding: 2px;
	}

	.param-control button {
		cursor: pointer;
		transition: background-color 0.2s;
	}

	.param-control button:hover {
		background-color: var(--profiler-header);
	}

	.param-control-vector {
		display: flex;
		gap: 5px;
	}

	.custom-checkbox {
		display: inline-flex;
		align-items: center;
		cursor: pointer;
		gap: 8px;
		will-change: transform;
		font-size: 12px;
	}

	.custom-checkbox input {
		display: none;
	}

	.custom-checkbox .checkmark {
		width: 14px;
		height: 14px;
		border: 1px solid var(--color-accent);
		border-radius: 3px;
		display: inline-flex;
		justify-content: center;
		align-items: center;
		transition: background-color 0.2s, border-color 0.2s;
	}

	.custom-checkbox .checkbox-text {
		font-size: 12px;
		margin-top: 1px;
		color: inherit;
	}

	.custom-checkbox .checkmark::after {
		content: '';
		width: 6px;
		height: 6px;
		background-color: var(--color-accent);
		border-radius: 1px;
		display: block;
		transform: scale(0);
		transition: transform 0.2s;
	}

	.list-container .custom-checkbox .checkmark {
		width: 13px;
		height: 13px;
	}

	.list-container .custom-checkbox .checkmark::after {
		width: 7px;
		height: 7px;
	}

	.custom-checkbox input:checked+.checkmark {
		border-color: var(--color-accent);
	}

	.custom-checkbox input:checked+.checkmark::after {
		transform: scale(1);
	}

	.param-control input[type="range"] {
		-webkit-appearance: none;
		appearance: none;
		width: 100%;
		height: 16px;
		background: var(--profiler-header);
		border-radius: 5px;
		border: 1px solid var(--profiler-border);
		outline: none;
		padding: 0px;
		padding-top: 8px;
	}

	.param-control input[type="range"]::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		width: 18px;
		height: 18px;
		background: var(--profiler-background);
		border: 1px solid var(--color-accent);
		border-radius: 3px;
		cursor: pointer;
		margin-top: -8px;
	}

	.param-control input[type="range"]::-moz-range-thumb {
		width: 18px;
		height: 18px;
		background: var(--profiler-background);
		border: 2px solid var(--color-accent);
		border-radius: 3px;
		cursor: pointer;
	}

	.param-control input[type="range"]::-moz-range-track {
		width: 100%;
		height: 16px;
		background: var(--profiler-header);
		border-radius: 5px;
		border: 1px solid var(--profiler-border);
	}

	/* Override .param-control styles for mini-panel-content */
	.mini-panel-content input,
	.mini-panel-content select,
	.mini-panel-content button {
		padding: 2px 4px;
		height: 21px;
		line-height: 1.4;
		padding-top: 4px;
	}

	.mini-panel-content .param-control input,
	.mini-panel-content .param-control select,
	.mini-panel-content .param-control button {
		background-color: #1e1e24c2;
		line-height: 1.0;
	}

	.mini-panel-content .param-control select {
		padding: 2px 2px;
		padding-top: 3px;
	}

	.mini-panel-content .param-control input[type="number"]::-webkit-outer-spin-button,
	.mini-panel-content .param-control input[type="number"]::-webkit-inner-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}

	.mini-panel-content .param-control input[type="number"] {
		-moz-appearance: textfield;
	}

	.mini-panel-content .list-item-cell span {
		position: relative;
		top: 1px;
		margin-left: 2px;
	}

	.list-container.parameters .list-item-cell:first-child .value {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.list-container.parameters .list-item-cell:first-child .value:has(> .info-icon) {
		position: relative;
		padding-right: 20px;
	}

	.list-container.parameters .list-item-cell:first-child .value > .info-icon {
		position: absolute;
		top: calc(50% - 8px);
		right: 0;
	}

	.mini-panel-content .custom-checkbox .checkmark {
		width: 11px;
		height: 11px;
		margin-bottom: 2px;
		will-change: transform;
	}

	.mini-panel-content .list-container.parameters .list-item-row:not(.collapsible) {
		margin-bottom: 2px;
	}

	.mini-panel-content .list-container.parameters .list-item-wrapper:has(> .list-children-container.closed) + .list-item-wrapper {
		margin-top: 2px;
	}

	.mini-panel-content .list-container.parameters .list-children-container > .list-item-wrapper:first-child:has(> .list-item-row:not(.collapsible)) {
		margin-top: 2px;
	}

	.mini-panel-content .list-container.parameters .list-children-container > .list-item-wrapper:last-child:has(> .list-item-row:not(.collapsible)) {
		margin-bottom: 4px;
	}

	@media screen and (max-width: 450px) and (orientation: portrait) {

		.console-filter-input {
			max-width: 100px;
		}

	}

	/* Touch device optimizations */
	@media (hover: none) and (pointer: coarse) {

		.panel-resizer {
			top: -10px !important;
			height: 20px !important;
		}

		.profiler-panel.position-top .panel-resizer {
			top: auto !important;
			bottom: -10px !important;
			height: 20px !important;
		}

		.profiler-panel.position-left .panel-resizer {
			right: -10px !important;
			width: 20px !important;
			height: 100% !important;
		}

		.profiler-panel.position-right .panel-resizer {
			left: -10px !important;
			width: 20px !important;
			height: 100% !important;
		}

		.detached-tab-resizer-top,
		.detached-tab-resizer-bottom {
			height: 10px !important;
		}

		.detached-tab-resizer-left,
		.detached-tab-resizer-right {
			width: 10px !important;
		}

	}

	.drag-preview-indicator {
		position: absolute;
		background-color: rgba(0, 170, 255, 0.2);
		border: 2px dashed var(--color-accent);
		z-index: 999;
		pointer-events: none;
		transition: all 0.2s ease-out;
	}

	/* Detached Tab Windows */
	.detached-tab-panel {
		position: absolute;
		width: 500px;
		height: 400px;
		background: var(--profiler-background);
		border: 1px solid var(--profiler-border);
		border-radius: 8px;
		box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
		z-index: 1002;
		display: flex;
		flex-direction: column;
		backdrop-filter: blur(10px);
		overflow: hidden;
		opacity: 1;
		visibility: visible;
		transition: opacity 0.2s, visibility 0.2s;
		font-family: var(--font-mono);
		font-size: 13px;
	}


	.detached-tab-header {
		background: var(--profiler-header-background);
		padding: 0 3px 0 10px;
		font-family: var(--font-family);
		font-size: 13px;
		color: var(--text-primary);
		font-weight: 600;
		display: flex;
		justify-content: space-between;
		align-items: center;
		border-bottom: 1px solid var(--profiler-border);
		cursor: grab;
		user-select: none;
		height: 32px;
		flex-shrink: 0;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
		touch-action: none;
	}

	.detached-tab-header:active {
		cursor: grabbing;
	}

	.detached-header-controls {
		display: flex;
		gap: 5px;
	}

	.detached-reattach-btn {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		font-family: var(--font-family);
		font-size: 18px;
		line-height: 1;
		cursor: pointer;
		padding: 4px 8px;
		border-radius: 4px;
		transition: all 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	.detached-reattach-btn:hover {
		background: rgba(0, 170, 255, 0.2);
		color: var(--color-accent);
	}

	.detached-tab-content {
		flex: 1;
		overflow: hidden;
		position: relative;
		background: var(--profiler-background);
	}


	.detached-tab-content .profiler-content {
		display: flex !important;
		flex-direction: column !important;
		height: 100%;
		visibility: visible !important;
		opacity: 1 !important;
		position: relative !important;
	}

	.detached-tab-content .profiler-content > * {
		font-family: var(--font-mono);
		color: var(--text-primary);
	}

	.detached-tab-resizer {
		position: absolute;
		bottom: 0;
		right: 0;
		width: 20px;
		height: 20px;
		cursor: nwse-resize;
		z-index: 10;
		touch-action: none;
	}

	.detached-tab-resizer::after {
		content: '';
		position: absolute;
		bottom: 2px;
		right: 2px;
		width: 12px;
		height: 12px;
		border-right: 2px solid var(--profiler-border);
		border-bottom: 2px solid var(--profiler-border);
		border-bottom-right-radius: 6px;
		opacity: 0.5;
	}

	.detached-tab-resizer:hover::after {
		opacity: 1;
		border-color: var(--color-accent);
	}

	/* Edge resizers */
	.detached-tab-resizer-top {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 5px;
		cursor: ns-resize;
		z-index: 10;
		touch-action: none;
	}

	.detached-tab-resizer-right {
		position: absolute;
		top: 0;
		right: 0;
		bottom: 0;
		width: 5px;
		cursor: ew-resize;
		z-index: 10;
		touch-action: none;
	}

	.detached-tab-resizer-bottom {
		position: absolute;
		bottom: 0;
		left: 0;
		right: 0;
		height: 5px;
		cursor: ns-resize;
		z-index: 10;
		touch-action: none;
	}

	.detached-tab-resizer-left {
		position: absolute;
		top: 0;
		left: 0;
		bottom: 0;
		width: 5px;
		cursor: ew-resize;
		z-index: 10;
		touch-action: none;
	}

	/* Input number spin buttons - hide arrows */
	/* Chrome, Safari, Edge, Opera */
	.profiler-panel input[type="number"]::-webkit-outer-spin-button,
	.profiler-panel input[type="number"]::-webkit-inner-spin-button,
	.detached-tab-content input[type="number"]::-webkit-outer-spin-button,
	.detached-tab-content input[type="number"]::-webkit-inner-spin-button {
		-webkit-appearance: none;
		margin: 0;
	}

	/* Firefox */
	.profiler-panel input[type="number"],
	.detached-tab-content input[type="number"] {
		-moz-appearance: textfield;
	}

	.panel-action-btn {
		background: transparent;
		color: var(--text-primary);
		border: 1px solid var(--profiler-border);
		border-radius: 4px;
		padding: 6px 12px;
		cursor: pointer;
		font-family: var(--font-family);
		font-size: 12px;
		transition: background-color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.panel-action-btn:hover {
		background-color: rgba(255, 255, 255, 0.05);
	}

	.node-canvas-wrapper {
		touch-action: none;
	}

	.node-canvas-wrapper .node-canvas-detach-btn {
		position: absolute;
		top: 5px;
		right: 5px;
		background: rgba(30, 30, 36, 0.85);
		border: 1px solid var(--profiler-border);
		color: var(--text-primary);
		border-radius: 4px;
		padding: 4px;
		cursor: pointer;
		opacity: 1;
		transition: background-color 0.2s, border-color 0.2s, color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 10;
	}

	.node-canvas-wrapper .node-canvas-detach-btn:hover {
		background-color: var(--color-accent);
		border-color: var(--color-accent);
		color: white;
	}

	.node-canvas-wrapper .node-canvas-fullscreen-btn {
		position: absolute;
		bottom: 5px;
		right: 5px;
		background: rgba(30, 30, 36, 0.85);
		border: 1px solid var(--profiler-border);
		color: var(--text-primary);
		border-radius: 4px;
		padding: 4px;
		cursor: pointer;
		opacity: 1;
		transition: background-color 0.2s, border-color 0.2s, color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 10;
	}

	.node-canvas-wrapper .node-canvas-fullscreen-btn:hover {
		background-color: var(--color-accent);
		border-color: var(--color-accent);
		color: white;
	}

	.profiler-panel.maximized .node-canvas-fullscreen-btn {
		display: none;
	}

	.toolbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: 32px;
		padding: 4px 6px;
		border-bottom: 1px solid var(--profiler-border);
		background: var(--profiler-header-background);
		flex-shrink: 0;
		box-sizing: border-box;
		gap: 16px;
	}

	.toolbar span {
		color: var(--text-secondary);
		font-size: 12px;
		font-weight: 600;
	}

	.toolbar .custom-checkbox .checkmark {
		width: 12px;
		height: 12px;
		border-radius: 4px;
	}

	.viewer-content .toolbar {
		justify-content: flex-end;
	}

	.viewer-back-btn {
		background: transparent;
		border: none;
		color: var(--text-secondary);
		cursor: pointer;
		font-size: 16px;
		line-height: 1;
		padding: 4px 8px;
		border-radius: 4px;
		margin-right: auto;
		transition: color 0.2s, background-color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.viewer-back-btn:hover {
		color: var(--text-primary);
		background-color: rgba(255, 255, 255, 0.05);
	}

	select {
		color-scheme: dark;
	}

	select option,
	option {
		background-color: #1e1e24;
		color: var(--text-primary);
	}

	.select {
		background: var(--profiler-background);
		border: 1px solid var(--profiler-border);
		color: var(--text-primary);
		border-radius: 4px;
		padding: 4px 16px 2px 6px;
		font-family: var(--font-mono);
		font-size: 12px;
		outline: none;
		cursor: pointer;
		color-scheme: dark;
		appearance: none;
		-webkit-appearance: none;
		-moz-appearance: none;
		background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23e0e0e0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 5px center;
		background-size: 10px;
	}

	.select:focus {
		border-color: var(--color-accent);
	}

	.full-viewer-container {
		display: none;
		flex-grow: 1;
		width: 100%;
		height: 100%;
		overflow: hidden;
		position: relative;
		touch-action: none;
	}

	.node-canvas-wrapper .node-canvas-split-btn {
		position: absolute;
		top: 5px;
		left: 5px;
		background: rgba(30, 30, 36, 0.85);
		border: 1px solid var(--profiler-border);
		color: var(--text-primary);
		border-radius: 4px;
		padding: 4px;
		cursor: pointer;
		opacity: 1;
		transition: background-color 0.2s, border-color 0.2s, color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 10;
	}

	.node-canvas-wrapper .node-canvas-split-btn:hover {
		background-color: var(--color-accent);
		border-color: var(--color-accent);
		color: white;
	}

	.node-canvas-wrapper .node-canvas-split-btn.active,
	.node-canvas-wrapper .node-canvas-fullscreen-btn.active {
		background-color: var(--color-accent) !important;
		border-color: var(--color-accent) !important;
		color: white !important;
	}

	.split-screen-overlay {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		pointer-events: none !important;
		z-index: 999;
		touch-action: none;
		overflow: hidden;
	}

	.split-screen-line {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 1px;
		left: 50%;
		background-color: transparent;
		/*background-color: rgba(255, 255, 255, 0.25);
		box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.15);*/
		cursor: ew-resize;
		pointer-events: auto !important;
		z-index: 10;
		touch-action: none;
		transition: background-color 0.15s ease-out;
	}

	.split-screen-line:hover,
	.split-screen-line:active,
	.split-screen-line.active {
		background-color: var(--color-accent);
	}

	.split-screen-line::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: -12px;
		width: 25px;
		background: transparent;
		cursor: ew-resize;
	}

	/* Grid Mode styles for List component */
	.list-scroll-wrapper:has(> .list-container.grid-mode) {
		width: 100% !important;
	}

	.list-container.grid-mode {
		min-width: 0 !important;
		width: 100% !important;
		box-sizing: border-box;
	}

	.list-container.grid-mode .list-header {
		display: none !important;
	}

	.list-container.grid-mode .list-children-container {
		display: flex;
		flex-wrap: wrap;
		gap: 15px;
		padding-left: 0 !important;
		margin-top: 10px;
		margin-bottom: 15px;
		width: 100%;
		box-sizing: border-box;
	}

	.list-container.grid-mode .list-children-container > .list-item-wrapper {
		display: inline-block;
		width: 160px;
		margin: 0;
	}

	.list-container.grid-mode .list-children-container > .list-item-wrapper > .list-item-row {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-start;
		/*background-color: var(--profiler-header);
		border: 1px solid var(--profiler-border);*/
		border-radius: 6px;
		padding: 8px;
		gap: 8px;
		width: 100%;
		box-sizing: border-box;
		grid-template-columns: none !important;
	}

	.list-container.grid-mode .list-children-container > .list-item-wrapper > .list-item-row > .list-item-cell:first-child {
		width: 140px;
		height: 140px;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
	}

	.list-container.grid-mode .list-children-container > .list-item-wrapper > .list-item-row > .list-item-cell:not(:first-child) {
		width: 100%;
		text-align: center !important;
		font-size: 11px;
		font-weight: 500;
		color: var(--text-primary);
		white-space: normal;
		word-break: break-all;
		justify-content: center !important;
	}

	/* Timeline Info & Details */
	.timeline-detail-block {
		font-size: 11px;
		margin-left: 8px;
		color: var(--text-secondary);
		opacity: 1;
	}

	.timeline-detail-key,
	.timeline-detail-sep,
	.timeline-call-count {
		opacity: 0.5;
	}

	.timeline-detail-value {
		color: var(--text-secondary);
		opacity: 1;
	}

	.timeline-info-group {
		display: inline-flex;
		align-items: center;
		margin-left: 12px;
		flex-shrink: 0;
	}

	.timeline-info-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		margin-right: 6px;
		flex-shrink: 0;
	}

	.timeline-info-dot.fps {
		background-color: var(--color-fps);
	}

	.timeline-info-dot.call {
		background-color: var(--color-call);
	}

	.timeline-info-dot.red {
		background-color: var(--color-red);
	}

}
`,d=document.createElement("style");b&&(d.nonce=b),d.textContent=c,a.appendChild(d)}}class l{constructor(a=512){this.maxPoints=a,this.lines={},this.limit=0,this.limitIndex=0,this.domElement=document.createElement("canvas"),this.domElement.setAttribute("class","graph-canvas"),this.ctx=this.domElement.getContext("2d"),this.width=0,this.height=0,this.devicePixelRatio=window.devicePixelRatio||1}resize(a,b){this.width=a,this.height=b,this.devicePixelRatio=window.devicePixelRatio||1,this.domElement.width=a*this.devicePixelRatio,this.domElement.height=b*this.devicePixelRatio,this.draw()}addLine(a,b){this.lines[a]={color:b,resolved:null,points:[]}}addPoint(a,b){let c=this.lines[a];c&&(c.points.push(b),c.points.length>this.maxPoints&&c.points.shift(),b>this.limit&&(this.limit=b,this.limitIndex=0))}resetLimit(){this.limit=0,this.limitIndex=0}update(){let a=this.domElement.clientWidth,b=this.domElement.clientHeight;0!==a&&0!==b&&(a!==this.width||b!==this.height?this.resize(a,b):this.draw(),this.limitIndex++>this.maxPoints&&this.resetLimit())}draw(){let a=this.ctx,b=this.devicePixelRatio,c=this.width,d=this.height;if(a.clearRect(0,0,c*b,d*b),0===c||0===d)return;a.save(),a.scale(b,b);let e=c/(this.maxPoints-1);for(let b in this.lines){let f=this.lines[b];if(0===f.points.length)continue;f.resolved||(f.resolved=this._resolveColor(f.color));let g=f.resolved,h=g?g.color:"#ffffff",i=c-(f.points.length-1)*e,j=h;if(d>0){let b=a.createLinearGradient(0,0,0,d);b.addColorStop(0,h),b.addColorStop(1,g&&g.transparent||"rgba(0,0,0,0)"),j=b}a.fillStyle=j,a.globalAlpha=.4,a.beginPath(),a.moveTo(i,d);for(let b=0;b<f.points.length;b++){let c=i+b*e,g=0===this.limit?d:d-f.points[b]/this.limit*d;a.lineTo(c,g)}a.lineTo(i+(f.points.length-1)*e,d),a.closePath(),a.fill(),a.strokeStyle=h,a.lineWidth=2,a.globalAlpha=1,a.beginPath();for(let b=0;b<f.points.length;b++){let c=i+b*e,g=0===this.limit?d:d-f.points[b]/this.limit*d;0===b?a.moveTo(c,g):a.lineTo(c,g)}a.stroke()}a.restore()}_resolveColor(a){let b=a;if(a.startsWith("var(")){let c=a.slice(4,-1).trim();if(!(b=getComputedStyle(this.domElement).getPropertyValue(c).trim()))return null}let c="rgba(0,0,0,0)";if(b.startsWith("#"))c=b.substring(0,7)+"00";else if(b.startsWith("rgb")){let a=b.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*[\d.]+)?\)$/);a&&(c=`rgba(${a[1]}, ${a[2]}, ${a[3]}, 0)`)}return{color:b,transparent:c}}dispose(){}}let m="threejs-inspector";function n(a){if("u"<typeof localStorage)return{};let b=JSON.parse(localStorage.getItem(m)||"{}");return b.version!==c.Tu||b.settings&&"url"===b.settings.storage&&b.settings.url!==location.href?(localStorage.removeItem(m),{}):b[a]||{}}function o(a,b){if("u"<typeof localStorage)return;let d=JSON.parse(localStorage.getItem(m)||"{}");null===b?delete d[a]:d[a]=b,d.settings=d.settings||{},d.settings.url=d.settings.url||location.href,d.settings.storage=d.settings.storage||"url",d.version=c.Tu,localStorage.setItem(m,JSON.stringify(d))}class p extends j.q7{constructor(a,b={}){super(),this.inspector=a,this.nonce=b.nonce??a?.nonce??null,this.tabs={},this.activeTabId=null,this.isResizing=!1,this.lastHeightBottom=350,this.lastWidthRight=450,this.position="bottom",this.detachedWindows=[],this.maxZIndex=1002,this.nextTabOriginalIndex=0,this.horizontalAlign="right",this.verticalAlign="top",this.setupShell(),this.setupResizing(),k.init(this.domElement,this.nonce),this.updateWidgetPosition(),this.setupWindowResizeListener(),this.setupOrientationListener(),this.checkHeaderScroll(),this.panel.addEventListener("transitionend",a=>{a.target===this.panel&&("width"===a.propertyName||"height"===a.propertyName||"transform"===a.propertyName)&&this.checkHeaderScroll()})}getSize(){return!1===this.panel.classList.contains("visible")||this.panel.classList.contains("no-tabs")?{width:0,height:0}:"right"===this.position?{width:this.panel.offsetWidth,height:0}:{width:0,height:this.panel.offsetHeight}}get isMobile(){return this.detectMobile()}get isSmallScreen(){return window.innerWidth<=768}detectMobile(){let a=navigator.userAgent||navigator.vendor||window.opera,b=/android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(a),c="ontouchstart"in window||navigator.maxTouchPoints>0;return b||c&&this.isSmallScreen}setupOrientationListener(){let a=()=>{if(!this.isMobile)return;let a=window.innerWidth>window.innerHeight?"right":"bottom";this.position!==a&&this.setPosition(a)};a(),window.addEventListener("orientationchange",a),window.addEventListener("resize",a)}setupWindowResizeListener(){let a=()=>{this.detachedWindows.forEach(a=>{this.constrainWindowToBounds(a.panel)})},b=()=>{if(this.panel.classList.contains("maximized"))return;let a=window.innerWidth,b=window.innerHeight;if("bottom"===this.position){let a=this.panel.offsetHeight,c=b-50;a>c&&(this.panel.style.height=`${c}px`,this.lastHeightBottom=c)}else if("right"===this.position){let b=this.panel.offsetWidth,c=a-50;b>c&&(this.panel.style.width=`${c}px`,this.lastWidthRight=c)}};window.addEventListener("resize",()=>{this.isSmallScreen?(this.floatingBtn.style.display="none",this.panel.classList.add("hide-position-toggle")):(this.floatingBtn.style.display="",this.panel.classList.remove("hide-position-toggle")),this.isMobile?this.panel.classList.add("is-mobile"):this.panel.classList.remove("is-mobile"),a(),b(),this.checkHeaderScroll(),this.notifyLayoutChange()})}constrainWindowToBounds(a){let b=window.innerWidth,c=window.innerHeight,d=a.offsetWidth,e=a.offsetHeight,f=parseFloat(a.style.left)||a.offsetLeft||0,g=parseFloat(a.style.top)||a.offsetTop||0,h=d/2,i=e/2;f+d>b+h&&(f=b+h-d),f<-h&&(f=-h),g+e>c+i&&(g=c+i-e),g<-i&&(g=-i),a.style.left=`${f}px`,a.style.top=`${g}px`}setupShell(){this.domElement=document.createElement("div"),this.domElement.classList.add("three-inspector"),this.domElement.addEventListener("keydown",a=>a.stopPropagation()),this.domElement.addEventListener("keyup",a=>a.stopPropagation()),this.toggleButton=document.createElement("button"),this.toggleButton.classList.add("profiler-toggle"),this.toggleButton.innerHTML=`
<span class="builtin-tabs-container"></span>
<span class="toggle-text">
	<span class="fps-counter">-</span>
	<span class="fps-label">FPS</span>
</span>
<span class="toggle-icon">
	<svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-device-ipad-horizontal-search"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M11.5 20h-6.5a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v5.5" /><path d="M9 17h2" /><path d="M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /><path d="M20.2 20.2l1.8 1.8" /></svg>
	<span class="console-badge-container">
		<span class="console-badge error">0</span>
		<span class="console-badge warn">0</span>
	</span>
</span>
`,this.toggleButton.onclick=()=>this.togglePanel(),this.toggleButton.querySelector(".console-badge.error").style.display="none",this.toggleButton.querySelector(".console-badge.warn").style.display="none",this.builtinTabsContainer=this.toggleButton.querySelector(".builtin-tabs-container"),this.miniPanel=document.createElement("div"),this.miniPanel.classList.add("profiler-mini-panel"),this.miniPanel.className="profiler-mini-panel",this.panel=document.createElement("div"),this.panel.classList.add("profiler-panel");let a=document.createElement("div");a.className="profiler-header",a.addEventListener("wheel",b=>{0!==b.deltaY&&(b.preventDefault(),a.scrollLeft+=.25*b.deltaY)},{passive:!1}),this.tabsContainer=document.createElement("div"),this.tabsContainer.className="profiler-tabs";let b=document.createElement("div");b.className="profiler-controls",this.floatingBtn=document.createElement("button"),this.floatingBtn.classList.add("floating-btn"),this.floatingBtn.title="Switch to Right Side",this.floatingBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="15" y1="3" x2="15" y2="21"></line></svg>',this.floatingBtn.onclick=()=>this.togglePosition(),this.isSmallScreen&&(this.floatingBtn.style.display="none",this.panel.classList.add("hide-position-toggle")),this.isMobile&&this.panel.classList.add("is-mobile"),this.maximizeBtn=document.createElement("button"),this.maximizeBtn.classList.add("maximize-btn"),this.maximizeBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',this.maximizeBtn.onclick=()=>this.toggleMaximize();let c=document.createElement("button");c.classList.add("hide-panel-btn"),c.textContent="-",c.onclick=()=>this.togglePanel(),b.append(this.floatingBtn,this.maximizeBtn,c),a.append(this.tabsContainer,b),this.contentWrapper=document.createElement("div"),this.contentWrapper.className="profiler-content-wrapper";let d=document.createElement("div");d.className="panel-resizer",this.panel.append(d,a,this.contentWrapper),this.domElement.append(this.toggleButton,this.miniPanel,this.panel),this.panel.classList.add(`position-${this.position}`),"right"===this.position&&(this.toggleButton.classList.add("position-right"),this.miniPanel.classList.add("position-right")),this.toggleGraph=new l(80),this.toggleGraph.addLine("fps","#4c4c6bff"),this.toggleGraph.domElement.className="profiler-toggle-graph",this.toggleButton.appendChild(this.toggleGraph.domElement)}setupResizing(){let a=this.panel.querySelector(".panel-resizer"),b=b=>{this.isResizing=!0,this.panel.classList.add("resizing"),a.setPointerCapture(b.pointerId);let c=b.clientX,d=b.clientY,e=this.panel.offsetHeight,f=this.panel.offsetWidth,g=a=>{if(!this.isResizing)return;a.preventDefault();let b=a.clientX,g=a.clientY;if("bottom"===this.position){let a=e-(g-d);a>100&&a<window.innerHeight-50&&(this.panel.style.height=`${a}px`)}else if("right"===this.position){let a=f-(b-c);a>200&&a<window.innerWidth-50&&(this.panel.style.width=`${a}px`)}this.dispatchEvent({type:"resize"}),this.checkHeaderScroll()},h=()=>{this.isResizing=!1,this.panel.classList.remove("resizing"),a.removeEventListener("pointermove",g),a.removeEventListener("pointerup",h),a.removeEventListener("pointercancel",h),this.panel.classList.contains("maximized")||("bottom"===this.position?this.lastHeightBottom=this.panel.offsetHeight:"right"===this.position&&(this.lastWidthRight=this.panel.offsetWidth),this.saveLayout())};a.addEventListener("pointermove",g),a.addEventListener("pointerup",h),a.addEventListener("pointercancel",h)};a.addEventListener("pointerdown",b)}toggleMaximize(){this.panel.classList.contains("maximized")?(this.panel.classList.remove("maximized"),this.domElement.classList.remove("maximized"),"bottom"===this.position?(this.panel.style.height=`${this.lastHeightBottom}px`,this.panel.style.width="100%"):"right"===this.position&&(this.panel.style.height="100%",this.panel.style.width=`${this.lastWidthRight}px`),this.maximizeBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>'):("bottom"===this.position?this.lastHeightBottom=this.panel.offsetHeight:"right"===this.position&&(this.lastWidthRight=this.panel.offsetWidth),this.panel.classList.add("maximized"),this.domElement.classList.add("maximized"),"bottom"===this.position?(this.panel.style.height="100%",this.panel.style.width="100%"):"right"===this.position&&(this.panel.style.height="100%",this.panel.style.width="100%"),this.maximizeBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>'),this.updateWidgetPosition(),this.dispatchEvent({type:"resize"})}hide(){this.miniPanel.classList.remove("visible"),this.miniPanel.querySelectorAll(".mini-panel-content").forEach(a=>{a.style.display="none"}),this.builtinTabsContainer.querySelectorAll(".builtin-tab-btn").forEach(a=>{a.classList.remove("active")})}show(a){if(this.hide(),a.builtinButton.classList.add("active"),!a.miniContent.firstChild)for(;a.content.firstChild;)a.miniContent.appendChild(a.content.firstChild);a.miniContent.style.display="block",this.miniPanel.classList.add("visible")}addTab(a){this.tabs[a.id]=a,a.originalIndex=this.nextTabOriginalIndex++,!1===a.allowDetach&&a.button.classList.add("no-detach"),a.onVisibilityChange=()=>this.updatePanelSize(),this.setupTabDragAndDrop(a),a.builtin||this.tabsContainer.appendChild(a.button),this.contentWrapper.appendChild(a.content),a.isVisible||(a.button.style.display="none",a.content.style.display="none"),a.builtin&&this.addBuiltinTab(a),a.profiler=this,this.updatePanelSize(),this.activeTabId&&a.id===this.activeTabId&&this.setActiveTab(a.id)}addBuiltinTab(a){let b=document.createElement("button");b.className="builtin-tab-btn",a.icon?b.innerHTML=a.icon:b.textContent=a.button.textContent.charAt(0).toUpperCase(),b.title=a.button.textContent;let c=document.createElement("div");c.className="mini-panel-content",c.style.display="none",a.builtinButton=b,a.miniContent=c,this.miniPanel.appendChild(c),b.onclick=b=>{b.stopPropagation(),"none"!==c.style.display&&c.children.length>0?this.hide():this.show(a)},this.builtinTabsContainer.appendChild(b),a.builtinButton=b,a.miniContent=c,!a.isVisible&&(b.style.display="none",c.style.display="none",Array.from(this.builtinTabsContainer.querySelectorAll(".builtin-tab-btn")).some(a=>"none"!==a.style.display)||(this.builtinTabsContainer.style.display="none"))}removeTab(a){if(a&&void 0!==this.tabs[a.id]){if(delete this.tabs[a.id],a.isDetached&&a.detachedWindow){a.detachedWindow.panel&&a.detachedWindow.panel.parentNode&&a.detachedWindow.panel.parentNode.removeChild(a.detachedWindow.panel);let b=this.detachedWindows.indexOf(a.detachedWindow);-1!==b&&this.detachedWindows.splice(b,1)}if(a.builtin?(a.builtinButton&&a.builtinButton.parentNode&&a.builtinButton.parentNode.removeChild(a.builtinButton),a.miniContent&&a.miniContent.parentNode&&a.miniContent.parentNode.removeChild(a.miniContent),Array.from(this.builtinTabsContainer.querySelectorAll(".builtin-tab-btn")).some(a=>"none"!==a.style.display)||(this.builtinTabsContainer.style.display="none")):a.button&&a.button.parentNode&&a.button.parentNode.removeChild(a.button),a.content&&a.content.parentNode&&a.content.parentNode.removeChild(a.content),this.activeTabId===a.id){this.activeTabId=null;let a=Object.values(this.tabs).filter(a=>!a.isDetached&&a.isVisible);a.length>0?this.setActiveTab(a[0].id):this.updatePanelSize()}else this.updatePanelSize();a.onVisibilityChange=null,a.profiler=null}}updatePanelSize(){if(Object.values(this.tabs).some(a=>!a.isDetached&&a.isVisible)){if(this.panel.classList.remove("no-tabs"),Object.keys(this.tabs).length>0)if("bottom"===this.position){let a=parseInt(this.panel.style.height);(32===a||38===a)&&(this.panel.style.height=`${this.lastHeightBottom}px`)}else"right"===this.position&&45===parseInt(this.panel.style.width)&&(this.panel.style.width=`${this.lastWidthRight}px`)}else this.panel.classList.add("no-tabs"),this.panel.classList.contains("maximized")&&(this.panel.classList.remove("maximized"),this.domElement.classList.remove("maximized"),this.maximizeBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>'),"bottom"===this.position?this.panel.style.height="32px":"right"===this.position&&(this.panel.style.width="45px");this.dispatchEvent({type:"resize"}),this.checkHeaderScroll()}checkHeaderScroll(){let a=this.panel.querySelector(".profiler-header");a&&(a.scrollWidth>a.clientWidth+1?this.panel.classList.add("has-horizontal-scroll"):this.panel.classList.remove("has-horizontal-scroll"))}setupTabDragAndDrop(a){let b,c;if(a.button.addEventListener("click",()=>{d||this.setActiveTab(a.id)}),!1===a.allowDetach){a.button.style.cursor="default";return}let d=!1,e=!1,f=null,g=g=>{let h=g.clientX,i=g.clientY,j=Math.abs(h-b),k=Math.abs(i-c);!d&&(j>10||k>10)&&(d=!0,a.button.style.cursor="grabbing",a.button.style.opacity="0.5",a.button.style.transform="scale(1.05)",(f=this.createPreviewWindow(a,h,i)).style.opacity="0.8"),d&&f&&(e=!0,g.preventDefault(),f.style.left=`${h-200}px`,f.style.top=`${i-20}px`)},h=()=>{if(d&&e&&f){let b=parseInt(f.style.left)+200,c=parseInt(f.style.top)+20;f.parentNode&&f.parentNode.removeChild(f),this.detachTab(a,b,c)}else e||this.setActiveTab(a.id),f&&f.parentNode&&f.parentNode.removeChild(f);a.button.style.opacity="",a.button.style.transform="",a.button.style.cursor="",d=!1,e=!1,f=null,a.button.removeEventListener("pointermove",g),a.button.removeEventListener("pointerup",h),a.button.removeEventListener("pointercancel",h)};a.button.addEventListener("pointerdown",f=>{(!this.isMobile||"mouse"===f.pointerType)&&(b=f.clientX,c=f.clientY,d=!1,e=!1,a.button.setPointerCapture(f.pointerId),a.button.addEventListener("pointermove",g),a.button.addEventListener("pointerup",h),a.button.addEventListener("pointercancel",h))}),a.button.style.cursor="grab"}createPreviewWindow(a,b,c){let d=document.createElement("div");d.className="detached-tab-panel",d.style.left=`${b-200}px`,d.style.top=`${c-20}px`,d.style.pointerEvents="none",this.maxZIndex++,d.style.setProperty("z-index",this.maxZIndex,"important");let e=document.createElement("div");e.className="detached-tab-header";let f=document.createElement("span");f.textContent=a.button.textContent.replace("⇱","").trim(),e.appendChild(f);let g=document.createElement("div");g.className="detached-header-controls";let h=document.createElement("button");h.className="detached-reattach-btn",h.innerHTML="↩",g.appendChild(h),e.appendChild(g);let i=document.createElement("div");i.className="detached-tab-content";let j=document.createElement("div");return j.className="detached-tab-resizer",d.appendChild(j),d.appendChild(e),d.appendChild(i),this.domElement.appendChild(d),d}detachTab(a,b,c){if(a.isDetached||!1===a.allowDetach)return;let d=Array.from(this.tabsContainer.children).map(a=>Object.keys(this.tabs).find(b=>this.tabs[b].button===a)).filter(a=>void 0!==a),e=d.indexOf(a.id),f=null;if(this.activeTabId===a.id){a.setActive(!1);let b=d.filter(b=>b!==a.id&&!this.tabs[b].isDetached&&this.tabs[b].isVisible);if(b.length>0){for(let a=e-1;a>=0;a--)if(b.includes(d[a])){f=d[a];break}if(!f){for(let a=e+1;a<d.length;a++)if(b.includes(d[a])){f=d[a];break}}f||(f=b[0])}}a.button.parentNode&&a.button.parentNode.removeChild(a.button),a.content.parentNode&&a.content.parentNode.removeChild(a.content);let g=this.createDetachedWindow(a,b,c);this.detachedWindows.push(g),a.isDetached=!0,a.detachedWindow=g,f?this.setActiveTab(f):this.activeTabId===a.id&&(this.activeTabId=null),this.updatePanelSize(),this.saveLayout()}createDetachedWindow(a,b,c){let d=window.innerWidth,e=window.innerHeight,f=b-200,g=c-20;f+400>d&&(f=d-400),f<0&&(f=0),g+300>e&&(g=e-300),g<0&&(g=0);let h=document.createElement("div");h.className="detached-tab-panel",h.style.left=`${f}px`,h.style.top=`${g}px`,a.isVisible||(h.style.display="none");let i=document.createElement("div");i.className="detached-tab-header";let j=document.createElement("span");j.textContent=a.button.textContent.replace("⇱","").trim(),i.appendChild(j);let k=document.createElement("div");k.className="detached-header-controls";let l=document.createElement("button");l.className="detached-reattach-btn",l.innerHTML="↩",l.title="Reattach to main panel",l.onclick=()=>this.reattachTab(a),k.appendChild(l),i.appendChild(k);let m=document.createElement("div");m.className="detached-tab-content",m.appendChild(a.content),a.content.style.display="block",a.content.classList.add("active");let n=document.createElement("div");n.className="detached-tab-resizer-top";let o=document.createElement("div");o.className="detached-tab-resizer-right";let p=document.createElement("div");p.className="detached-tab-resizer-bottom";let q=document.createElement("div");q.className="detached-tab-resizer-left";let r=document.createElement("div");return r.className="detached-tab-resizer",h.appendChild(n),h.appendChild(o),h.appendChild(p),h.appendChild(q),h.appendChild(r),h.appendChild(i),h.appendChild(m),this.domElement.appendChild(h),this.setupDetachedWindowDrag(h,i,a),this.setupDetachedWindowResize(h,n,o,p,q,r),h.style.setProperty("z-index",this.maxZIndex,"important"),{panel:h,tab:a}}bringWindowToFront(a){this.maxZIndex++,a.style.setProperty("z-index",this.maxZIndex,"important")}setupDetachedWindowDrag(a,b,c){let d,e,f,g,h=!1;a.addEventListener("pointerdown",()=>{this.bringWindowToFront(a)});let i=c=>{if(c.target.classList.contains("detached-reattach-btn"))return;this.bringWindowToFront(a),h=!0,b.style.cursor="grabbing",b.setPointerCapture(c.pointerId),d=c.clientX,e=c.clientY;let i=a.getBoundingClientRect();f=i.left,g=i.top},j=b=>{if(!h)return;b.preventDefault();let c=b.clientX,i=b.clientY,j=f+(c-d),k=g+(i-e),l=window.innerWidth,m=window.innerHeight,n=a.offsetWidth,o=a.offsetHeight,p=n/2,q=o/2;j+n>l+p&&(j=l+p-n),j<-p&&(j=-p),k+o>m+q&&(k=m+q-o),k<-q&&(k=-q),a.style.left=`${j}px`,a.style.top=`${k}px`;let r=this.panel.getBoundingClientRect();c>=r.left&&c<=r.right&&i>=r.top&&i<=r.bottom?(a.style.opacity="0.5",this.panel.style.outline="2px solid var(--accent-color)"):(a.style.opacity="",this.panel.style.outline="")},k=d=>{if(!h)return;h=!1,b.style.cursor="",a.style.opacity="",this.panel.style.outline="";let e=d.clientX,f=d.clientY;if(void 0!==e&&void 0!==f){let a=this.panel.getBoundingClientRect();e>=a.left&&e<=a.right&&f>=a.top&&f<=a.bottom&&c?this.reattachTab(c):this.saveLayout()}b.removeEventListener("pointermove",j),b.removeEventListener("pointerup",k),b.removeEventListener("pointercancel",k)};b.addEventListener("pointerdown",a=>{i(a),b.addEventListener("pointermove",j),b.addEventListener("pointerup",k),b.addEventListener("pointercancel",k)}),b.style.cursor="grab"}setupDetachedWindowResize(a,b,c,d,e,f){let g=(b,c)=>{let d,e,f,g,h,i,j=!1,k=c=>{c.preventDefault(),c.stopPropagation(),j=!0,this.bringWindowToFront(a),b.setPointerCapture(c.pointerId),d=c.clientX,e=c.clientY,f=a.offsetWidth,g=a.offsetHeight,h=a.offsetLeft,i=a.offsetTop},l=b=>{if(!j)return;b.preventDefault();let k=b.clientX,l=b.clientY,m=k-d,n=l-e,o=window.innerWidth,p=window.innerHeight;if("right"===c||"corner"===c){let b=f+m,c=o-h;b>=250&&b<=c&&(a.style.width=`${b}px`)}if("bottom"===c||"corner"===c){let b=g+n,c=p-i;b>=150&&b<=c&&(a.style.height=`${b}px`)}if("left"===c){let b=f-m,c=h+f-250;if(b>=250){let d=h+m;d>=0&&d<=c&&(a.style.width=`${b}px`,a.style.left=`${d}px`)}}if("top"===c){let b=g-n,c=i+g-150;if(b>=150){let d=i+n;d>=0&&d<=c&&(a.style.height=`${b}px`,a.style.top=`${d}px`)}}this.dispatchEvent({type:"resize"})},m=()=>{j=!1,b.removeEventListener("pointermove",l),b.removeEventListener("pointerup",m),b.removeEventListener("pointercancel",m),this.saveLayout()};b.addEventListener("pointerdown",a=>{k(a),b.addEventListener("pointermove",l),b.addEventListener("pointerup",m),b.addEventListener("pointercancel",m)})};g(b,"top"),g(c,"right"),g(d,"bottom"),g(e,"left"),g(f,"corner")}reattachTab(a){if(!a.isDetached)return;if(a.detachedWindow){let b=this.detachedWindows.indexOf(a.detachedWindow);b>-1&&this.detachedWindows.splice(b,1),a.detachedWindow.panel.parentNode&&a.detachedWindow.panel.parentNode.removeChild(a.detachedWindow.panel),a.detachedWindow=null}a.isDetached=!1;let b=Object.values(this.tabs).filter(a=>void 0!==a.originalIndex&&a.isVisible).sort((a,b)=>a.originalIndex-b.originalIndex),c=Array.from(this.tabsContainer.children),d=0;for(let c of b){if(c.id===a.id)break;!c.isDetached&&!c.builtin&&d++}d>=c.length||0===c.length?this.tabsContainer.appendChild(a.button):this.tabsContainer.insertBefore(a.button,c[d]),this.contentWrapper.appendChild(a.content),this.setActiveTab(a.id),this.updatePanelSize(),this.saveLayout()}setActiveTab(a){if(this.activeTabId&&this.tabs[this.activeTabId]&&!this.tabs[this.activeTabId].isDetached&&this.tabs[this.activeTabId].setActive(!1),this.activeTabId=a,this.tabs[a]){let b=this.tabs[a];b.isVisible||b.show(),b.setActive(!0)}this.saveLayout(),this.checkHeaderScroll()}togglePanel(){this.panel.classList.toggle("visible"),this.toggleButton.classList.toggle("panel-open"),this.miniPanel.classList.toggle("panel-open"),this.panel.classList.contains("visible")&&this.activeTabId&&this.tabs[this.activeTabId]&&this.tabs[this.activeTabId].setActive(!0),this.updateWidgetPosition(),this.dispatchEvent({type:"resize"}),this.saveLayout()}togglePosition(){let a="bottom"===this.position?"right":"bottom";this.setPosition(a)}setPosition(a){if(this.position===a)return;this.panel.style.transition="none";let b=this.panel.classList.contains("maximized");"right"===a?(this.position="right",this.floatingBtn.classList.add("active"),this.floatingBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><path d="M3 15h18"></path></svg>',this.floatingBtn.title="Switch to Bottom",this.panel.classList.remove("position-bottom"),this.panel.classList.add("position-right"),this.panel.style.bottom="",this.panel.style.top="0",this.panel.style.right="0",this.panel.style.left="",b?this.panel.style.width="100%":this.panel.style.width=`${this.lastWidthRight}px`,this.panel.style.height="100%"):(this.position="bottom",this.floatingBtn.classList.remove("active"),this.floatingBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="15" y1="3" x2="15" y2="21"></line></svg>',this.floatingBtn.title="Switch to Right Side",this.panel.classList.remove("position-right"),this.panel.classList.add("position-bottom"),this.panel.style.top="",this.panel.style.right="",this.panel.style.bottom="0",this.panel.style.left="0",b?(this.panel.style.width="100%",this.panel.style.height="100%"):(this.panel.style.width="100%",this.panel.style.height=`${this.lastHeightBottom}px`)),this.updateWidgetPosition(),setTimeout(()=>{this.panel.style.transition=""},50),this.updatePanelSize(),this.saveLayout()}saveLayout(){if(this.isLoadingLayout)return;let a={position:this.position,lastHeightBottom:this.lastHeightBottom,lastWidthRight:this.lastWidthRight,activeTabId:this.activeTabId,detachedTabs:[],isVisible:this.panel.classList.contains("visible")};this.detachedWindows.forEach(b=>{let c=b.tab,d=b.panel,e=parseFloat(d.style.left)||d.offsetLeft||0,f=parseFloat(d.style.top)||d.offsetTop||0,g=d.offsetWidth,h=d.offsetHeight;a.detachedTabs.push({tabId:c.id,originalIndex:void 0!==c.originalIndex?c.originalIndex:0,left:e,top:f,width:g,height:h})});try{o("layout",a)}catch(a){console.warn("Failed to save profiler layout:",a)}}loadLayout(){this.isLoadingLayout=!0;try{let a=n("layout");if(0===Object.keys(a).length)return;if(a.detachedTabs&&a.detachedTabs.length>0){let b=window.innerWidth,c=window.innerHeight;a.detachedTabs=a.detachedTabs.map(a=>{let{left:d,top:e,width:f,height:g}=a;f>b&&(f=b-100),g>c&&(g=c-100);let h=f/2,i=g/2;return d+f>b+h&&(d=b+h-f),d<-h&&(d=-h),e+g>c+i&&(e=c+i-g),e<-i&&(e=-i),{...a,left:d,top:e,width:f,height:g}})}a.position&&(this.position=a.position),a.lastHeightBottom&&(this.lastHeightBottom=a.lastHeightBottom),a.lastWidthRight&&(this.lastWidthRight=a.lastWidthRight);let b=window.innerWidth,c=window.innerHeight;this.lastHeightBottom>c-50&&(this.lastHeightBottom=c-50),this.lastWidthRight>b-50&&(this.lastWidthRight=b-50),"right"===this.position?(this.floatingBtn.classList.add("active"),this.floatingBtn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><path d="M3 15h18"></path></svg>',this.floatingBtn.title="Switch to Bottom",this.panel.classList.remove("position-bottom"),this.panel.classList.add("position-right"),this.toggleButton.classList.add("position-right"),this.miniPanel.classList.add("position-right"),this.panel.style.bottom="",this.panel.style.top="0",this.panel.style.right="0",this.panel.style.left="",this.panel.style.width=`${this.lastWidthRight}px`,this.panel.style.height="100%"):this.panel.style.height=`${this.lastHeightBottom}px`,a.isVisible&&(this.panel.classList.add("visible"),this.toggleButton.classList.add("panel-open")),a.activeTabId&&this.setActiveTab(a.activeTabId),a.detachedTabs&&a.detachedTabs.length>0&&(this.pendingDetachedTabs=a.detachedTabs,this.restoreDetachedTabs()),this.updatePanelSize(),this.updateWidgetPosition(),this.panel.classList.contains("visible")&&this.miniPanel.classList.add("panel-open")}catch(a){console.warn("Failed to load profiler layout:",a)}finally{this.isLoadingLayout=!1}}restoreDetachedTabs(){if(this.pendingDetachedTabs&&0!==this.pendingDetachedTabs.length){if(this.pendingDetachedTabs.forEach(a=>{let b=this.tabs[a.tabId];if(!b||b.isDetached)return;void 0!==a.originalIndex&&(b.originalIndex=a.originalIndex),b.button.parentNode&&b.button.parentNode.removeChild(b.button),b.content.parentNode&&b.content.parentNode.removeChild(b.content);let c=this.createDetachedWindow(b,0,0);c.panel.style.left=`${a.left}px`,c.panel.style.top=`${a.top}px`,c.panel.style.width=`${a.width}px`,c.panel.style.height=`${a.height}px`,this.constrainWindowToBounds(c.panel),this.detachedWindows.push(c),b.isDetached=!0,b.detachedWindow=c}),this.pendingDetachedTabs=null,this.detachedWindows.forEach(a=>{let b=parseInt(getComputedStyle(a.panel).zIndex)||0;b>this.maxZIndex&&(this.maxZIndex=b)}),!this.activeTabId||!this.tabs[this.activeTabId]||this.tabs[this.activeTabId].isDetached||!this.tabs[this.activeTabId].isVisible){let a=Object.keys(this.tabs).filter(a=>!this.tabs[a].isDetached&&this.tabs[a].isVisible);if(a.length>0){let b=Array.from(this.tabsContainer.children).map(a=>Object.keys(this.tabs).find(b=>this.tabs[b].button===a)).filter(a=>void 0!==a&&!this.tabs[a].isDetached&&this.tabs[a].isVisible);this.setActiveTab(b[0]||a[0])}else this.activeTabId=null}this.updatePanelSize()}}setHorizontalAlign(a){return this.horizontalAlign=a,this.updateWidgetPosition(),this}setVerticalAlign(a){return this.verticalAlign=a,this.updateWidgetPosition(),this}updateWidgetPosition(){let a=this.panel.classList.contains("visible"),b=this.panel.classList.contains("maximized"),c="right"===this.position,d=this.horizontalAlign,e=this.verticalAlign;a&&(c?"right"===this.horizontalAlign&&(d="left"):b?e="top"===this.verticalAlign?"bottom":"top":"bottom"===this.verticalAlign&&(e="top")),"left"===d?(this.toggleButton.classList.add("toggle-left"),this.miniPanel.classList.add("toggle-left")):(this.toggleButton.classList.remove("toggle-left"),this.miniPanel.classList.remove("toggle-left")),"bottom"===e?(this.toggleButton.classList.add("toggle-bottom"),this.miniPanel.classList.add("toggle-bottom")):(this.toggleButton.classList.remove("toggle-bottom"),this.miniPanel.classList.remove("toggle-bottom")),this.notifyLayoutChange()}isVertical(){return"left"===this.position||"right"===this.position||this.panel&&(this.panel.classList.contains("position-left")||this.panel.classList.contains("position-right"))}notifyLayoutChange(){let a=this.isVertical();this.dispatchEvent({type:"orientationchange",position:this.position,isVertical:a}),this.dispatchEvent({type:"layoutchange",position:this.position,isVertical:a})}dispose(){for(let a of Object.values(this.tabs))a.dispose();for(let a of(this.domElement.remove(),this.detachedWindows))a.panel.remove();this.toggleGraph.dispose()}}var q=c;class r extends q.q7{constructor(a,b={}){super(),this.id=a.toLowerCase().replace(/\s+/g,"-"),this.button=document.createElement("button"),this.button.className="tab-btn",this.button.textContent=a,this.content=document.createElement("div"),this.content.className="profiler-content",this.content.classList.add(`${this.id}-content`),this._isActive=!1,this.isVisible=!0,this.isDetached=!1,this.detachedWindow=null,this.allowDetach=void 0===b.allowDetach||b.allowDetach,this.builtin=void 0!==b.builtin&&b.builtin,this.icon=b.icon||null,this.builtinButton=null,this.miniContent=null,this.profiler=null,this.onVisibilityChange=null}get inspector(){return this.profiler.inspector}get isActive(){return!!this.isDetached&&!!this.isVisible||!!(this.profiler&&this.profiler.panel.classList.contains("visible"))&&this._isActive}set isActive(a){this._isActive=a}init(){}update(){}setActive(a){this.button.classList.toggle("active",a),this.content.classList.toggle("active",a),this.isActive=a}show(){this.content.style.display="",this.button.style.display="",this.isVisible=!0,this.isDetached&&this.detachedWindow&&(this.detachedWindow.panel.style.display=""),this.onVisibilityChange&&this.onVisibilityChange(),this.showBuiltin()}hide(){this.content.style.display="none",this.button.style.display="none",this.isVisible=!1,this.isDetached&&this.detachedWindow&&(this.detachedWindow.panel.style.display="none"),this.onVisibilityChange&&this.onVisibilityChange(),this.hideBuiltin()}showBuiltin(){if(this.builtin&&(this.profiler&&this.profiler.builtinTabsContainer&&(this.profiler.builtinTabsContainer.style.display=""),this.builtinButton&&(this.builtinButton.style.display=""),this.miniContent&&this.profiler)){if(this.profiler.miniPanel.querySelectorAll(".mini-panel-content").forEach(a=>{a.style.display="none"}),this.profiler.builtinTabsContainer.querySelectorAll(".builtin-tab-btn").forEach(a=>{a.classList.remove("active")}),this.builtinButton&&this.builtinButton.classList.add("active"),!this.miniContent.firstChild)for(;this.content.firstChild;)this.miniContent.appendChild(this.content.firstChild);this.miniContent.style.display="block",this.profiler.miniPanel.classList.add("visible")}}hideBuiltin(){if(this.builtin){if(this.builtinButton&&(this.builtinButton.style.display="none"),this.miniContent&&(this.miniContent.style.display="none",this.miniContent.firstChild))for(;this.miniContent.firstChild;)this.content.appendChild(this.miniContent.firstChild);this.builtinButton&&this.builtinButton.classList.remove("active"),this.profiler&&(Array.from(this.profiler.miniPanel.querySelectorAll(".mini-panel-content")).some(a=>"none"!==a.style.display)||this.profiler.miniPanel.classList.remove("visible"),Array.from(this.profiler.builtinTabsContainer.querySelectorAll(".builtin-tab-btn")).some(a=>"none"!==a.style.display)||(this.profiler.builtinTabsContainer.style.display="none"))}}dispose(){}}class s{constructor(...a){this.headers=a,this.children=[],this.domElement=document.createElement("div"),this.domElement.className="list-container",this.domElement.style.padding="5px 10px 10px 10px",this.id=`list-${Math.random().toString(36).slice(2,11)}`,this.domElement.dataset.listId=this.id;let b=document.createElement("div");b.className="list-header",this.headers.forEach(a=>{let c=document.createElement("div");c.className="list-header-cell",c.textContent=a,b.appendChild(c)}),this.domElement.appendChild(b)}setGridStyle(a){this.domElement.style.setProperty("--list-grid-template",a)}setViewMode(a){"grid"===a?this.domElement.classList.add("grid-mode"):this.domElement.classList.remove("grid-mode")}add(a){null!==a.parent&&a.parent.remove(a),a.domElement.classList.add("header-wrapper","section-start"),a.parent=this,this.children.push(a),this.domElement.appendChild(a.domElement)}remove(a){let b=this.children.indexOf(a);return -1!==b&&(this.children.splice(b,1),this.domElement.removeChild(a.domElement),a.parent=null),this}}class t{constructor(...a){this.children=[],this.isOpen=!0,this.isCollapsible=!1,this.childrenContainer=null,this.parent=null,this.domElement=document.createElement("div"),this.domElement.className="list-item-wrapper",this.itemRow=document.createElement("div"),this.itemRow.className="list-item-row",this.userData={},this.data=[],a.forEach((a,b)=>{let c=document.createElement("div");c.className="list-item-cell",this.itemRow.appendChild(c),this.setValue(b,a)}),this.domElement.appendChild(this.itemRow),this.onItemClick=this.onItemClick.bind(this)}onItemClick(a){a.target.closest("button, a, input, label")||this.toggle()}add(a,b=this.children.length){return null!==a.parent&&a.parent.remove(a),a.parent=this,this.children.splice(b,0,a),this.itemRow.classList.add("collapsible"),this.childrenContainer||(this.childrenContainer=document.createElement("div"),this.childrenContainer.className="list-children-container",this.childrenContainer.classList.toggle("closed",!this.isOpen),this.domElement.appendChild(this.childrenContainer),this.itemRow.addEventListener("click",this.onItemClick)),this.childrenContainer.insertBefore(a.domElement,this.childrenContainer.children[b]||null),this.updateToggler(),this}remove(a){let b=this.children.indexOf(a);return -1!==b&&(this.children.splice(b,1),this.childrenContainer.removeChild(a.domElement),a.parent=null,0===this.children.length&&(this.itemRow.classList.remove("collapsible"),this.itemRow.removeEventListener("click",this.onItemClick),this.childrenContainer.remove(),this.childrenContainer=null),this.updateToggler()),this}updateToggler(){let a=this.itemRow.querySelector(".list-item-cell:first-child"),b=this.itemRow.querySelector(".item-toggler");this.children.length>0||this.isCollapsible?(b||((b=document.createElement("span")).className="item-toggler",a.prepend(b)),this.isOpen&&this.itemRow.classList.add("open")):b&&b.remove()}setCollapsible(a){return this.isCollapsible=a,a?(this.itemRow.classList.add("collapsible"),this.childrenContainer||(this.childrenContainer=document.createElement("div"),this.childrenContainer.className="list-children-container",this.childrenContainer.classList.toggle("closed",!this.isOpen),this.domElement.appendChild(this.childrenContainer),this.itemRow.addEventListener("click",this.onItemClick))):this.itemRow.classList.remove("collapsible"),this.updateToggler(),this}toggle(){return this.isOpen=!this.isOpen,this.itemRow.classList.toggle("open",this.isOpen),this.childrenContainer&&this.childrenContainer.classList.toggle("closed",!this.isOpen),this}close(){return this.isOpen&&this.toggle(),this}show(){return this.domElement.style.display="",this}hide(){return this.domElement.style.display="none",this}setValue(a,b){this.data[a]=b;let c=this.itemRow.children[a];if(c){let a=c.querySelector(".item-toggler");c.innerHTML="",a&&c.appendChild(a),b instanceof HTMLElement?c.appendChild(b):c.append(String(b))}return this}getValue(a){return this.data[a]}}function u(){let a=document.createElement("span");return a.className="value",a}function v(a,b){a&&a.textContent!==b&&(a.textContent=b)}function w(a,b=2){if(0===a)return"0 Bytes";let c=Math.floor(Math.log(a)/Math.log(1024));return parseFloat((a/Math.pow(1024,c)).toFixed(b<0?0:b))+" "+["Bytes","KB","MB","GB","TB","PB","EB","ZB","YB"][c]}function x(a,b){let c=a.querySelector(".info-icon");if(c){let a=c.cloneNode(!0);c.replaceWith(a),c=a}else(c=document.createElement("span")).className="info-icon",c.textContent="i",a.appendChild(c);let d=()=>{let a=c.closest(".three-inspector")||document.body,d=a.querySelector(".three-inspector-info-tooltip");d||((d=document.createElement("div")).className="info-tooltip three-inspector-info-tooltip",a.appendChild(d));let e=b.trim().replace(/### (.*?)(?:\r?\n|$)/g,"<h3>$1</h3>").replace(/\*\*(.*?)\*\*/g,"<strong>$1</strong>").replace(/\n/g,"<br/>");d.innerHTML=e;let f=c.getBoundingClientRect(),g=d.getBoundingClientRect().width/2,h=Math.max(8+g,Math.min(window.innerWidth-8-g,f.left+f.width/2));d.style.left=h+"px",d.style.top=f.top-8+"px",d.style.opacity="1",d.style.visibility="visible"},e=()=>{let a=(c.closest(".three-inspector")||document.body).querySelector(".three-inspector-info-tooltip");a&&(a.style.opacity="0",a.style.visibility="hidden")},f=!1,g=a=>{c.contains(a.target)||(f=!1,c.classList.remove("active"),e(),document.removeEventListener("pointerdown",g))};return c.addEventListener("pointerenter",()=>{d()}),c.addEventListener("pointerleave",()=>{f||e()}),c.addEventListener("click",a=>{a.stopPropagation(),(f=!f)?(c.classList.add("active"),d(),document.addEventListener("pointerdown",g)):(c.classList.remove("active"),e(),document.removeEventListener("pointerdown",g))}),c}class y extends r{constructor(a={}){super("Performance",a);let b=new s("Name","CPU","GPU","Total");b.setGridStyle("minmax(200px, 2fr) 80px 80px 80px"),b.domElement.style.minWidth="600px";let c=document.createElement("div");c.className="list-scroll-wrapper",c.appendChild(b.domElement),this.content.appendChild(c);let d=document.createElement("div");d.className="graph-container";let e=new l;e.addLine("fps","var( --color-fps )"),e.addLine("cpu","var( --color-yellow )"),e.addLine("gpu","var( --color-green )"),d.append(e.domElement),this.graphFpsCounter=u();let f=new t("Graph Stats",u(),u(),this.graphFpsCounter);b.add(f);let g=new t(d);g.itemRow.childNodes[0].style.gridColumn="1 / -1",f.add(g);let h=new t("Frame Stats",u(),u(),u());b.add(h);let i=new t("Miscellaneous & Idle",u(),u(),u());i.domElement.firstChild.style.backgroundColor="#00ff0b1a",i.domElement.firstChild.classList.add("no-hover"),h.add(i),this.notInUse=new Map,this.frameStats=h,this.graphStats=f,this.graph=e,this.miscellaneous=i,this.currentRender=null,this.currentItem=null,this.frameItems=new Map}resolveStats(a,b,c=1/0){let d=a.getStatsData(b.cid),e=d.item;if(void 0===e)e=new t(u(),u(),u(),u()),b.name?!0===b.isComputeStats&&(b.name=`${b.name} [ Compute ]`):b.name=`Unnamed ${b.cid}`,e.userData.name=b.name,this.currentItem.add(e),d.item=e;else{e.userData.name=b.name,this.notInUse.has(b.cid)&&(e.domElement.firstElementChild.classList.remove("alert"),this.notInUse.delete(b.cid));let a=b.parent.children.indexOf(b);(null===e.parent||e.parent.children.indexOf(e)!==a)&&this.currentItem.add(e,a)}let f=e.userData.name;b.isComputeStats&&(f+=" [ Compute ]");let g=!0===b.gpuNotAvailable?0:Math.min(d.gpu,c),h=d.cpu+g;v(e.data[0],f),v(e.data[1],d.cpu.toFixed(2)),v(e.data[2],!0===b.gpuNotAvailable?"-":g.toFixed(2)),v(e.data[3],h.toFixed(2));let i=this.currentItem;this.currentItem=e;let j=!0===b.gpuNotAvailable?c:g;for(let c of b.children)this.resolveStats(a,c,j);this.currentItem=i,this.frameItems.set(b.cid,e)}updateGraph(a,b){let c=a.fps;if(this.graph.addPoint("fps",c),b){let a=Math.min((b.cpu||0)*c/1e3,1)*c,d=Math.min((b.gpu||0)*c/1e3,1)*c;this.graph.addPoint("cpu",a),this.graph.addPoint("gpu",d)}this.graph.update()}addNotInUse(a,b){b.domElement.firstElementChild.classList.add("alert"),this.notInUse.set(a,{item:b,time:performance.now()}),this.updateNotInUse(a)}updateNotInUse(a){let{item:b,time:c}=this.notInUse.get(a),d=5-Math.floor((performance.now()-c)/1e3);if(d>=0){let a="*".repeat(Math.max(0,d));v(b.domElement.querySelector(".list-item-cell .value"),b.userData.name+" (not in use) "+a)}else b.domElement.firstElementChild.classList.remove("alert"),b.parent.remove(b),this.notInUse.delete(a)}updateText(a,b){let c=new Map(this.frameItems);this.frameItems.clear();let d=a.getRenderer().backend.hasTimestamp,e=d?Math.min(b.gpu,b.deltaTime):0,f=b.cpu+e;for(let c of(this.currentItem=this.frameStats,b.children))this.resolveStats(a,c,e);for(let[a,b]of c)this.frameItems.has(a)||(this.addNotInUse(a,b),c.delete(a));for(let a of this.notInUse.keys())this.updateNotInUse(a);v(this.graphFpsCounter,a.fps.toFixed()+" FPS"),v(this.frameStats.data[1],b.cpu.toFixed(2)),v(this.frameStats.data[2],d?e.toFixed(2):"-"),v(this.frameStats.data[3],f.toFixed(2)),v(this.miscellaneous.data[1],b.miscellaneous.toFixed(2)),v(this.miscellaneous.data[2],"-"),v(this.miscellaneous.data[3],b.miscellaneous.toFixed(2)),this.currentItem=null}}class z extends r{constructor(a={}){super("Memory",a);let b=new s("Name","Count","Size");b.setGridStyle("minmax(200px, 2fr) 60px 100px"),b.domElement.style.minWidth="300px";let c=document.createElement("div");c.className="list-scroll-wrapper",c.appendChild(b.domElement),this.content.appendChild(c);let d=document.createElement("div");d.className="graph-container";let e=new l;e.addLine("total","var( --color-yellow )"),d.append(e.domElement);let f=new t("Graph Stats","","");b.add(f);let g=new t(d);g.itemRow.childNodes[0].style.gridColumn="1 / -1",f.add(g),this.memoryStats=new t("Renderer Info","",u()),this.memoryStats.domElement.firstChild.classList.add("no-hover"),b.add(this.memoryStats),this.attributes=new t("Attributes",u(),u()),this.memoryStats.add(this.attributes),this.geometries=new t("Geometries",u(),"N/A"),this.memoryStats.add(this.geometries),this.indexAttributes=new t("Index Attributes",u(),u()),this.memoryStats.add(this.indexAttributes),this.indirectStorageAttributes=new t("Indirect Storage Attributes",u(),u()),this.memoryStats.add(this.indirectStorageAttributes),this.programs=new t("Programs",u(),u()),this.memoryStats.add(this.programs),this.readbackBuffers=new t("Readback Buffers",u(),u()),this.memoryStats.add(this.readbackBuffers),this.renderTargets=new t("Render Targets",u(),"N/A"),this.memoryStats.add(this.renderTargets),this.storageAttributes=new t("Storage Attributes",u(),u()),this.memoryStats.add(this.storageAttributes),this.textures=new t("Textures",u(),u()),this.memoryStats.add(this.textures),this.uniformBuffers=new t("Uniform Buffers",u(),u()),this.memoryStats.add(this.uniformBuffers),this.graph=e}updateGraph(a){let b=a.getRenderer().info.memory;this.graph.addPoint("total",b.total),0===this.graph.limit&&(this.graph.limit=1),this.graph.update()}updateText(a){let b=a.getRenderer().info.memory;v(this.memoryStats.data[2],w(b.total)),v(this.attributes.data[1],b.attributes.toString()),v(this.attributes.data[2],w(b.attributesSize)),v(this.geometries.data[1],b.geometries.toString()),v(this.indexAttributes.data[1],b.indexAttributes.toString()),v(this.indexAttributes.data[2],w(b.indexAttributesSize)),v(this.indirectStorageAttributes.data[1],b.indirectStorageAttributes.toString()),v(this.indirectStorageAttributes.data[2],w(b.indirectStorageAttributesSize)),v(this.programs.data[1],b.programs.toString()),v(this.programs.data[2],w(b.programsSize)),v(this.readbackBuffers.data[1],b.readbackBuffers.toString()),v(this.readbackBuffers.data[2],w(b.readbackBuffersSize)),v(this.renderTargets.data[1],b.renderTargets.toString()),v(this.storageAttributes.data[1],b.storageAttributes.toString()),v(this.storageAttributes.data[2],w(b.storageAttributesSize)),v(this.textures.data[1],b.textures.toString()),v(this.textures.data[2],w(b.texturesSize)),v(this.uniformBuffers.data[1],b.uniformBuffers.toString()),v(this.uniformBuffers.data[2],w(b.uniformBuffersSize))}}class A extends r{constructor(a={}){super("Console",a),this.filters={info:!0,warn:!0,error:!0},this.filterText="",this.unreadErrors=0,this.unreadWarns=0,this.tabBadgeContainer=document.createElement("span"),this.tabBadgeContainer.className="tab-badge-container",this.tabErrorBadge=document.createElement("span"),this.tabErrorBadge.className="tab-badge error",this.tabErrorBadge.style.display="none",this.tabWarnBadge=document.createElement("span"),this.tabWarnBadge.className="tab-badge warn",this.tabWarnBadge.style.display="none",this.tabBadgeContainer.appendChild(this.tabErrorBadge),this.tabBadgeContainer.appendChild(this.tabWarnBadge),this.button.appendChild(this.tabBadgeContainer),this.buildHeader(),this.logContainer=document.createElement("div"),this.logContainer.classList.add("console-log"),this.content.appendChild(this.logContainer),this.lastMessage=null}buildHeader(){let a=document.createElement("div");a.className="toolbar";let b=document.createElement("input");b.type="text",b.className="console-filter-input",b.placeholder="Filter...",b.addEventListener("input",a=>{this.filterText=a.target.value.toLowerCase(),this.applyFilters()});let c=document.createElement("button");c.className="console-copy-button",c.title="Copy all",c.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',c.addEventListener("click",()=>this.copyAll(c));let d=document.createElement("div");d.className="console-buttons-group",Object.keys(this.filters).forEach(a=>{let b=document.createElement("label");b.className="custom-checkbox",b.style.color=`var(--${"info"===a?"text-primary":"color-"+("warn"===a?"yellow":"red")})`;let c=document.createElement("input");c.type="checkbox",c.checked=this.filters[a],c.dataset.type=a;let e=document.createElement("span");e.className="checkmark";let f=document.createElement("span");f.className="checkbox-text",f.textContent=a.charAt(0).toUpperCase()+a.slice(1),b.appendChild(c),b.appendChild(e),b.appendChild(f),d.appendChild(b)}),d.addEventListener("change",a=>{let b=a.target.dataset.type;b in this.filters&&(this.filters[b]=a.target.checked,this.applyFilters())}),d.appendChild(c),a.appendChild(b),a.appendChild(d),this.content.appendChild(a)}applyFilters(){this.logContainer.querySelectorAll(".log-message").forEach(a=>{let b=a.dataset.type,c=a.dataset.rawText.toLowerCase(),d=this.filters[b],e=c.includes(this.filterText);a.classList.toggle("hidden",!(d&&e))})}copyAll(a){let b,c=this.logContainer.ownerDocument.defaultView.getSelection(),d=c.toString();b=d&&this.logContainer.contains(c.anchorNode)?d:Array.from(this.logContainer.querySelectorAll(".log-message:not(.hidden)")).map(a=>a.dataset.rawText).join("\n"),navigator.clipboard.writeText(b),a.classList.add("copied"),setTimeout(()=>a.classList.remove("copied"),350)}_getIcon(a,b){let c;return"tip"===b?c="💭":"tsl"===b?c="✨":"webgpurenderer"===b?c="🎨":"warn"===a?c="⚠️":"error"===a?c="🔴":"info"===a&&(c="ℹ️"),c}_formatMessage(a,b){let c=document.createDocumentFragment(),d=b.match(/^([\w\.]+:\s)/),e=b;if(d){let a=d[0],f=a.slice(0,-2).split("."),g=(f.length>1?f[f.length-1]:f[0])+":",h=document.createElement("span");h.className="log-prefix",h.textContent=g,c.appendChild(h),e=b.substring(a.length)}let f=e.split(/(".*?"|'.*?'|`.*?`)/g).map(a=>a.trim()).filter(Boolean);return f.forEach((a,b)=>{if(/^("|'|`)/.test(a)){let b=document.createElement("span");b.className="log-code",b.textContent=a.slice(1,-1),c.appendChild(b)}else b>0&&(a=" "+a),b<f.length-1&&(a+=" "),c.appendChild(document.createTextNode(a))}),c}setActive(a){super.setActive(a),a&&this.clearUnread()}clearUnread(){this.unreadErrors=0,this.unreadWarns=0,this.updateBadges()}updateBadges(){if(!this.profiler)return;let a=this.profiler.toggleButton.querySelector(".console-badge.error"),b=this.profiler.toggleButton.querySelector(".console-badge.warn");a&&(this.unreadErrors>0?(a.textContent=this.unreadErrors>99?"+99":this.unreadErrors,a.style.display=""):a.style.display="none"),b&&(this.unreadWarns>0?(b.textContent=this.unreadWarns>99?"+99":this.unreadWarns,b.style.display=""):b.style.display="none"),this.tabErrorBadge&&(this.unreadErrors>0?(this.tabErrorBadge.textContent=this.unreadErrors>99?"+99":this.unreadErrors,this.tabErrorBadge.style.display=""):this.tabErrorBadge.style.display="none"),this.tabWarnBadge&&(this.unreadWarns>0?(this.tabWarnBadge.textContent=this.unreadWarns>99?"+99":this.unreadWarns,this.tabWarnBadge.style.display=""):this.tabWarnBadge.style.display="none")}addMessage(a,b){if(this.lastMessage&&this.lastMessage.type===a&&this.lastMessage.text===b)this.lastMessage.count++,this.lastMessage.countBadge.textContent=this.lastMessage.count,this.lastMessage.countBadge.style.display="";else{let c=document.createElement("div");c.className=`log-message ${a}`,c.dataset.type=a,c.dataset.rawText=b;let d=document.createElement("span");d.className="log-count-badge",d.style.display="none",c.appendChild(d);let e=null,f=b.match(/^([\w\.]+:\s)/);if(f){let b=f[0].slice(0,-2).split("."),c=(b.length>1?b[b.length-1]:b[0])+":";e=this._getIcon(a,c.split(":")[0].toLowerCase())}if(e){let a=document.createElement("span");a.className="log-icon",a.textContent=e,c.appendChild(a)}let g=document.createElement("span");g.className="log-body",g.appendChild(this._formatMessage(a,b)),c.appendChild(g);let h=this.filters[a],i=b.toLowerCase().includes(this.filterText);if(c.classList.toggle("hidden",!(h&&i)),this.logContainer.appendChild(c),this.logContainer.children.length>200){let a=this.logContainer.firstChild;this.logContainer.removeChild(a),this.lastMessage&&this.lastMessage.element===a&&(this.lastMessage=null)}this.lastMessage={type:a,text:b,count:1,element:c,countBadge:d}}this.logContainer.scrollTop=this.logContainer.scrollHeight,this.isActive||("error"===a?(this.unreadErrors++,this.updateBadges()):"warn"===a&&(this.unreadWarns++,this.updateBadges()))}}var B=c;class C extends B.q7{constructor(){super(),this.domElement=document.createElement("div"),this.domElement.className="param-control",this._onChangeFunction=null,this._changeTimeout=null,this._debounceTime=0,this.addEventListener("change",a=>{clearTimeout(this._changeTimeout),this._changeTimeout=setTimeout(()=>{this._onChangeFunction&&this._onChangeFunction(a.value)},this._debounceTime)})}setValue(){return this.dispatchChange(),this}getValue(){return null}dispatchChange(){this.dispatchEvent({type:"change",value:this.getValue()})}onChange(a){return this._onChangeFunction=a,this}debounce(a){return this._debounceTime=a,this}show(){return this.dispatchEvent({type:"show"}),this}hide(){return this.dispatchEvent({type:"hide"}),this}}class D extends C{constructor({value:a=0,step:b=.1,min:c=-1/0,max:d=1/0}){super(),this.input=document.createElement("input"),this.input.type="number",this.input.value=a,this.input.step=b,this.input.min=c,this.input.max=d,this.input.addEventListener("change",this._onChangeValue.bind(this)),this.domElement.appendChild(this.input),this.addDragHandler()}_onChangeValue(){let a=parseFloat(this.input.value),b=parseFloat(this.input.min),c=parseFloat(this.input.max);a>c?this.input.value=c:a<b?this.input.value=b:isNaN(a)&&(this.input.value=b),this.dispatchChange()}addDragHandler(){let a,b,c,d=!1,e=!1;this.input.style.touchAction="none",this.input.addEventListener("pointerdown",e=>{d=!0,a=e.clientX,b=e.clientY,c=parseFloat(this.input.value)}),document.addEventListener("pointermove",f=>{if(d&&(Math.abs(f.clientY-b)>2?(d=!1,e=!0,b=f.clientY,this.input.blur(),document.body.style.cursor="ns-resize"):Math.abs(f.clientX-a)>2&&(d=!1)),e){let a=b-f.clientY,d=parseFloat(this.input.step)||1,e=parseFloat(this.input.min),g=parseFloat(this.input.max),h=d;!isNaN(g)&&isFinite(e)&&(h=(g-e)/100);let i=c+a*h;i=Math.max(e,Math.min(i,g));let j=(String(d).split(".")[1]||[]).length;this.input.value=i.toFixed(j),this.input.dispatchEvent(new Event("input")),this.dispatchChange()}}),document.addEventListener("pointerup",()=>{d=!1,e&&(e=!1,document.body.style.cursor="default")})}setValue(a){return this.input.value=a,super.setValue(a)}getValue(){return parseFloat(this.input.value)}}class E extends C{constructor({value:a=!1}){super();let b=document.createElement("label");b.className="custom-checkbox";let c=document.createElement("input");c.type="checkbox",c.checked=a,this.checkbox=c;let d=document.createElement("span");d.className="checkmark",b.appendChild(c),b.appendChild(d),this.domElement.appendChild(b),c.addEventListener("change",()=>{this.dispatchChange()})}setValue(a){return this.checkbox.checked=a,super.setValue(a)}getValue(){return this.checkbox.checked}}class F extends C{constructor({value:a=0,min:b=0,max:c=1,step:d=.01}){super(),this.slider=document.createElement("input"),this.slider.type="range",this.slider.min=b,this.slider.max=c,this.slider.step=d;let e=new D({value:a,min:b,max:c,step:d});this.numberInput=e.input,this.numberInput.style.flexBasis="80px",this.numberInput.style.flexShrink="0",this.slider.value=a,this.domElement.append(this.slider,this.numberInput),this.slider.addEventListener("input",()=>{this.numberInput.value=this.slider.value,this.dispatchChange()}),e.addEventListener("change",()=>{this.slider.value=parseFloat(this.numberInput.value),this.dispatchChange()})}setValue(a){return this.slider.value=a,this.numberInput.value=a,super.setValue(a)}getValue(){return parseFloat(this.slider.value)}step(a){return this.slider.step=a,this.numberInput.step=a,this.slider.value=parseFloat(this.numberInput.value),this}}class G extends C{constructor({options:a=[],value:b=""}){super();let c=document.createElement("select"),d=(a,d)=>{let e=document.createElement("option");return e.value=a,e.textContent=a,d==b&&(e.selected=!0),c.appendChild(e),e};Array.isArray(a)?a.forEach(a=>d(a,a)):Object.entries(a).forEach(([a,b])=>d(a,b)),this.domElement.appendChild(c),c.addEventListener("change",()=>{this.dispatchChange()}),this.options=a,this.select=c}setValue(a){if(Array.isArray(this.options))this.select.value=a;else{let b=Object.entries(this.options).find(([,b])=>b===a);b?this.select.value=b[0]:this.select.value=a}return super.setValue(a)}getValue(){let a=this.options;return Array.isArray(a)?a[this.select.selectedIndex]:a[this.select.value]}}class H extends C{constructor({value:a="#ffffff"}){super();let b=document.createElement("input");b.type="color",b.value=this._getColorHex(a),this.colorInput=b,this._value=a,b.addEventListener("input",()=>{let a=b.value;this._value.isColor?this._value.setHex(parseInt(a.slice(1),16)):this._value=a,this.dispatchChange()}),this.domElement.appendChild(b)}setValue(a){let b=this._getColorHex(a);return this.colorInput.value=b,this._value&&this._value.isColor?this._value.setHex(parseInt(b.slice(1),16)):this._value=a,super.setValue(a)}_getColorHex(a){return a&&a.isColor&&(a=a.getHex()),"number"==typeof a?a="#"+a.toString(16).padStart(6,"0"):"string"==typeof a&&"#"!==a[0]&&(a="#"+a),a}getValue(){let a=this._value;return"string"==typeof a&&(a=parseInt(a.slice(1),16)),a}}class I extends C{constructor({text:a="Button",value:b=()=>{}}){super();let c=document.createElement("button");c.textContent=a,c.onclick=b,this.domElement.appendChild(c)}}class J extends C{constructor({value:a=""}){super();let b=document.createElement("input");b.type="text",b.value=a,this.input=b,b.addEventListener("input",()=>{this.dispatchChange()}),this.domElement.appendChild(b)}setValue(a){return this.input.value=a,super.setValue(a)}getValue(){return this.input.value}}class K{constructor(a,b){this.parameters=a,this.paramList=new t(b),this.paramList.setCollapsible(!0),this.objects=[]}close(){return this.paramList.close(),this}name(a){return this.paramList.setValue(0,a),this}show(){return this.paramList.show(),this}hide(){return this.paramList.hide(),this}add(a,b,...c){let d=typeof a[b],e=null;return"object"==typeof c[0]?e=this.addSelect(a,b,c[0]):"number"===d?e=c.length>=2?this.addSlider(a,b,...c):this.addNumber(a,b,...c):"boolean"===d?e=this.addBoolean(a,b):"string"===d?e=this.addString(a,b):"function"===d&&(e=this.addButton(a,b,...c)),e}_addInfo(a,b){a.info=c=>(x(b,c),a)}_addParameter(a,b,c,d){d.data[0].title=b,c.name=a=>(d.data[0].title=a,d.data[0].childNodes.length>0&&3===d.data[0].firstChild.nodeType?d.data[0].firstChild.textContent=a:d.data[0].insertBefore(document.createTextNode(a),d.data[0].firstChild),c),this._addInfo(c,d.data[0]),c.listen=()=>{let d=()=>{let e=c.getValue(),f=a[b];e!==f&&c.setValue(f),requestAnimationFrame(d)};return requestAnimationFrame(d),c},this._registerParameter(a,b,c,d)}_registerParameter(a,b,c,d){this.objects.push({object:a,key:b,editor:c,subItem:d}),c.addEventListener("show",()=>d.show()),c.addEventListener("hide",()=>d.hide())}addString(a,b){let c=new J({value:a[b]});c.addEventListener("change",({value:c})=>{a[b]=c});let d=u();d.textContent=b;let e=new t(d,c.domElement);return this.paramList.add(e),e.domElement.firstChild.classList.add("actionable"),this._addParameter(a,b,c,e),c}addFolder(a){let b=new K(this.parameters,a);return this.paramList.add(b.paramList),b}addBoolean(a,b){let c=new E({value:a[b]});c.addEventListener("change",({value:c})=>{a[b]=c});let d=u();d.textContent=b;let e=new t(d,c.domElement);this.paramList.add(e);let f=e.domElement.firstChild;return f.classList.add("actionable"),f.addEventListener("click",a=>{if(a.target.closest("label"))return;let b=f.querySelector('input[type="checkbox"]');b&&(b.checked=!b.checked,b.dispatchEvent(new Event("change")))}),this._addParameter(a,b,c,e),c}addSelect(a,b,c){let d=new G({options:c,value:a[b]});d.addEventListener("change",({value:c})=>{a[b]=c});let e=u();e.textContent=b;let f=new t(e,d.domElement);return this.paramList.add(f),f.domElement.firstChild.classList.add("actionable"),this._addParameter(a,b,d,f),d}addColor(a,b){let c=new H({value:a[b]});c.addEventListener("change",({value:c})=>{a[b]=c});let d=u();d.textContent=b;let e=new t(d,c.domElement);return this.paramList.add(e),e.domElement.firstChild.classList.add("actionable"),this._addParameter(a,b,c,e),c}addSlider(a,b,c=0,d=1,e=.01){let f=new F({value:a[b],min:c,max:d,step:e});f.addEventListener("change",({value:c})=>{a[b]=c});let g=u();g.textContent=b;let h=new t(g,f.domElement);return this.paramList.add(h),h.domElement.firstChild.classList.add("actionable"),this._addParameter(a,b,f,h),f}addNumber(a,b,...c){let d=a[b],[e,f]=c,g=new D({value:d,min:e,max:f});g.addEventListener("change",({value:c})=>{a[b]=c});let h=u();h.textContent=b;let i=new t(h,g.domElement);return this.paramList.add(i),i.domElement.firstChild.classList.add("actionable"),this._addParameter(a,b,g,i),g}addButton(a,b){let c=a[b],d=new I({text:b,value:c});d.addEventListener("change",({value:c})=>{a[b]=c});let e=new t(d.domElement);return e.itemRow.childNodes[0].style.gridColumn="1 / -1",this.paramList.add(e),e.domElement.firstChild.classList.add("actionable"),d.name=a=>{let b=d.domElement.childNodes[0];return b.childNodes.length>0&&3===b.firstChild.nodeType?b.firstChild.textContent=a:b.insertBefore(document.createTextNode(a),b.firstChild),d},this._addInfo(d,d.domElement.childNodes[0]),this._registerParameter(a,b,d,e),d}}class L extends r{constructor(a={}){super(a.name||"Parameters",a);let b=new s("Property","Value");b.domElement.classList.add("parameters"),b.setGridStyle("minmax(0, .5fr) minmax(0, 1fr)"),b.domElement.style.minWidth="300px";let c=document.createElement("div");c.className="list-scroll-wrapper",c.appendChild(b.domElement),this.content.appendChild(c),this.paramList=b,this.groups=[]}createGroup(a){let b=new K(this,a);return this.paramList.add(b.paramList),this.groups.push(b),b}}var M={get url(){return a.F("node_modules/three/examples/jsm/inspector/tabs/Settings.js")},env:{DEV:!1,PROD:!0,MODE:"production",BASE_URL:"/melec-pmtne/course/",SSR:!1}};let N=[{name:"Color Grading",url:"../extensions/color-grading/ColorGrading.js"},{name:"TSL Graph",url:"../extensions/tsl-graph/TSLGraphEditor.js"}],O=d.MV.prototype.init;function P(a){a?d.MV.prototype.init=async function(){if(!0!==this.backend.isWebGLBackend){let a=this.backend.parameters;this.backend=new d.UM(a)}return O.call(this)}:d.MV.prototype.init=O}let Q=null;function R(){if(null!==Q)return Q;let a=n("settings");return(Q={forceWebGL:void 0!==a.forceWebGL&&a.forceWebGL,captureStackTrace:void 0!==a.captureStackTrace&&a.captureStackTrace,activeExtensions:void 0!==a.activeExtensions?a.activeExtensions:{},storage:void 0!==a.storage?a.storage:"url"}).forceWebGL&&P(!0),Q.captureStackTrace&&(b.Node.captureStackTrace=!0),Q}function S(){o("settings",{forceWebGL:Q.forceWebGL,captureStackTrace:Q.captureStackTrace,activeExtensions:Q.activeExtensions,storage:Q.storage})}R();class T extends L{constructor(){super({name:"Settings"}),this.extensions={};let a=R(),c=this.createGroup("Renderer");c.add(a,"forceWebGL").name("Force WebGL").onChange(a=>{P(a),S(),location.reload()}),c.add(a,"captureStackTrace").name("Capture Stack Trace").onChange(a=>{b.Node.captureStackTrace=a,S(),location.reload()}),this.createGroup("Render Modes").add({overdraw:!1},"overdraw").name("Overdraw").onChange(a=>{this.inspector.overdraw=a}).info("Shows how many times each pixel is shaded.")}init(){let a=this.createGroup("Extensions"),b=this.createGroup("Storage"),c=R();b.add(c,"storage",{"URL Session":"url","Keep across Origin":"origin"}).name("Save Settings").onChange(()=>{S()}).info(`
Defines how the **Inspector** preferences and states are stored in the browser.

**URL Session**
Saves state based on the exact URL. It will reset the settings whenever the URL changes.

**Keep across Origin**
Shares the same state across any page within the current origin.`),b.add({clear:()=>{localStorage.removeItem("threejs-inspector"),location.reload()}},"clear").name("Clear Settings"),this._getExtensions().then(b=>{for(let c of b)c.active=!1,c.loaded=!1,c.tab=null,this.extensions[c.name]=c,c.ui=a.add({[c.name]:!1},c.name).onChange(async a=>{this.setActiveExtension(c.name,a),a?Q.activeExtensions[c.name]={name:c.name,url:c.url}:delete Q.activeExtensions[c.name],this._updateExtensionUI(c),S()}),void 0!==Q.activeExtensions[c.name]&&c.ui.setValue(!0)})}async setActiveExtension(a,b){let c=this.extensions[a],d=this.inspector;c&&(b?await this._loadExtension(d,c):await this._unloadExtension(d,c))}_updateExtensionUI(a){a.active&&void 0===Q.activeExtensions[a.name]?(a.ui.checkbox.checked=!0,a.ui.domElement.style.setProperty("--accent-color","var(--color-green)")):a.ui.domElement.style.removeProperty("--accent-color")}async _unloadExtension(a,b){!1!==b.active&&(a.removeTab(b.tab),b.active=!1,b.loaded=!1,b.tab=null,this._updateExtensionUI(b),this.dispatchEvent({type:"extensionremoved",name:b.name}))}async _loadExtension(a,b){if(!0===b.active)return;b.active=!0,new URL(b.url,M.url).href;let c=await Promise.resolve().then(()=>{let a=Error("Cannot find module as expression is too dynamic");throw a.code="MODULE_NOT_FOUND",a}),d=Object.keys(c),e=new c[d[0]];a.addTab(e),b.loaded=!0,b.tab=e,this._updateExtensionUI(b),this.dispatchEvent({type:"extensionadded",name:b.name,tab:e})}async _getExtensions(){return N}}let U=new c.wq,V='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><polyline points="5 8 1 12 5 16"></polyline><polyline points="19 8 23 12 19 16"></polyline></svg>',W='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>',X='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',Y=(0,b.Fn)(([a,c,d])=>{let e=(0,b.uniform)(0);(0,b.OnMaterialUpdate)(()=>{let{width:a,height:b}=c.value;e.value=a/b});let f=d.div(e),g=a.sub(.5),h=(0,b.vec2)(g.x.mul(f),g.y).add(.5),i=(0,b.vec2)(g.x,g.y.div(f)).add(.5),j=d.greaterThan(e).select(h,i),k=(0,b.step)(0,j.x).mul((0,b.step)(j.x,1)).mul((0,b.step)(0,j.y)).mul((0,b.step)(j.y,1));return(0,b.vec3)(j,k)});class Z extends r{constructor(a={}){super("Viewer",a),this.content.style.overflow="hidden",this.maximizedByFullscreenButton=!1;let b=document.createElement("div");b.className="toolbar";let c=document.createElement("button");c.className="viewer-back-btn",c.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>',c.title="Back",c.style.display="none",b.appendChild(c);let d=document.createElement("span");d.textContent="View:",b.appendChild(d);let e=document.createElement("select");e.className="select",e.style.width="200px";let f=document.createElement("option");f.value="list",f.textContent="List",e.appendChild(f),b.appendChild(e);let g=new s("Viewer","Name");g.setGridStyle("150px minmax(200px, 2fr)"),g.domElement.style.minWidth="400px",this.nodeList=g,this.content.appendChild(b);let h=document.createElement("div");h.className="list-scroll-wrapper",h.style.flexGrow="1",h.style.overflowY="auto",h.style.minHeight="0",h.appendChild(g.domElement),this.content.appendChild(h);let i=document.createElement("div");i.className="full-viewer-container",i.style.touchAction="none",this.content.appendChild(i);let j=new t("User Defined");j.setCollapsible(!0),g.add(j),this.itemLibrary=new Map,this.folderLibrary=new Map,this.canvasNodes=new Map,this.currentDataList=[],this.nodes=j,this.scrollWrapper=h,this.fullViewerContainer=i,this.select=e,this.backBtn=c,this.activeFullNodeId=null,this.pendingRestoreView=!0,this.splitActive=!1,this.splitCanvasData=null,this.splitOverlay=null,this.splitLine=null,this.splitQuad=null,this.splitMaterial=null,this.splitUniforms=null,this.splitCanvas=null,this.splitCanvasTarget=null,c.addEventListener("click",()=>{this.splitActive&&this.stopSplitMode(),e.value="list",this.showListView(),this.maximizedByFullscreenButton&&(this.profiler&&this.profiler.panel.classList.contains("maximized")&&this.profiler.toggleMaximize(),this.maximizedByFullscreenButton=!1),this.saveLastView()}),e.addEventListener("change",()=>{let a=e.value;"list"===a?this.showListView():this.showNodeView(a),this.saveLastView()}),this.isDraggingThumbnail=!1,this.activeSourceCanvas=null,this.activePointerIds=new Set;let k=a=>{if(!this.isDraggingThumbnail||!this.activeSourceCanvas)return;let b=this.inspector.getRenderer();a.isForwarded||(a.stopImmediatePropagation(),a.preventDefault(),this.forwardEvent(a,this.activeSourceCanvas,b.domElement),("pointerup"===a.type||"pointercancel"===a.type)&&(this.activePointerIds.delete(a.pointerId),0===this.activePointerIds.size&&(this.isDraggingThumbnail=!1,this.activeSourceCanvas=null)))};window.addEventListener("pointermove",k,!0),window.addEventListener("pointerup",k,!0),window.addEventListener("pointercancel",k,!0)}getFolder(a){let b=this.folderLibrary.get(a);return void 0===b&&((b=new t(a)).setCollapsible(!0),this.folderLibrary.set(a,b),this.nodeList.add(b)),b}hide(){super.hide(),this.maximizedByFullscreenButton=!1,this.isDraggingThumbnail=!1,this.activeSourceCanvas=null,this.activePointerIds.clear(),this.splitActive&&this.stopSplitMode()}addNodeItem(a){let b=this.itemLibrary.get(a.id);if(void 0===b){let c=a.name,d=a.canvasTarget.domElement,e=document.createElement("div");e.className="node-canvas-wrapper",e.style.position="relative",e.style.display="inline-block",e.style.width="140px",e.style.height="140px",e.style.touchAction="none";let f=document.createElement("button");f.className="node-canvas-detach-btn",f.title="View full size",f.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>',f.onclick=b=>{b.stopPropagation(),this.splitActive&&this.stopSplitMode(),this.select.value=a.id,this.showNodeView(a.id),this.saveLastView()};let g=document.createElement("button");g.className="node-canvas-fullscreen-btn",g.title="Fullscreen view",g.innerHTML=W,g.onclick=b=>{b.stopPropagation(),this.splitActive&&this.splitCanvasData===a&&this.splitFullscreen?this.stopSplitMode():(this.splitFullscreen=!0,this.startSplitMode(a))};let h=document.createElement("button");h.className="node-canvas-split-btn",h.title="Interactive split screen",h.innerHTML=V,h.onclick=b=>{b.stopPropagation(),this.splitActive&&this.splitCanvasData===a&&!this.splitFullscreen?this.stopSplitMode():(this.splitFullscreen=!1,this.startSplitMode(a))},e.appendChild(d),e.appendChild(f),e.appendChild(g),e.appendChild(h),this.setupEventForwarding(d),a.domElement=d,a.wrapperElement=e,a.splitBtn=h,a.fullscreenBtn=g,(b=new t(e,c)).itemRow.children[1].style["justify-content"]="flex-start",this.itemLibrary.set(a.id,b)}return b}setupEventForwarding(a){a.style.touchAction="none";let b=b=>{let c=this.inspector.getRenderer();if(!c||!c.domElement)return;let d=c.domElement;this.isDraggingThumbnail=!0,this.activeSourceCanvas=a,this.activePointerIds.add(b.pointerId),this.forwardEvent(b,a,d)};a.addEventListener("pointerdown",b);let c=b=>{let c=this.inspector.getRenderer();c&&c.domElement&&(b.preventDefault(),b.stopPropagation(),this.forwardEvent(b,a,c.domElement))};a.addEventListener("wheel",c,{passive:!1});let d=b=>{let c=this.inspector.getRenderer();c&&c.domElement&&(b.stopPropagation(),"contextmenu"===b.type&&b.preventDefault(),this.forwardEvent(b,a,c.domElement))};a.addEventListener("click",d),a.addEventListener("dblclick",d),a.addEventListener("contextmenu",d)}forwardEvent(a,b,c){let d,e=b.getBoundingClientRect(),f=c.getBoundingClientRect(),g=(a.clientX-e.left)/e.width,h=(a.clientY-e.top)/e.height,i=f.left+g*f.width,j=f.top+h*f.height,k=i+window.scrollX,l=j+window.scrollY,m={bubbles:!0,cancelable:!0,view:window,clientX:i,clientY:j,screenX:i+window.screenX,screenY:j+window.screenY,pageX:k,pageY:l,ctrlKey:a.ctrlKey,shiftKey:a.shiftKey,altKey:a.altKey,metaKey:a.metaKey,buttons:a.buttons,button:a.button};(d=a instanceof WheelEvent?new WheelEvent(a.type,{...m,deltaX:a.deltaX,deltaY:a.deltaY,deltaZ:a.deltaZ,deltaMode:a.deltaMode}):window.PointerEvent&&a instanceof PointerEvent?new PointerEvent(a.type,{...m,pointerId:a.pointerId,width:a.width,height:a.height,pressure:a.pressure,tiltX:a.tiltX,tiltY:a.tiltY,pointerType:a.pointerType,isPrimary:a.isPrimary}):new MouseEvent(a.type,m)).isForwarded=!0,c.dispatchEvent(d)}init(a){super.init(a);let b=()=>{let b=a.profiler.position;this.setViewMode("top"===b||"bottom"===b?"grid":"list")};a.profiler.addEventListener("resize",b),b()}setViewMode(a){this.nodeList&&("grid"===a?this.nodeList.domElement.style.minWidth="0":this.nodeList.domElement.style.minWidth="400px",this.nodeList.setViewMode(a))}showListView(){if(this.activeFullNodeId){let a=Array.from(this.canvasNodes.values()).find(a=>String(a.id)===String(this.activeFullNodeId));a&&(a.wrapperElement.appendChild(a.domElement),a.domElement.style.width="",a.domElement.style.height="",a.canvasTarget.setSize(140,140),this.inspector.getRenderer().backend.delete(a.canvasTarget)),this.activeFullNodeId=null}this.scrollWrapper.style.display="",this.fullViewerContainer.style.display="none",this.backBtn.style.display="none"}showNodeView(a){this.activeFullNodeId&&String(this.activeFullNodeId)!==String(a)&&this.showListView();let b=Array.from(this.canvasNodes.values()).find(b=>String(b.id)===String(a));if(b){this.addNodeItem(b),this.activeFullNodeId=a,this.backBtn.style.display="flex",this.scrollWrapper.style.display="none",this.fullViewerContainer.style.display="flex",this.fullViewerContainer.appendChild(b.domElement),b.domElement.style.width="100%",b.domElement.style.height="100%";let c=this.fullViewerContainer.getBoundingClientRect(),d=c.width||this.content.clientWidth,e=c.height||this.content.clientHeight-38;b.canvasTarget.setSize(d,e),this.inspector.getRenderer().backend.delete(b.canvasTarget)}}get isActive(){return!!this.splitActive||super.isActive}set isActive(a){super.isActive=a}startSplitMode(a){let e;this.profiler&&this.profiler.panel.classList.contains("visible")&&this.profiler.togglePanel(),this.splitActive=!0,this.splitCanvasData=a,this.splitX=.5;let f=this.inspector.getRenderer(),g=f.domElement,h=g.getBoundingClientRect(),i=document.fullscreenElement||this.profiler.domElement,j=i.getBoundingClientRect(),k=h.left-j.left,l=h.top-j.top;if(this.splitCanvas||(this.splitCanvas=document.createElement("canvas"),this.splitCanvas.style.position="absolute",this.splitCanvas.style.pointerEvents="none",this.splitCanvas.style.zIndex="998",this.splitCanvasTarget=new d.q3(this.splitCanvas),this.splitCanvasTarget.setPixelRatio(window.devicePixelRatio)),this.splitCanvas.style.left=`${k}px`,this.splitCanvas.style.top=`${l}px`,this.splitCanvas.style.width=`${h.width}px`,this.splitCanvas.style.height=`${h.height}px`,this.splitCanvasTarget.setSize(h.width,h.height),f.backend.delete(this.splitCanvasTarget),i.appendChild(this.splitCanvas),this.splitFullscreen)this.splitOverlay&&this.splitOverlay.parentElement&&this.splitOverlay.parentElement.removeChild(this.splitOverlay);else{if(!this.splitOverlay){let a=document.createElement("div");a.className="split-screen-overlay three-inspector";let b=document.createElement("div");b.className="split-screen-line",a.appendChild(b);let c=!1,d=a=>{if(!c)return;let d=g.getBoundingClientRect(),e=Math.max(0,Math.min(1,(a.clientX-d.left)/d.width));this.splitX=e,b.style.left=`${100*e}%`,this.splitUniforms&&this.splitUniforms.splitX&&(this.splitUniforms.splitX.value=e)};b.addEventListener("pointerdown",a=>{c=!0,b.classList.add("active"),a.preventDefault()}),window.addEventListener("pointermove",d),window.addEventListener("pointerup",()=>{c=!1,b.classList.remove("active")}),this.splitOverlay=a,this.splitLine=b}this.splitOverlay.style.left=`${k}px`,this.splitOverlay.style.top=`${l}px`,this.splitOverlay.style.width=`${h.width}px`,this.splitOverlay.style.height=`${h.height}px`,this.splitLine.style.left="50%",i.appendChild(this.splitOverlay)}this.splitUniforms||(this.splitUniforms={splitX:(0,b.uniform)(.5),viewportWidth:(0,b.uniform)(h.width)}),this.splitUniforms.splitX.value=.5,this.splitUniforms.viewportWidth.value=h.width;let m=a.inspectNode.context({getUV:()=>b.screenUV}),n=(0,b.renderOutput)((0,b.vec4)((0,b.vec3)(m),1),c.rK,f.outputColorSpace);e=this.splitFullscreen?n:(0,b.Fn)(()=>(b.screenUV.x.lessThan(this.splitUniforms.splitX).discard(),n))(),this.splitMaterial&&this.splitMaterial.dispose(),this.splitMaterial=new b.NodeMaterial,this.splitMaterial.outputNode=e,this.splitMaterial.depthTest=!1,this.splitMaterial.depthWrite=!1,this.splitQuad?this.splitQuad.material=this.splitMaterial:this.splitQuad=new b.QuadMesh(this.splitMaterial),this.updateSplitButtonsState()}stopSplitMode(){this.splitActive=!1,this.splitCanvasData=null,this.splitFullscreen=!1,this.splitOverlay&&this.splitOverlay.parentElement&&this.splitOverlay.parentElement.removeChild(this.splitOverlay),this.splitCanvas&&this.splitCanvas.parentElement&&this.splitCanvas.parentElement.removeChild(this.splitCanvas),this.updateSplitButtonsState()}updateSplitButtonsState(){for(let a of(this.splitActive?this.backBtn.style.display="":"list"===this.select.value?this.backBtn.style.display="none":this.backBtn.style.display="",this.canvasNodes.values()))a.splitBtn&&a.fullscreenBtn&&(this.splitActive&&this.splitCanvasData===a?this.splitFullscreen?(a.fullscreenBtn.classList.add("active"),a.fullscreenBtn.innerHTML=X,a.fullscreenBtn.title="Exit Fullscreen",a.splitBtn.classList.remove("active"),a.splitBtn.innerHTML=V,a.splitBtn.title="Interactive split screen"):(a.splitBtn.classList.add("active"),a.splitBtn.innerHTML=X,a.splitBtn.title="Exit Split Screen",a.fullscreenBtn.classList.remove("active"),a.fullscreenBtn.innerHTML=W,a.fullscreenBtn.title="Fullscreen view"):(a.splitBtn.classList.remove("active"),a.splitBtn.innerHTML=V,a.splitBtn.title="Interactive split screen",a.fullscreenBtn.classList.remove("active"),a.fullscreenBtn.innerHTML=W,a.fullscreenBtn.title="Fullscreen view"))}getCanvasDataByNode(a,e){let f=this.canvasNodes.get(e);if(void 0===f){var g;let h,i=document.createElement("canvas"),j=new d.q3(i);j.setPixelRatio(window.devicePixelRatio),j.setSize(140,140);let k=e.id,{path:l,name:m}=-1===(h=(g=(e.getName()||"(unnamed)").replace(/([a-z0-9])([A-Z])/g,"$1 $2").trim()).lastIndexOf("/"))?{path:"",name:g.trim()}:{path:g.substring(0,h).trim(),name:g.substring(h+1).trim()},n=(0,b.uniform)(1),o=(0,b.float)(1),p=null!==e.callback?e.callback(e.node):e.node,q=null;!0!==p.isTextureNode&&!0!==p.isPassNode&&((q=(0,b.rtt)(p)).uvNode=null,p=q);let r=p.context({getUV:a=>{let c=Y(b.screenUV,a,n),d=c.xy;return o.assign(c.z),d}}),s=(0,b.vec4)((0,b.vec3)(r),1).mul(o);s=(0,b.renderOutput)(s,c.rK,a.outputColorSpace);let t=new b.NodeMaterial;t.outputNode=s;let u=new b.QuadMesh(t);u.name="Viewer - "+m,f={id:k,name:m,path:l,node:e,inspectNode:p,rttNode:q,quad:u,canvasTarget:j,material:t,canvasAspect:n},this.canvasNodes.set(e,f)}return f}update(a){let d=a.getRenderer();if(this.splitActive){let a=d.domElement.getBoundingClientRect();if(a.width<=0||a.height<=0)return;let e=document.fullscreenElement||this.profiler.domElement,f=e.getBoundingClientRect(),g=a.left-f.left,h=a.top-f.top;this.splitCanvas.parentElement!==e&&e.appendChild(this.splitCanvas),this.splitOverlay&&!this.splitFullscreen&&this.splitOverlay.parentElement!==e&&e.appendChild(this.splitOverlay),this.splitCanvas.style.left=`${g}px`,this.splitCanvas.style.top=`${h}px`,this.splitCanvas.style.width=`${a.width}px`,this.splitCanvas.style.height=`${a.height}px`,this.splitOverlay&&!this.splitFullscreen&&(this.splitOverlay.style.left=`${g}px`,this.splitOverlay.style.top=`${h}px`,this.splitOverlay.style.width=`${a.width}px`,this.splitOverlay.style.height=`${a.height}px`),(this.splitCanvasTarget.width!==a.width||this.splitCanvasTarget.height!==a.height)&&(this.splitCanvasTarget.setSize(a.width,a.height),this.splitUniforms&&this.splitUniforms.viewportWidth&&(this.splitUniforms.viewportWidth.value=a.width),d.backend.delete(this.splitCanvasTarget));let i=d.getCanvasTarget(),j=d.getClearColor(new c.Es),k=d.getClearAlpha(),l=b.RendererUtils.resetRendererState(d);d.toneMapping=c.rK,d.outputColorSpace=c.Rg,d.setCanvasTarget(this.splitCanvasTarget),d.setClearColor(0,0),this.splitQuad.render(d),d.setCanvasTarget(i),d.setClearColor(j,k),b.RendererUtils.restoreRendererState(d,l)}let e=a.getNodes();if(e.length>0){if(!d.backend.isWebGPUBackend)return;this.isVisible||this.show()}if(!this.isActive)return;let f=e.map(a=>this.getCanvasDataByNode(d,a)),g=f.length!==this.currentDataList.length;if(!g){for(let a=0;a<f.length;a++)if(f[a].id!==this.currentDataList[a].id){g=!0;break}}if(g){let a=this.select.value;for(;this.select.options.length>1;)this.select.remove(1);for(let a of f){let b=document.createElement("option");b.value=a.id,b.textContent=a.path?`${a.path} / ${a.name}`:a.name,this.select.appendChild(b)}let b=!1;if(this.pendingRestoreView){let a=n("viewerLastView");if("list"!==a){for(let c=0;c<this.select.options.length;c++)if(this.select.options[c].textContent===a){this.select.selectedIndex=c;let a=this.select.options[c].value;this.showNodeView(a),b=!0,this.pendingRestoreView=!1;break}}else this.pendingRestoreView=!1}if(!b){let b=!1;for(let c=0;c<this.select.options.length;c++)if(this.select.options[c].value===a){this.select.selectedIndex=c,b=!0;break}b||(this.select.value="list",this.showListView())}}if(this.activeFullNodeId){let a=f.find(a=>String(a.id)===String(this.activeFullNodeId));if(a){let b=this.fullViewerContainer.getBoundingClientRect(),c=b.width||this.content.clientWidth,e=b.height||this.content.clientHeight-38;(a.canvasTarget.domElement.width!==c||a.canvasTarget.domElement.height!==e)&&(a.canvasTarget.setSize(c,e),d.backend.delete(a.canvasTarget))}}for(let a of[...this.currentDataList])if(this.itemLibrary.has(a.id)&&-1===f.indexOf(a)){let b=this.itemLibrary.get(a.id),c=b.parent;c.remove(b),this.folderLibrary.has(c.data[0])&&0===c.children.length&&(c.parent.remove(c),this.folderLibrary.delete(c.data[0])),this.itemLibrary.delete(a.id)}let h={};for(let a of f){let e=this.addNodeItem(a),f=d.getCanvasTarget(),g=a.path;if(g){let a=this.getFolder(g);void 0===h[g]&&(h[g]=0),(null===a.parent||e.parent!==a||a.children.indexOf(e)!==h[g])&&a.add(e),h[g]++}else e.parent||this.nodes.add(e);let i=[],j=f.getDrawingBufferSize(U);a.inspectNode.traverse(a=>{if(a.isRTTNode&&!0===a.autoResize){let b=a.width,c=a.height;a.width=j.width,a.height=j.height,a.setSize(j.width,j.height),i.push({node:a,oldWidth:b,oldHeight:c})}});let k=b.RendererUtils.resetRendererState(d);for(let e of(d.toneMapping=c.rK,d.outputColorSpace=c.Rg,d.setCanvasTarget(a.canvasTarget),a.canvasAspect&&(a.canvasAspect.value=a.canvasTarget.domElement.width/a.canvasTarget.domElement.height),a.quad.render(d),d.setCanvasTarget(f),b.RendererUtils.restoreRendererState(d,k),i))e.node.width=e.oldWidth,e.node.height=e.oldHeight}this.currentDataList=f}setActive(a){super.setActive(a)}saveLastView(){if("list"===this.select.value)o("viewerLastView","list");else{let a=this.select.options[this.select.selectedIndex];a&&o("viewerLastView",a.textContent)}}dispose(){for(let a of(this.splitActive&&this.stopSplitMode(),this.splitCanvas&&(this.splitCanvas.parentElement&&this.splitCanvas.parentElement.removeChild(this.splitCanvas),this.splitCanvas=null),this.splitCanvasTarget&&(this.splitCanvasTarget.dispose(),this.splitCanvasTarget=null),this.splitMaterial&&(this.splitMaterial.dispose(),this.splitMaterial=null),this.canvasNodes.values()))a.canvasTarget.dispose(),a.material.dispose(),null!==a.rttNode&&a.rttNode.dispose();this.canvasNodes.clear(),super.dispose()}}class $ extends r{constructor(a={}){super("Timeline",a),this.content.style.overflow="hidden",this.isRecording=!1,this.frames=[],this.baseTriangles=0,this.currentFrame=null,this.isHierarchicalView=!0,this.activeBlocks=new Map,this.domPool=[],this.originalBackend=null,this.originalMethods=new Map,this.renderer=null,this.graph=new l(500),this.graph.addLine("fps","var( --color-fps )"),this.graph.addLine("calls","var( --color-call )"),this.graph.addLine("triangles","var( --color-red )"),this.buildHeader(),this.buildUI(),window.addEventListener("resize",()=>{this.isActive&&!this.isRecording&&this.frames.length>0&&this.renderSlider()})}init(a){super.init(a),this.profiler.addEventListener("resize",()=>{this.isActive&&!this.isRecording&&this.frames.length>0&&this.renderSlider()})}setActive(a){super.setActive(a),a&&!this.isRecording&&this.frames.length>0&&this.renderSlider()}buildHeader(){let a=document.createElement("div");a.className="toolbar",this.recordButton=document.createElement("button"),this.recordButton.className="console-copy-button",this.recordButton.title="Record",this.recordButton.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4" fill="currentColor"></circle></svg>',this.recordButton.style.padding="0 10px",this.recordButton.style.lineHeight="24px",this.recordButton.style.display="flex",this.recordButton.style.alignItems="center",this.recordButton.addEventListener("click",()=>this.toggleRecording());let b=document.createElement("button");b.className="console-copy-button",b.title="Clear",b.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>',b.style.padding="0 10px",b.style.lineHeight="24px",b.style.display="flex",b.style.alignItems="center",b.addEventListener("click",()=>this.clear()),this.viewModeSelect=document.createElement("select"),this.viewModeSelect.className="select",this.viewModeSelect.style.width="120px",this.viewModeSelect.style.marginRight="10px";let c=document.createElement("option");c.value="hierarchy",c.textContent="Hierarchy",this.viewModeSelect.appendChild(c);let d=document.createElement("option");d.value="counts",d.textContent="Count",this.viewModeSelect.appendChild(d),this.viewModeSelect.value=this.isHierarchicalView?"hierarchy":"counts",this.viewModeSelect.addEventListener("change",()=>{this.isHierarchicalView="hierarchy"===this.viewModeSelect.value,void 0!==this.selectedFrameIndex&&-1!==this.selectedFrameIndex&&this.selectFrame(this.selectedFrameIndex)}),this.recordRefreshButton=document.createElement("button"),this.recordRefreshButton.className="console-copy-button",this.recordRefreshButton.title="Refresh & Record",this.recordRefreshButton.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><circle cx="12" cy="12" r="3" fill="currentColor"></circle></svg>',this.recordRefreshButton.style.padding="0 10px",this.recordRefreshButton.style.lineHeight="24px",this.recordRefreshButton.style.display="flex",this.recordRefreshButton.style.alignItems="center",this.recordRefreshButton.addEventListener("click",()=>{let a=n("timeline");a.recording=!0,o("timeline",a),window.location.reload()}),this.exportButton=document.createElement("button"),this.exportButton.className="console-copy-button",this.exportButton.title="Export",this.exportButton.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',this.exportButton.style.padding="0 10px",this.exportButton.style.lineHeight="24px",this.exportButton.style.display="flex",this.exportButton.style.alignItems="center",this.exportButton.addEventListener("click",()=>this.exportData());let e=document.createElement("div");e.className="console-buttons-group",e.appendChild(this.recordButton),e.appendChild(this.recordRefreshButton),e.appendChild(this.exportButton),e.appendChild(b);let f=document.createElement("div");f.style.display="flex",f.style.alignItems="center",f.style.color="var(--text-primary)",f.style.alignSelf="center",this.frameInfo=document.createElement("span"),this.frameInfo.style.display="inline-flex",this.frameInfo.style.alignItems="center",this.frameInfo.style.marginLeft="5px",this.frameInfo.style.fontFamily="monospace",this.frameInfo.style.color="var(--text-secondary)",this.frameInfo.style.fontSize="12px",f.appendChild(this.viewModeSelect),f.appendChild(this.frameInfo),a.appendChild(f),a.appendChild(e),this.content.appendChild(a)}buildUI(){let a=document.createElement("div");a.style.display="flex",a.style.flexDirection="column",a.style.flex="1",a.style.minHeight="0",a.style.marginTop="10px",a.style.width="100%";let b=document.createElement("div");b.style.height="60px",b.style.minHeight="60px",b.style.borderBottom="1px solid var(--border-color)",b.style.backgroundColor="var(--background-color)",this.graphSlider=document.createElement("div"),this.graphSlider.style.height="100%",this.graphSlider.style.margin="0 10px",this.graphSlider.style.position="relative",this.graphSlider.style.cursor="crosshair",this.graphSlider.style.touchAction="none",b.appendChild(this.graphSlider),this.graph.domElement.style.width="0",this.graph.domElement.style.minWidth="100%",this.graph.domElement.style.height="100%",this.graphSlider.appendChild(this.graph.domElement),this.hoverIndicator=document.createElement("div"),this.hoverIndicator.style.position="absolute",this.hoverIndicator.style.top="0",this.hoverIndicator.style.bottom="0",this.hoverIndicator.style.width="1px",this.hoverIndicator.style.backgroundColor="rgba(255, 255, 255, 0.3)",this.hoverIndicator.style.pointerEvents="none",this.hoverIndicator.style.display="none",this.hoverIndicator.style.zIndex="9",this.hoverIndicator.style.transform="translateX(-50%)",this.graphSlider.appendChild(this.hoverIndicator),this.playhead=document.createElement("div"),this.playhead.style.position="absolute",this.playhead.style.top="0",this.playhead.style.bottom="0",this.playhead.style.width="2px",this.playhead.style.backgroundColor="var(--color-red)",this.playhead.style.boxShadow="0 0 4px rgba(255,0,0,0.5)",this.playhead.style.pointerEvents="none",this.playhead.style.display="none",this.playhead.style.zIndex="10",this.playhead.style.transform="translateX(-50%)",this.graphSlider.appendChild(this.playhead);let c=document.createElement("div");c.style.position="absolute",c.style.top="0",c.style.left="50%",c.style.transform="translate(-50%, 0)",c.style.width="0",c.style.height="0",c.style.borderLeft="6px solid transparent",c.style.borderRight="6px solid transparent",c.style.borderTop="8px solid var(--color-red)",this.playhead.appendChild(c),this.graphSlider.tabIndex=0,this.graphSlider.style.outline="none";let d=!1,e=a=>{if(this.isRecording||0===this.frames.length)return;let b=this.graphSlider.getBoundingClientRect(),c=a.clientX-b.left;c=Math.max(0,Math.min(c,b.width)),this.fixedScreenX=c;let d=this.graph.lines.calls.points.length;if(0===d)return;let e=b.width/(this.graph.maxPoints-1),f=Math.round((c-(b.width-(d-1)*e))/e);(f=Math.max(0,Math.min(f,d-1)))>=d-2?this.isTrackingLatest=!0:this.isTrackingLatest=!1;let g=f;this.frames.length>d&&(g+=this.frames.length-d),this.playhead.style.display="block",this.selectFrame(g)};this.graphSlider.addEventListener("pointerdown",a=>{this.isRecording||(d=!0,this.isManualScrubbing=!0,this.graphSlider.focus(),e(a))}),this.graphSlider.addEventListener("pointerenter",()=>{this.frames.length>0&&!this.isRecording&&(this.hoverIndicator.style.display="block")}),this.graphSlider.addEventListener("pointerleave",()=>{this.hoverIndicator.style.display="none"}),this.graphSlider.addEventListener("pointermove",a=>{if(0===this.frames.length||this.isRecording)return;let b=this.graphSlider.getBoundingClientRect(),c=a.clientX-b.left;c=Math.max(0,Math.min(c,b.width));let d=this.graph.lines.calls.points.length;if(d>0){let a=b.width/(this.graph.maxPoints-1),e=b.width-(d-1)*a,f=Math.round((c-e)/a),g=e+(f=Math.max(0,Math.min(f,d-1)))*a;g=Math.max(1,Math.min(g,b.width-1)),this.hoverIndicator.style.left=g+"px"}else{let a=Math.max(1,Math.min(c,b.width-1));this.hoverIndicator.style.left=a+"px"}}),this.graphSlider.addEventListener("keydown",a=>{if(0===this.frames.length||this.isRecording)return;let b=this.selectedFrameIndex;if("ArrowLeft"===a.key?(b=Math.max(0,this.selectedFrameIndex-1),a.preventDefault()):"ArrowRight"===a.key&&(b=Math.min(this.frames.length-1,this.selectedFrameIndex+1),a.preventDefault()),b!==this.selectedFrameIndex){this.selectFrame(b);let a=this.graph.lines.calls.points.length;if(a>0){let c=b;this.frames.length>a&&(c=b-(this.frames.length-a)),c>=a-2?this.isTrackingLatest=!0:this.isTrackingLatest=!1;let d=this.graphSlider.getBoundingClientRect(),e=d.width/(this.graph.maxPoints-1),f=d.width-(a-1)*e;this.fixedScreenX=f+c*e}}}),window.addEventListener("pointermove",a=>{if(d){e(a);let b=this.graphSlider.getBoundingClientRect(),c=a.clientX-b.left;c=Math.max(0,Math.min(c,b.width));let d=this.graph.lines.calls.points.length;if(d>0){let a=b.width/(this.graph.maxPoints-1),e=b.width-(d-1)*a,f=Math.round((c-e)/a),g=e+(f=Math.max(0,Math.min(f,d-1)))*a;g=Math.max(1,Math.min(g,b.width-1)),this.hoverIndicator.style.left=g+"px"}else{let a=Math.max(1,Math.min(c,b.width-1));this.hoverIndicator.style.left=a+"px"}}}),window.addEventListener("pointerup",()=>{d=!1,this.isManualScrubbing=!1}),a.appendChild(b);let f=document.createElement("div");f.style.flex="1",f.style.display="flex",f.style.flexDirection="column",f.style.overflow="hidden",this.timelineTrack=document.createElement("div"),this.timelineTrack.style.flex="1",this.timelineTrack.style.overflowY="auto",this.timelineTrack.style.margin="10px",this.timelineTrack.style.marginTop="8px",this.timelineTrack.style.backgroundColor="var(--background-color)",this.timelineTrack.style.position="relative",f.appendChild(this.timelineTrack),this.timelineContent=document.createElement("div"),this.timelineContent.style.position="relative",this.timelineContent.style.width="100%",this.timelineTrack.appendChild(this.timelineContent),this.timelineTrack.addEventListener("scroll",()=>{!this.isRecording&&this.frames.length>0&&this.updateVisibleBlocks()}),a.appendChild(f),this.content.appendChild(a)}setRenderer(a){this.renderer=a;let b=n("timeline");b.recording&&(b.recording=!1,o("timeline",b),this.toggleRecording())}toggleRecording(){this.renderer?(this.isRecording=!this.isRecording,this.isRecording?(this.recordButton.title="Stop",this.recordButton.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>',this.recordButton.style.color="var(--color-red)",this.startRecording()):(this.recordButton.title="Record",this.recordButton.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="4" fill="currentColor"></circle></svg>',this.recordButton.style.color="",this.stopRecording(),this.renderSlider())):console.warn("Timeline: No renderer defined.")}startRecording(){this.frames=[],this.currentFrame=null,this.selectedFrameIndex=-1,this.fixedScreenX=0,this.isTrackingLatest=!0,this.isManualScrubbing=!1,this.clear(),this.frameInfo.textContent="Recording...";let a=this.renderer.backend;for(let b of Object.getOwnPropertyNames(Object.getPrototypeOf(a)).filter(a=>"constructor"!==a)){let c=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(a),b);if(c&&(c.get||c.set))continue;let d=a[b];"function"==typeof d&&"string"==typeof b&&(this.originalMethods.set(b,d),a[b]=(...c)=>{if(b.toLowerCase().includes("timestamp")||b.startsWith("get")||b.startsWith("set")||b.startsWith("has")||b.startsWith("_")||b.startsWith("needs"))return d.apply(a,c);let e=this.renderer.info.frame;if(!this.currentFrame||this.currentFrame.id!==e){if(this.currentFrame){this.resolveIndirectTriangles(this.currentFrame),this.currentFrame.fps=this.renderer.inspector?this.renderer.inspector.fps:0,isFinite(this.currentFrame.fps)||(this.currentFrame.fps=0);let a=this.currentFrame.triangles||0;if(a>this.baseTriangles){let b=this.baseTriangles;if(this.baseTriangles=a,b>0){let a=b/this.baseTriangles,c=this.graph.lines.triangles.points;for(let b=0;b<c.length;b++)c[b]*=a}}let b=this.baseTriangles>0?a/this.baseTriangles*60:0;this.graph.addPoint("calls",this.currentFrame.calls.length),this.graph.addPoint("fps",this.currentFrame.fps),this.graph.addPoint("triangles",b),this.graph.update()}this.currentFrame={id:e,calls:[],fps:0,triangles:0,indirectDraws:[]},this.frames.push(this.currentFrame),this.frames.length>500&&this.frames.shift()}let f={method:b,target:c[0]},g=this.getCallDetail(b,c);if(g){if(f.details=g,void 0!==g.triangles)this.currentFrame.triangles+=g.triangles;else if(!0===g.indirect){let a=c[0];this.currentFrame.indirectDraws.push({details:g,attribute:a.getIndirect(),offset:a.getIndirectOffset()})}}return this.currentFrame.calls.push(f),d.apply(a,c)})}}stopRecording(){if(this.originalMethods.size>0){let a=this.renderer.backend;for(let[b,c]of this.originalMethods.entries())a[b]=c;this.originalMethods.clear(),this.currentFrame&&(this.resolveIndirectTriangles(this.currentFrame),this.currentFrame.fps=this.renderer.inspector?this.renderer.inspector.fps:0)}}resolveIndirectTriangles(a){let b=a.indirectDraws;if(!b||0===b.length)return;a.indirectDraws=null;let c=new Map;for(let a of b)!1===c.has(a.attribute)&&c.set(a.attribute,this.renderer.getArrayBufferAsync(a.attribute));Promise.all(b.map(a=>c.get(a.attribute))).then(c=>{for(let d=0;d<b.length;d++){let e=b[d],f=new Uint32Array(c[d]),g=Array.isArray(e.offset)?e.offset:[e.offset],h=0;for(let a of g){let b=a/4;h+=Math.floor(f[b]/3)*f[b+1]}e.details.triangles=h,a.triangles+=h}!1===this.isRecording&&this.frames.includes(a)&&this.renderSlider()})}clear(){this.frames=[],this.clearActiveBlocks(),this.timelineContent.innerHTML="",this.timelineContent.style.height="0px",this.playhead.style.display="none",this.frameInfo.textContent="",this.baseTriangles=0,this.graph.lines.calls.points=[],this.graph.lines.fps.points=[],this.graph.lines.triangles.points=[],this.graph.resetLimit(),this.graph.update()}exportData(){if(0===this.frames.length)return;let a=new Blob([JSON.stringify(this.frames,null,"	")],{type:"application/json"}),b=URL.createObjectURL(a),c=document.createElement("a");c.href=b,c.download="threejs-timeline.json",c.click(),URL.revokeObjectURL(b)}getRenderTargetDetails(a){let b=a.textures,d=[],e=a=>{switch(a.type){case c.tr:case c.Zi:return"8";case c.Fh:case c.Za:case c.HN:case c.F9:case c.Fi:return"16";case c._h:case c.MC:case c.h5:case c.bH:case c.CV:case c._L:return"32";default:return"?"}},f=a=>{switch(a.format){case c.jL:return"a";case c.Tr:case c.at:return"r";case c.V9:case c.PB:return"rg";case c.rs:case c.Sa:return"rgb";case c.tF:return"depth";case c.nE:return"depth-stencil";case c.W1:case c.Hi:default:return"rgba"}};for(let a=0;a<b.length;a++){let c=b[a],g=e(c),h=f(c),i=`[${a}]`;c.name&&!(c.isDepthTexture&&"depth"===c.name)&&(i+=` ${c.name}`),i+=` ${h} ${g} bpc`,d.push(i)}let g={target:a.name||"RenderTarget",[`attachments(${b.length})`]:"\n"+d.join("\n")};return a.depthTexture&&(g.depth=`${e(a.depthTexture)} bpc`),g}getCallDetail(a,b){switch(a){case"draw":{let a=b[0],c={object:a.object.name||a.object.type,material:a.material.name||a.material.type,geometry:a.geometry.name||a.geometry.type};if(a.getDrawParameters){let b=a.getDrawParameters();b&&(a.object.isMesh||a.object.isSprite)&&(!0===this.renderer.backend.isWebGPUBackend&&null!==a.getIndirect()?c.indirect=!0:(c.triangles=b.vertexCount/3,a.object.count>1&&(c.instance=a.object.count,c["triangles per instance"]=c.triangles,c.triangles*=c.instance)))}return c}case"beginRender":{let a=b[0],c={scene:this.renderer.inspector.currentRender.name||"unknown",camera:a.camera.name||a.camera.type};return a.renderTarget&&!a.renderTarget.isPostProcessingRenderTarget?Object.assign(c,this.getRenderTargetDetails(a.renderTarget)):c.target="CanvasTarget",c}case"beginCompute":return{compute:this.renderer.inspector.currentCompute.name||"unknown"};case"compute":{let a=b[1],c=b[2],d=b[4]||a.dispatchSize||a.count,e=a.name||a.type||"unknown",f=0;return c&&(f=c.length),{node:e,bindings:f,dispatch:d.isIndirectStorageBufferAttribute?"indirect":Array.isArray(d)?d.join(", "):d}}case"updateBinding":return{group:b[0].name||"unknown"};case"clear":{let a=b[3],c={color:b[0],depth:b[1],stencil:b[2]};if(a.renderTarget&&!a.renderTarget.isPostProcessingRenderTarget){let b=this.getRenderTargetDetails(a.renderTarget);b.depth&&(b["depth texture"]=b.depth,delete b.depth),Object.assign(c,b)}else c.target="CanvasTarget";return c}case"updateViewport":{let{x:a,y:c,width:d,height:e}=b[0].viewportValue;return{x:a,y:c,width:d,height:e}}case"updateScissor":{let{x:a,y:c,width:d,height:e}=b[0].scissorValue;return{x:a,y:c,width:d,height:e}}case"createProgram":case"destroyProgram":{let a=b[0];return{stage:a.stage,name:a.name||"unknown"}}case"createRenderPipeline":{let a=b[0];return{object:a.object&&(a.object.name||a.object.type)||"unknown",material:a.material&&(a.material.name||a.material.type)||"unknown"}}case"createComputePipeline":case"destroyComputePipeline":return{name:b[0].name||"unknown"};case"createBindings":case"updateBindings":{let a=b[0];return{group:a.name||"unknown",count:a.bindings.length}}case"createUniformBuffer":case"destroyUniformBuffer":{let a=b[0],c={group:a.groupNode.name||"unknown",size:a.byteLength+" bytes"};return a.name!==c.group&&(c.name=a.name),c}case"createNodeBuilder":{let a=b[0],c={object:a.name||a.type||"unknown"};return a.material&&(c.material=a.material.name||a.material.type||"unknown"),c}case"createAttribute":case"createIndexAttribute":case"createStorageAttribute":case"destroyAttribute":case"destroyIndexAttribute":case"destroyStorageAttribute":{let a=b[0],c={};return a.name&&(c.name=a.name),void 0!==a.count&&(c.count=a.count),void 0!==a.itemSize&&(c.itemSize=a.itemSize),c}case"copyFramebufferToTexture":{let a=b[0],c=b[2];return{target:this.getTextureName(a),width:c.z,height:c.w}}case"copyTextureToTexture":{let a=b[0],c=b[1];return{source:this.getTextureName(a),destination:this.getTextureName(c)}}case"updateSampler":{let a=b[0];return{magFilter:this.getTextureFilterName(a.magFilter),minFilter:this.getTextureFilterName(a.minFilter),wrapS:this.getTextureWrapName(a.wrapS),wrapT:this.getTextureWrapName(a.wrapT),anisotropy:a.anisotropy}}case"updateTexture":case"generateMipmaps":case"createTexture":case"destroyTexture":{let a=b[0],c={texture:this.getTextureName(a)};return a.image&&(void 0!==a.image.width&&(c.width=a.image.width),void 0!==a.image.height&&(c.height=a.image.height)),c}}return null}getTextureName(a){if(a.name)return a.name;for(let b of["isFramebufferTexture","isDepthTexture","isDataArrayTexture","isData3DTexture","isDataTexture","isCompressedArrayTexture","isCompressedTexture","isCubeTexture","isVideoTexture","isCanvasTexture","isTexture"])if(a[b])return b.replace("is","");return"Texture"}getTextureFilterName(a){return({1003:"Nearest",1004:"NearestMipmapNearest",1005:"NearestMipmapLinear",1006:"Linear",1007:"LinearMipmapNearest",1008:"LinearMipmapLinear"})[a]||a}getTextureWrapName(a){return({1e3:"Repeat",1001:"ClampToEdge",1002:"MirroredRepeat"})[a]||a}formatDetails(a){let b=[];for(let c in a)void 0!==a[c]&&b.push(`<span class="timeline-detail-key">${c}:</span> <span class="timeline-detail-value">${a[c]}</span>`);return 0===b.length?"":`<span class="timeline-detail-block">{ ${b.join('<span class="timeline-detail-sep">, </span>')} }</span>`}renderSlider(){if(0===this.frames.length){this.playhead.style.display="none",this.frameInfo.textContent="";return}this.graph.lines.calls.points=[],this.graph.lines.fps.points=[],this.graph.lines.triangles.points=[],this.graph.resetLimit();let a=this.frames;a.length>this.graph.maxPoints&&(a=a.slice(-this.graph.maxPoints),this.frames=a);let b=0;for(let c=0;c<a.length;c++){let d=a[c].triangles||0;d>b&&(b=d)}for(let c=0;c<a.length;c++){let d=a[c].triangles||0,e=b>0?d/b*60:0;this.graph.addPoint("calls",a[c].calls.length),this.graph.addPoint("fps",a[c].fps||0),this.graph.addPoint("triangles",e)}this.graph.update(),this.playhead.style.display="block";let c=0;-1!==this.selectedFrameIndex&&this.selectedFrameIndex<this.frames.length?c=this.selectedFrameIndex:this.frames.length>0&&(c=this.frames.length-1),this.selectFrame(c)}selectFrame(a){if(this.isRecording||a<0||a>=this.frames.length)return;this.selectedFrameIndex=a;let b=this.frames[a];this.renderTimelineTrack(b);let c=this.content.offsetWidth<800,d=(a,b)=>`<span class="timeline-info-group"><span class="timeline-info-dot ${a}"></span>${b}</span>`,e=Math.max(this.baseTriangles,b.triangles||0),f=c?b.triangles||0:(b.triangles||0)+" / "+e+(c?"":" triangles");this.frameInfo.innerHTML=(c?"":"Frame: ")+b.id+d("fps",(b.fps||0).toFixed(1)+(c?"":" FPS"))+d("call",b.calls.length+(c?"":" calls"))+d("red",f);let g=this.graphSlider.getBoundingClientRect(),h=this.graph.lines.calls.points.length;if(h>0){let b=g.width/(this.graph.maxPoints-1),c=a;this.frames.length>h&&(c=a-(this.frames.length-h));let d=g.width-(h-1)*b+c*b;d=Math.max(1,Math.min(d,g.width-1)),this.playhead.style.left=d+"px",this.playhead.style.display="block"}}createBlock(){let a=document.createElement("div");return a.style.display="flex",a.style.alignItems="center",a.style.padding="4px 8px",a.style.backgroundColor="rgba(255, 255, 255, 0.03)",a.style.fontFamily="monospace",a.style.fontSize="12px",a.style.color="var(--text-primary)",a.style.overflow="hidden",a.style.position="absolute",a.style.left="0",a.style.right="0",a.style.height="24px",a.style.boxSizing="border-box",a.arrow=document.createElement("span"),a.arrow.style.fontSize="10px",a.arrow.style.marginRight="8px",a.arrow.style.cursor="pointer",a.arrow.style.width="35px",a.arrow.style.textAlign="center",a.arrow.style.flexShrink="0",a.arrow.style.whiteSpace="nowrap",a.appendChild(a.arrow),a.titleSpan=document.createElement("span"),a.titleSpan.style.flex="1",a.titleSpan.style.minWidth="0",a.titleSpan.style.overflow="hidden",a.titleSpan.style.textOverflow="ellipsis",a.titleSpan.style.whiteSpace="nowrap",a.appendChild(a.titleSpan),a.addEventListener("click",b=>{a._groupId&&(b.stopPropagation(),this.collapsedGroups.has(a._groupId)?this.collapsedGroups.delete(a._groupId):this.collapsedGroups.add(a._groupId),this.renderTimelineTrack(this.frames[this.selectedFrameIndex]))}),a}clearActiveBlocks(){if(this.activeBlocks){for(let a of this.activeBlocks.values())a.remove(),this.domPool.push(a);this.activeBlocks.clear()}}updateVisibleBlocks(){if(!this.flatList||0===this.flatList.length)return void this.clearActiveBlocks();let a=this.timelineTrack.scrollTop,b=this.timelineTrack.clientHeight,c=Math.floor(a/26)-5,d=Math.ceil((a+b)/26)+5;c=Math.max(0,c),d=Math.min(this.flatList.length-1,d);let e=new Map;for(let[a,b]of this.activeBlocks.entries())a<c||a>d?(b.remove(),this.domPool.push(b)):e.set(a,b);this.activeBlocks=e;for(let a=c;a<=d;a++){let b=this.activeBlocks.get(a);b||(b=this.domPool.pop()||this.createBlock(),this.timelineContent.appendChild(b),this.activeBlocks.set(a,b));let c=this.flatList[a],d=c.call;b.style.top=26*a+"px",b.style.marginLeft=24*c.indent+"px",b.style.borderLeft="4px solid "+this.getColorForMethod(d.method),b._groupId=c.groupId;let e=b.querySelector(":scope > .info-icon");e&&e.remove(),b.titleSpan.textContent="";let f=document.createElement("span");if(f.textContent=d.method,b.titleSpan.appendChild(f),d.details){let a=`### ${d.method}
`;for(let b in d.details)void 0!==d.details[b]&&(a+=`**${b}**: ${d.details[b]}
`);let c=x(b.titleSpan,a);c.style.flexShrink="0",c.style.marginLeft="6px",c.style.display="inline-flex",c.style.verticalAlign="middle"}let g=document.createElement("span"),h=d.formatedDetails?d.formatedDetails:"";d.count>1&&(h+=` <span class="timeline-call-count">( ${d.count} )</span>`),h&&(g.innerHTML=h,b.titleSpan.appendChild(g)),c.groupId?(b.style.cursor="pointer",b.arrow.style.display="inline-block",b.arrow.textContent=c.isCollapsed?"[ + ]":"[ - ]"):(b.style.cursor="default",b.arrow.style.display="none")}}renderTimelineTrack(a){if(!this.isRecording){if(this.flatList=[],!a||0===a.calls.length){this.clearActiveBlocks(),this.timelineContent.innerHTML="",this.timelineContent.style.height="0px";return}if(this.collapsedGroups||(this.collapsedGroups=new Set),this.isHierarchicalView){let b=[],c=null;for(let d=0;d<a.calls.length;d++){let e=a.calls[d],f=e.method.startsWith("begin")||e.method.startsWith("finish"),g=e.details?this.formatDetails(e.details):"";c&&c.method===e.method&&c.formatedDetails===g&&!f?c.count++:(c={method:e.method,count:1,formatedDetails:g,target:e.target,details:e.details},b.push(c))}let d=0,e=[{isCollapsed:!1,id:"",beginCount:0}],f=new WeakMap;for(let a=0;a<b.length;a++){let c=b[a],g=0;c.target&&"object"==typeof c.target&&(g=f.get(c.target)||0,f.set(c.target,g+1));let h=e[e.length-1],i=null,j=!1;if(c.method.startsWith("begin")){let a=h.beginCount++;i=h.id+"/"+c.method+"-"+a,j=this.collapsedGroups.has(i)}h.isCollapsed||this.flatList.push({call:c,indent:d,groupId:i,isCollapsed:j,instanceIndex:g}),c.method.startsWith("begin")?(d++,e.push({isCollapsed:h.isCollapsed||j,id:i,beginCount:0})):c.method.startsWith("finish")&&(d=Math.max(0,d-1),e.pop())}}else{let b={};for(let c=0;c<a.calls.length;c++){let d=a.calls[c].method;d.startsWith("finish")||(b[d]=(b[d]||0)+1)}let c=Object.keys(b).map(a=>({method:a,count:b[a]}));c.sort((a,b)=>b.count-a.count);for(let a=0;a<c.length;a++){let b=c[a];this.flatList.push({call:b,indent:0,groupId:null,isCollapsed:!1,instanceIndex:0})}}this.timelineContent.style.height=26*this.flatList.length+"px",this.updateVisibleBlocks()}}getColorForMethod(a){return a.startsWith("begin")?"var(--color-green)":a.startsWith("finish")||a.startsWith("destroy")?"var(--color-red)":a.startsWith("draw")||a.startsWith("compute")||a.startsWith("create")||a.startsWith("generate")?"var(--color-yellow)":"var(--text-secondary)"}}a.s(["Inspector",0,class extends i{constructor(a={}){super();let{nonce:b=null}=a;this.nonce=b;let c=new p(this,a);c.addEventListener("resize",a=>this.dispatchEvent(a)),c.addEventListener("orientationchange",a=>this.dispatchEvent(a)),c.addEventListener("layoutchange",a=>this.dispatchEvent(a));let d=new L({builtin:!0,icon:'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M14 6m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M4 6l8 0" /><path d="M16 6l4 0" /><path d="M8 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M4 12l2 0" /><path d="M10 12l10 0" /><path d="M17 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M4 18l11 0" /><path d="M19 18l1 0" /></svg>'});d.hide(),c.addTab(d);let e=new Z;e.hide(),c.addTab(e);let f=new y;c.addTab(f);let g=new z;c.addTab(g);let h=new $;c.addTab(h);let i=new A;c.addTab(i);let j=new T;c.addTab(j),c.loadLayout(),c.activeTabId||c.setActiveTab(f.id),this.statsData=new Map,this.profiler=c,this.performance=f,this.memory=g,this.console=i,this.parameters=d,this.viewer=e,this.timeline=h,this.settings=j,this.once={},this.extensionsData=new WeakMap,this.previousConsoleFunction=null,this._domObserver=null,this.displayCycle={text:{needsUpdate:!1,duration:.25,time:0},graph:{needsUpdate:!1,duration:.02,time:0},toggleGraph:{needsUpdate:!1,duration:.02,time:0}}}get domElement(){return this.profiler.domElement}isVertical(){return!!this.profiler&&this.profiler.isVertical()}onExtension(a,b){let c=d=>{d.name===a&&(b(d.tab),this.settings.removeEventListener("extensionadded",c))};return this.settings.extensions[a]&&this.settings.extensions[a].loaded?b(this.settings.extensions[a]):this.settings.addEventListener("extensionadded",c),this}hide(){this.profiler.hide()}show(){this.profiler.show()}setVisible(a){return this.domElement.style.display=a?"":"none",this}getVisible(){return"none"!==this.domElement.style.display}getSize(){return this.profiler.getSize()}setActiveTab(a){return this.profiler.setActiveTab(a.id),this}setHorizontalAlign(a){return this.profiler.setHorizontalAlign(a),this}setVerticalAlign(a){return this.profiler.setVerticalAlign(a),this}addTab(a){return this.profiler.addTab(a),this}removeTab(a){return a.dispose(),this.profiler.removeTab(a),this}setActiveExtension(a,b){return this.settings.setActiveExtension(a,b),this}resolveConsoleOnce(a,b){let c=a+b;!0!==this.once[c]&&(this.resolveConsole(a,b),this.once[c]=!0)}resolveConsole(a,b,c=null){switch(a){case"log":this.console.addMessage("info",b),console.log(b);break;case"warn":this.console.addMessage("warn",b),c&&c.isStackTrace?console.warn(c.getError(b)):console.warn(b);break;case"error":this.console.addMessage("error",b),c&&c.isStackTrace?console.error(c.getError(b)):console.error(b)}}setRenderer(a){if(super.setRenderer(a),null!==a){let b=(0,c.ZF)();this.previousConsoleFunction=b,(0,c.Fl)((a,c,...d)=>{b&&b(a,c,...d),this.resolveConsole(a,c,...d)}),this.isAvailable&&((async()=>{!1===a.hasInitialized()&&await a.init(),a.backend.trackTimestamp=!0,!0!==a.hasFeature("timestamp-query")&&this.console.addMessage("error","THREE.Inspector: GPU Timestamp Queries not available.");let b=`THREE.WebGPURenderer: ${c.Tu} [ "`;a.backend.isWebGPUBackend?b+="WebGPU":a.backend.isWebGLBackend&&(b+="WebGL2"),b+='" ]',this.console.addMessage("info",b);let d=this.domElement;null===d.parentElement&&(null!==a.domElement.parentElement?a.domElement.parentElement.appendChild(d):(null!==this._domObserver&&this._domObserver.disconnect(),this._domObserver=new MutationObserver(()=>{a.domElement&&null!==a.domElement.parentElement&&(a.domElement.parentElement.appendChild(d),null!==this._domObserver&&(this._domObserver.disconnect(),this._domObserver=null))}),this._domObserver.observe(document.body||document.documentElement,{childList:!0,subtree:!0})))})(),this.timeline.setRenderer(a))}else this.previousConsoleFunction&&((0,c.Fl)(this.previousConsoleFunction),this.previousConsoleFunction=void 0),null!==this._domObserver&&(this._domObserver.disconnect(),this._domObserver=null),this.profiler.dispose(),this.statsData.clear(),super.dispose();return this}createParameters(a){return!1===this.parameters.isVisible&&this.parameters.show(),this.parameters.createGroup(a)}getStatsData(a){let b=this.statsData.get(a);return void 0===b&&(b={},this.statsData.set(a,b)),b}resolveStats(a){let b=this.getStatsData(a.cid);for(let c of(!0!==b.initialized&&(b.cpu=a.cpu,b.gpu=a.gpu,b.stats=[],b.initialized=!0),b.stats.length>this.maxFrames&&b.stats.shift(),b.stats.push(a),b.cpu=this.getAverageDeltaTime(b,"cpu"),b.gpu=this.getAverageDeltaTime(b,"gpu"),a.children)){this.resolveStats(c);let a=this.getStatsData(c.cid);b.gpu+=a.gpu}b.total=b.cpu+b.gpu}getNodes(){return this.currentNodes}getAverageDeltaTime(a,b,c=this.fps){let d=a.stats,e=0,f=0;for(let a=d.length-1;a>=0&&f<c;a--){let c=d[a][b];c>0&&(e+=c,f++)}return f>0?e/f:0}updateTabs(){for(let a of Object.values(this.profiler.tabs)){let b=this.extensionsData.get(a);void 0===b&&(a.init(this),b={},this.extensionsData.set(a,b)),a.update(this)}}resolveFrame(a){if(this.getFrameById(a.frameId-1)){for(let b of(a.cpu=0,a.gpu=0,a.total=0,a.children)){this.resolveStats(b);let c=this.getStatsData(b.cid);a.cpu+=c.cpu,a.gpu+=c.gpu,a.total+=c.total}a.miscellaneous=a.deltaTime-a.total,a.miscellaneous<0&&(a.miscellaneous=0),this.updateCycle(this.displayCycle.text),this.updateCycle(this.displayCycle.graph),this.updateCycle(this.displayCycle.toggleGraph),this.displayCycle.text.needsUpdate&&(v(this.profiler.toggleButton.querySelector(".fps-counter"),this.fps.toFixed()),this.performance.updateText(this,a),this.memory.updateText(this)),this.displayCycle.toggleGraph.needsUpdate&&this.profiler.toggleGraph&&(this.profiler.toggleGraph.addPoint("fps",this.fps),this.profiler.toggleGraph.update()),this.displayCycle.graph.needsUpdate&&(this.performance.updateGraph(this,a),this.memory.updateGraph(this)),this.displayCycle.text.needsUpdate=!1,this.displayCycle.graph.needsUpdate=!1,this.displayCycle.toggleGraph.needsUpdate=!1}}updateCycle(a){a.time+=this.nodeFrame.deltaTime,a.time>=a.duration&&(a.needsUpdate=!0,a.time=0)}dispose(){super.dispose(),this.setRenderer(null)}}],716332)}]);