import { createReadStream, existsSync, statSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const name = "@local/phrolova-startup";
const inject = ["webServer"];
const ASSET_DIR = fileURLToPath(new URL("../assets/", import.meta.url));

const BOOT_CSS = readFileSync(new URL("../assets/boot.css", import.meta.url), "utf8");
const BOOT_HTML = readFileSync(new URL("../assets/boot.html", import.meta.url), "utf8");
const BOOT_SCRIPT = readFileSync(new URL("../assets/boot.js", import.meta.url), "utf8");

const ROUTES = {
	"/plugins/phrolova-startup/background": ["background.jpg", "image/jpeg"],
	"/plugins/phrolova-startup/font": ["GreatVibes-Regular.ttf", "font/ttf"],
	"/plugins/phrolova-startup/video": ["splash.mp4", "video/mp4"],
	"/plugins/phrolova-startup/initial-voice": ["audio/初始.mp3", "audio/mpeg"]
};

function sendFile(req, res, file, type) {
	if (!existsSync(file)) {
		res.writeHead(404, { "cache-control": "no-store" });
		res.end("not found");
		return;
	}
	const stat = statSync(file);
	const range = req.headers.range;
	if (range && type === "video/mp4") {
		const match = /bytes=(\d*)-(\d*)/.exec(range);
		const start = match && match[1] ? Number(match[1]) : 0;
		const end = match && match[2] ? Number(match[2]) : stat.size - 1;
		if (start >= stat.size || end >= stat.size || start > end) {
			res.writeHead(416, { "content-range": "bytes */" + stat.size });
			res.end();
			return;
		}
		res.writeHead(206, {
			"content-type": type,
			"content-range": "bytes " + start + "-" + end + "/" + stat.size,
			"accept-ranges": "bytes",
			"content-length": String(end - start + 1),
			"cache-control": "no-store"
		});
		if (req.method === "HEAD") { res.end(); return; }
		createReadStream(file, { start, end }).pipe(res);
		return;
	}
	res.writeHead(200, {
		"content-type": type,
		"accept-ranges": "bytes",
		"content-length": String(stat.size),
		"cache-control": "no-store"
	});
	if (req.method === "HEAD") { res.end(); return; }
	createReadStream(file).pipe(res);
}

function sendJson(res, value) {
	const data = Buffer.from(JSON.stringify(value), "utf8");
	res.writeHead(200, {
		"content-type": "application/json; charset=utf-8",
		"cache-control": "no-store",
		"content-length": String(data.length)
	});
	res.end(data);
}

function registerRoutes(ctx) {
	for (const path of Object.keys(ROUTES)) {
		const entry = ROUTES[path];
		try {
			ctx.webServer.register({
				kind: "exact",
				path: path,
				handler: function(req, res) {
					if (req.method !== "GET" && req.method !== "HEAD") {
						res.writeHead(405, { allow: "GET, HEAD" });
						res.end();
						return;
					}
					sendFile(req, res, ASSET_DIR + entry[0], entry[1]);
				}
			});
		} catch (error) {
			console.warn("[phrolova-startup] route not registered:", path, String((error && error.message) || error));
		}
	}
	try {
		ctx.webServer.register({
			kind: "exact",
			path: "/plugins/phrolova-startup/ping",
			handler: function(req, res) {
				sendJson(res, {
					ok: true,
					name: name,
					boot: {
						css: BOOT_CSS.length,
						html: BOOT_HTML.length,
						script: BOOT_SCRIPT.length
					}
				});
			}
		});
	} catch (error) {
		console.warn("[phrolova-startup] ping route not registered:", String((error && error.message) || error));
	}
}

function apply(ctx) {
	registerRoutes(ctx);
	const dispose = ctx.on("webserver/index-inject", function(table) {
		table.push({ kind: "style", text: BOOT_CSS });
		table.push({ kind: "html", placement: "body", html: BOOT_HTML });
		table.push({ kind: "script", placement: "body", text: BOOT_SCRIPT });
	});
	ctx.effect(function() {
		return function() {
			try { if (typeof dispose === "function") dispose(); } catch (error) {}
		};
	});
}

export { apply, inject, name };
