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
}

//////////////////////////////////////////////////////////
// 🧠 MAIN FLOW (EDIT THIS FOR DEBUGGING)
//////////////////////////////////////////////////////////

async function main() {
    const data = await fetchData();
    if (!data) return;

    const currentOrder = await solveGrid(data);

    await reorderRows(data, currentOrder);
}

//////////////////////////////////////////////////////////
// 🌐 FETCH
//////////////////////////////////////////////////////////

function fetchData() {
    return new Promise(resolve => {
        chrome.runtime.sendMessage({ type: "FETCH_CROSSCLIMB" }, (res) => {
            if (!res || res.error) {
                console.log("❌ No data");
                resolve(null);
                return;
            }

            console.log("📦 Data:", res.data);
            resolve(res.data);
        });
    });
}

//////////////////////////////////////////////////////////
// ✏️ SOLVE GRID
//////////////////////////////////////////////////////////

async function solveGrid(data) {
    const solvedOrder = [];

    for (let i = 0; i < 5; i++) {
        const clueEl = document.querySelector(".crossclimb__clue");
        let clue = clueEl ? clueEl.innerText : "";

        clue = normalize(clue);

        const match = data.find(item =>
            normalize(item.desc) === clue
        ) || data.find(item =>
            normalize(item.desc).includes(clue) ||
            clue.includes(normalize(item.desc))
        );

        if (!match) {
            console.log("❌ No match");
            return [];
        }

        console.log(`✅ Step ${i + 1}:`, match.ans);

        solvedOrder.push(match.ans.toUpperCase().trim());

        await typeIntoGrid(match.ans);

        await new Promise(r => setTimeout(r, 800));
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
// 🖱️ DRAG (STRONG POINTER VERSION)
//////////////////////////////////////////////////////////

async function dragElement(sourceEl, stepsUp) {
    sourceEl.focus();

    // 🟢 Pick up item (Space)
    sourceEl.dispatchEvent(new KeyboardEvent("keydown", {
        key: " ",
        code: "Space",
        bubbles: true
    }));

    await new Promise(r => setTimeout(r, 200));

    // 🔼 Move up multiple times
    for (let i = 0; i < stepsUp; i++) {
        sourceEl.dispatchEvent(new KeyboardEvent("keydown", {
            key: "ArrowUp",
            code: "ArrowUp",
            bubbles: true
        }));

        await new Promise(r => setTimeout(r, 150));
    }

    // 🔵 Drop item (Space)
    sourceEl.dispatchEvent(new KeyboardEvent("keydown", {
        key: " ",
        code: "Space",
        bubbles: true
    }));
}

//////////////////////////////////////////////////////////
// 🔥 REORDER (BOTTOM → TOP)
//////////////////////////////////////////////////////////

async function reorderRows(data, currentOrder) {
    console.log("🔄 Reordering (keyboard)");

    const targetOrder = data.slice(1, 6).map(x => x.ans.toUpperCase().trim());
    const handles = Array.from(
        document.querySelectorAll(".crossclimb__guess-dragger__left")
    );

    for (let i = targetOrder.length - 1; i >= 0; i--) {

        const word = targetOrder[i];
        const index = currentOrder.indexOf(word);

        if (index === -1 || index === 0) continue;

        console.log(`⬆️ Moving ${word} up ${index} steps`);

        await dragElement(handles[index], index);

        // update state
        const [moved] = currentOrder.splice(index, 1);
        currentOrder.unshift(moved);

        await new Promise(r => setTimeout(r, 500));
    }

    console.log("✅ Done");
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

setInterval(injectButton, 2000);