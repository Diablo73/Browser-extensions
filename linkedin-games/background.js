chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "FETCH_PINPOINT") {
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
    }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "FETCH_CROSSCLIMB") {
        fetch("https://www.crossclimbtoday.com/")
            .then(res => res.text())
            .then(html => {

                const blocks = html.split('<div class="flex items-center justify-between gap-3">');

                const result = [];

                for (let i = 1; i < blocks.length && result.length < 7; i++) {
                    const block = blocks[i];

                    // extract answer
                    const ansMatch = block.match(/text-2xl[^>]*>(.*?)<\/span>/);
                    const ans = ansMatch ? ansMatch[1].trim() : "";

                    // extract desc
                    const descMatch = block.match(/text-sm[^>]*>(.*?)<\/span>/);
                    let desc = descMatch ? descMatch[1] : "";

                    // 🔥 CLEANING
                    desc = desc
                        .replace(/<!--.*?-->/g, "")     // remove HTML comments
                        .replace(/&quot;/g, '"')        // decode quotes
                        .replace(/&#39;/g, "'")
                        .replace(/^“|”$/g, "")         // remove fancy quotes
                        .trim();

                    result.push({ ans, desc });
                }

                // enforce empty desc for 1st & last
                if (result.length >= 1) result[0].desc = "";
                if (result.length >= 7) result[6].desc = "";

                sendResponse({ data: result });
            })
            .catch(err => {
                sendResponse({ data: [], error: err.message });
            });

        return true;
    }
});
