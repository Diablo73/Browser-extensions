function injectButton() {
    if (document.getElementById("pinpointAutoBtn")) return;

    const button = document.createElement("button");
    button.id = "pinpointAutoBtn";
    button.innerText = "Solve Pinpoint";

    button.style.position = "fixed";
    button.style.top = "15px";
    button.style.right = "20px";
    button.style.zIndex = "9999";
    button.style.padding = "8px 14px";
    button.style.background = "#0a66c2";
    button.style.color = "white";
    button.style.border = "none";
    button.style.borderRadius = "6px";
    button.style.cursor = "pointer";

    button.onclick = solvePinpoint;
    document.body.appendChild(button);
	main();
}

async function main() {
	await solvePinpoint();

	setTimeout(() => {
        window.location.href = "https://www.linkedin.com/games/queens/";
    }, 5000);
}

function solvePinpoint() {
    console.clear();

    chrome.runtime.sendMessage({ type: "FETCH_PINPOINT" }, async (res) => {
        const answer = res.answer;
        console.log("Pinpoint Answer : " + answer);

        await fillAnswer(answer);
    });
}

async function fillAnswer(answer) {
    const input = await waitForInput();

    input.focus();
    input.value = "";

    // simulate typing
    for (let char of answer) {
        input.value += char;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        await sleep(25);
    }

    await sleep(100);

    // press Enter instead of clicking button
    const form = input.closest("form");

if (form) {
    form.requestSubmit();
} else {
    // fallback: click submit button
    const btn = document.querySelector('button[type="submit"]');
    btn?.click();
}
}

async function waitForInput() {
    while (true) {
        const input = document.querySelector(".pinpoint__input-wrapper input.pinpoint__input");
        if (input) return input;
        await sleep(300);
    }
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

setInterval(injectButton, 1000);