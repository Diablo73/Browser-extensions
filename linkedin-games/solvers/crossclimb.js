//////////////////////////////////////////////////////////
// 🔘 BUTTON
//////////////////////////////////////////////////////////

function injectButton() {
    if (document.getElementById("ccFetchBtn")) return;

    const btn = document.createElement("button");
    btn.id = "ccFetchBtn";
    btn.innerText = "Solve Crossclimb";

    Object.assign(btn.style, {
        position: "fixed",
        top: "120px",
        right: "20px",
        zIndex: "9999",
        padding: "8px 14px",
        background: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer"
    });

    btn.onclick = main;
    document.body.appendChild(btn);
    main();
}

//////////////////////////////////////////////////////////
// 🧠 MAIN FLOW (EDIT THIS FOR DEBUGGING)
//////////////////////////////////////////////////////////

async function main() {
    const data = await fetchData();
    if (!data) return;

    const currentOrder = await solveGrid(data);

    setTimeout(() => {
        window.location.href = "https://www.linkedin.com/games/mini-sudoku/";
    }, 5000);
}

//////////////////////////////////////////////////////////
// 🌐 FETCH
//////////////////////////////////////////////////////////

function fetchData() {
    return new Promise(resolve => {
        chrome.runtime.sendMessage({ type: "FETCH_CROSSCLIMB" }, (res) => {
            if (!res || res.error) {
                console.log("❌ No data : " + JSON.stringify(res));
                resolve(null);
                return;
            }

            console.log("📦 Data : " + JSON.stringify(res, null, '\t'));
            resolve(res.data);
        });
    });
}

//////////////////////////////////////////////////////////
// ✏️ SOLVE GRID
//////////////////////////////////////////////////////////

async function solveGrid(data) {
    const solvedOrder = [];

    for (let i = 0; i < data.length; i++) {
        const clueEl = document.querySelector(".crossclimb__clue");
        let clue = clueEl ? clueEl.innerText : "";

        clue = normalize(clue);

        const match = data.find(item =>
            (normalize(item.desc) === clue 
                || normalize(item.desc).includes(clue) 
                || clue.includes(normalize(item.desc))
            ) && !item.checked
        );

        if (!match) {
            console.log("❌ No match");
            return [];
        } else {
            match.checked = true;
        }

        console.log(`✅ Step ${i + 1}:`, match.ans);

        solvedOrder.push(match.ans.toUpperCase().trim());

        await typeIntoGrid(match.ans);

        await new Promise(r => setTimeout(r, 800));

        if (i === data.length - 3) {
            await sleep(3000);
        }
    }

    console.log("📊 Solved order:", solvedOrder);

    return solvedOrder;
}

//////////////////////////////////////////////////////////
// ⌨️ TYPE INTO GRID
//////////////////////////////////////////////////////////

function typeIntoGrid(answer) {
    return new Promise(resolve => {
        const container = document.querySelector(".crossclimb__grid");
        const inputs = Array.from(container?.querySelectorAll("input") || []);

        if (!inputs.length) {
            console.log("❌ No inputs");
            resolve();
            return;
        }

        let startIndex = inputs.findIndex(el => el === document.activeElement);
        if (startIndex === -1) {
            startIndex = inputs.findIndex(el => !el.value);
        }
        if (startIndex === -1) startIndex = 0;

        let i = 0;

        function typeNext() {
            if (i >= answer.length || startIndex + i >= inputs.length) {
                resolve();
                return;
            }

            const el = inputs[startIndex + i];
            el.focus();

            el.value = answer[i];
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));

            i++;
            setTimeout(typeNext, 50);
        }

        typeNext();
    });
}

//////////////////////////////////////////////////////////
// 🧹 NORMALIZE
//////////////////////////////////////////////////////////

function normalize(str) {
    return str
        .toLowerCase()
        .replace(/“|”/g, '"')
        .replace(/[^a-z0-9 ]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

//////////////////////////////////////////////////////////

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

setInterval(injectButton, 2000);