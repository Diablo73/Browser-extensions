function injectQueensButton() {
    if (document.getElementById("queensSolveBtn")) return;

    const button = document.createElement("button");
    button.id = "queensSolveBtn";
    button.innerText = "Solve Queens";

    Object.assign(button.style, {
        position: "fixed",
        top: "60px",
        right: "20px",
        zIndex: "9999",
        padding: "8px 14px",
        background: "#9b59b6",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer"
    });

    button.onclick = solveQueens;
    document.body.appendChild(button);
	main();
}

async function main() {
	await solveQueens();

	setTimeout(() => {
        window.location.href = "https://www.linkedin.com/games/sumbreak/";
    }, 5000);
}

async function waitForGrid() {
    while (true) {
        const cells = [...document.querySelectorAll("[data-cell-idx]")];
        if (cells.length > 0) return cells;
        await new Promise(r => setTimeout(r, 300));
    }
}

// ✅ Reliable state detection
function getCellValue(cell) {
    const label = cell.getAttribute("aria-label") || "";

    if (label.startsWith("Queen")) return 2;
    if (label.startsWith("Cross")) return 1;

    return 0;
}

// 🎨 Extract region color
function getRegion(cell) {
    const label = cell.getAttribute("aria-label");
    const match = label.match(/color (.*?),/i);
    return match ? match[1] : "unknown";
}

// ❌ Queen touching (8 directions)
function isTouchingQueen(grid, n, r, c) {
    const dirs = [
        [-1,0],[1,0],[0,-1],[0,1],
        [-1,-1],[-1,1],[1,-1],[1,1]
    ];

    for (let [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;

        if (nr >= 0 && nc >= 0 && nr < n && nc < n) {
            if (grid[nr*n + nc] === 2) return true;
        }
    }

    return false;
}

// ✅ Constraint check
function isValid(grid, n, idx, regions) {
    const r = Math.floor(idx / n);
    const c = idx % n;

    // row
    for (let i = 0; i < n; i++) {
        if (grid[r*n + i] === 2) return false;
    }

    // col
    for (let i = 0; i < n; i++) {
        if (grid[i*n + c] === 2) return false;
    }

    // region
    for (let i = 0; i < grid.length; i++) {
        if (regions[i] === regions[idx] && grid[i] === 2) {
            return false;
        }
    }

    // touching
    if (isTouchingQueen(grid, n, r, c)) return false;

    return true;
}

// 🧠 Solve (place N queens)
function solveGrid(grid, n, regions, idx = 0, placed = 0) {
    if (placed === n) return true;
    if (idx === n*n) return false;

    // try place queen
    if (isValid(grid, n, idx, regions)) {
        grid[idx] = 2;

        if (solveGrid(grid, n, regions, idx + 1, placed + 1)) {
            return true;
        }

        grid[idx] = 0;
    }

    // skip
    if (solveGrid(grid, n, regions, idx + 1, placed)) {
        return true;
    }

    return false;
}

// 🖱️ Safe click cycle
async function fillCell(cell, target) {
    const click = () => {
        cell.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
        cell.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
        cell.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    };

    let attempts = 0;
    let current = getCellValue(cell);

    while (current !== target && attempts < 4) {
        click();
        await sleep(80);
        current = getCellValue(cell);
        attempts++;
    }
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

// 🚀 MAIN
async function solveQueens() {
    console.clear();

    const cells = await waitForGrid();
    const n = Math.sqrt(cells.length);

    const grid = new Array(n*n).fill(0);
    const regions = [];

    // parse
    cells.forEach(cell => {
        const idx = +cell.dataset.cellIdx;
        grid[idx] = getCellValue(cell);
        regions[idx] = getRegion(cell);
    });

    console.log("Regions:", regions);

    const solved = solveGrid(grid, n, regions);

    if (!solved) {
        console.log("❌ No solution");
        return;
    }

    console.log("✅ Solution:", grid);

    // 🟣 place queens only
    for (let i = 0; i < grid.length; i++) {
        const cell = cells[i];
        const current = getCellValue(cell);

        if (grid[i] === 2 && current !== 2) {
            await fillCell(cell, 2);
            await sleep(50);
        }
    }

    // ❌ optional: fill X everywhere else
    // for (let i = 0; i < grid.length; i++) {
    //     const cell = cells[i];
    //     const current = getCellValue(cell);

    //     if (grid[i] !== 2 && current === 0) {
    //         await fillCell(cell, 1);
    //         await sleep(20);
    //     }
    // }

    console.log("🎉 Queens Solved!");
}

setInterval(injectQueensButton, 1500);