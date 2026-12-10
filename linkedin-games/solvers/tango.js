function injectTangoButton() {
    if (document.getElementById("tangoSolveBtn")) return;

    const button = document.createElement("button");
    button.id = "tangoSolveBtn";
    button.innerText = "Solve Tango";

    Object.assign(button.style, {
        position: "fixed",
        top: "60px",
        right: "20px",
        zIndex: "9999",
        padding: "8px 14px",
        background: "#e67e22",
        color: "white",
        border: "none",
        borderRadius: "6px",
        cursor: "pointer"
    });

    button.onclick = solveTango;
    document.body.appendChild(button);
	main();
}

async function main() {
	await solveTango();

	setTimeout(() => {
        window.location.href = "https://www.linkedin.com/games/zip/";
    }, 5000);
}

async function waitForGrid() {
    while (true) {
        const cells = [...document.querySelectorAll("[data-cell-idx]")];
        if (cells.length > 0) return cells;
        await new Promise(r => setTimeout(r, 300));
    }
}

// 🔍 detect SUN/MOON
function getCellValue(cell) {
    const svg = cell.querySelector("svg");
    if (!svg) return 0;

    const label = svg.getAttribute("aria-label");

    if (label === "Moon") return 2;
    if (label === "Sun") return 1;

    return 0;
}

// 🧠 detect constraints via DOM position
function getConstraints(cells) {
    const constraints = [];

    const edges = document.querySelectorAll('[data-testid="edge-cross"], [data-testid="edge-equal"]');

    edges.forEach(edge => {
        const type = edge.getAttribute("aria-label"); // "Cross" or "Equal"
        const rect = edge.getBoundingClientRect();

        let closest = [];

        cells.forEach(cell => {
            const r = cell.getBoundingClientRect();

            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;

            const ex = rect.left + rect.width / 2;
            const ey = rect.top + rect.height / 2;

            const dist = Math.hypot(cx - ex, cy - ey);

            closest.push({ idx: +cell.dataset.cellIdx, dist });
        });

        closest.sort((a, b) => a.dist - b.dist);

        const a = closest[0].idx;
        const b = closest[1].idx;

        constraints.push({
            a,
            b,
            type: type === "Cross" ? "diff" : "same"
        });
    });

    console.log("Constraints:", constraints);
    return constraints;
}

function isValid(grid, n, idx, val, constraints) {
    const r = Math.floor(idx / n);
    const c = idx % n;

    grid[idx] = val;

    // ❌ No 3 consecutive
    function checkLine(arr) {
        for (let i = 0; i < arr.length - 2; i++) {
            if (arr[i] && arr[i] === arr[i+1] && arr[i] === arr[i+2]) {
                return false;
            }
        }
        return true;
    }

    const row = grid.slice(r*n, r*n+n);
    const col = Array.from({length:n}, (_,i)=>grid[i*n+c]);

    if (!checkLine(row) || !checkLine(col)) {
        grid[idx] = 0;
        return false;
    }

    // ⚖️ Equal count
    const half = n / 2;
    const count = (arr, v) => arr.filter(x => x === v).length;

    if (count(row,1) > half || count(row,2) > half ||
        count(col,1) > half || count(col,2) > half) {
        grid[idx] = 0;
        return false;
    }

    // 🔗 constraints
    for (let con of constraints) {
        if (con.a === idx || con.b === idx) {
            const other = (con.a === idx) ? con.b : con.a;

            if (grid[other] !== 0) {
                if (con.type === "diff" && grid[other] === val) {
                    grid[idx] = 0;
                    return false;
                }
                if (con.type === "same" && grid[other] !== val) {
                    grid[idx] = 0;
                    return false;
                }
            }
        }
    }

    grid[idx] = 0;
    return true;
}

function solveGrid(grid, n, constraints, idx = 0) {
    if (idx === n*n) return true;

    if (grid[idx] !== 0) return solveGrid(grid, n, constraints, idx + 1);

    for (let val of [1, 2]) {
        if (isValid(grid, n, idx, val, constraints)) {
            grid[idx] = val;

            if (solveGrid(grid, n, constraints, idx + 1)) return true;

            grid[idx] = 0;
        }
    }

    return false;
}

// 🖱️ click cycle (LinkedIn behavior)
async function fillCell(cell, target) {
    const click = () => {
        cell.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
        cell.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
        cell.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    };

    let current = getCellValue(cell);

    while (current !== target) {
        click();
        await sleep(40);
        current = getCellValue(cell);
    }
}

function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
}

async function solveTango() {
    console.clear();

    const cells = await waitForGrid();
    const n = Math.sqrt(cells.length);

    const grid = new Array(n*n).fill(0);

    // 📥 read grid
    cells.forEach(cell => {
        const idx = +cell.dataset.cellIdx;
        grid[idx] = getCellValue(cell);
    });

    console.log("Initial:", grid);

    const constraints = getConstraints(cells);

    const solved = solveGrid(grid, n, constraints);

    if (!solved) {
        console.log("❌ No solution");
        return;
    }

    console.log("✅ Solved:", grid);

    // 🖱️ fill UI
    for (let i = 0; i < grid.length; i++) {
        const cell = cells[i];
        const current = getCellValue(cell);

        if (current !== grid[i]) {
            await fillCell(cell, grid[i]);
            await sleep(50);
        }
    }

    console.log("🎉 Done");
}

setInterval(injectTangoButton, 1500);