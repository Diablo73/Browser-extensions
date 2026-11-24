console.log("🔥 BACKGROUND.JS LOADED");

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
	console.log("📩 MESSAGE RECEIVED:", msg);
	if (msg.type === "FETCH_PINPOINT") {
		// https://word.tips/linkedin-pinpoint-todays-hints-answers/
		fetch("https://www.wordhint.net/linkedin-pinpoint/answers/")
			.then(res => res.text())
			.then(html => {
				const match = html.match(
	/<span[^>]*class="[^"]*\bpinpoint-answer-text\b[^"]*"[^>]*>([^<]+)<\/span>/
);

				const answer = match
					? match[1].trim()
					: "Answer not found";

				sendResponse({ answer });
			})
			.catch(err => {
				sendResponse({ answer: "Error: " + err.message });
			});

		return true;
	} else if (msg.type === "FETCH_CROSSCLIMB") {
		fetch("https://www.wordhint.net/linkedin-crossclimb/answers/")
			.then(res => res.text())
			.then(html => {
				const result = [];

				const marker = 'window.__reactRouterContext.streamController.enqueue("';
				const start = html.indexOf(marker);
				const end = html.indexOf('");</script>', start);
				
				if (start !== -1 && end !== -1) {
					const raw = html.slice(start + marker.length, end);
					try {
						const decoded = JSON.parse('"' + raw + '"');
						const pattern = /([^"]+)\\u0000([A-Z]{4,5})/g;
						const matches = [...decoded.matchAll(pattern)];
						console.log("Description-answer matches:", matches.length);
						console.log("All matches:", matches);
						
						matches.forEach(match => {
							const desc = match[1].trim();
							const ans = match[2].trim();
							result.push({ ans, desc });
						});
					} catch (err) {
						console.error("Payload JSON parsing failed:", err);
					}
				} else {
					console.error("Could not locate payload boundaries.");
					console.log("Start marker found:", start !== -1);
					console.log("End marker found:", end !== -1);
				}
				
				console.log("Final Crossclimb data:", result);
				sendResponse({ data: result });
			})
			.catch(err => {
				sendResponse({ data: [], error: err.message });
			});

		return true;
	}
});
