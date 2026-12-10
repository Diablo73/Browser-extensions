function injectButton() {
	if (document.getElementById("sumBreakSolveBtn")) return;

	const button = document.createElement("button");
	button.id = "sumBreakSolveBtn";
	button.innerText = "Solve SumBreak";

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

	button.onclick = solveSumBreak;

	document.body.appendChild(button);
	main();
}

async function main() {
	await solveSumBreak();

	setTimeout(() => {
        window.location.href = "https://www.linkedin.com/games/tango/";
    }, 5000);
}

function sleep(ms) {
	return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForBoard() {
	while (true) {
		const board = document.querySelector('[data-numo-design="tiles"]');

		if (board) {
			const cells = [...board.querySelectorAll("[data-numo-index]")];

			if (cells.length > 0) {
				console.log("SumBreak board found:", cells.length);
				return board;
			}
		}

		await sleep(300);
	}
}

// Convert tile text into a usable tile object.
function parseTile(text) {
	text = text.trim().replace(/\s/g, "");

	if (!text) return null;

	// Addition wildcard: +3
	const addMatch = text.match(/^\+(\d+)$/);

	if (addMatch) {
		return {
			type: "add",
			value: Number(addMatch[1])
		};
	}

	// Multiplication wildcard: ×2 or x2
	const multiplyMatch = text.match(/^[×xX](\d+)$/);

	if (multiplyMatch) {
		return {
			type: "multiply",
			value: Number(multiplyMatch[1])
		};
	}

	// Normal number
	if (/^\d+$/.test(text)) {
		return {
			type: "number",
			value: Number(text)
		};
	}

	console.log("Unknown tile:", text);
	return undefined;
}

function getTileLabel(board, index) {
	const cell = board.querySelector(
		`[data-numo-svg-cell="${index}"]`
	);

	const label = cell?.querySelector('[data-numo-label="true"]');

	if (label?.textContent.trim()) {
		return label.textContent.trim();
	}

	const button = board.querySelector(
		`[data-numo-index="${index}"] button`
	);

	return button?.getAttribute("aria-label") || "";
}

function getSumBreakBoard() {
	const board = document.querySelector('[data-numo-design="tiles"]');

	if (!board) return null;

	const rows = Number(board.dataset.numoRows);
	const columns = Number(board.dataset.numoColumns);

	const cells = [...board.querySelectorAll("[data-numo-index]")]
		.sort((a, b) =>
			Number(a.dataset.numoIndex) - Number(b.dataset.numoIndex)
		);

	const tiles = cells.map(cell => {
		const index = Number(cell.dataset.numoIndex);
		const label = getTileLabel(board, index);
		const tile = parseTile(label);

		console.log(`Cell ${index}:`, label, tile);

		return tile;
	});

	console.log("Board dimensions:", rows, "x", columns);
	console.log("Board tiles:", tiles);

	if (
		!rows ||
		!columns ||
		cells.length !== rows * columns ||
		tiles.some(tile => tile === undefined)
	) {
		console.log("Invalid board");
		return null;
	}

	return { rows, columns, tiles, cells };
}

function getAdjacentCells(index, rows, columns) {
	const row = Math.floor(index / columns);
	const col = index % columns;

	const adjacent = [];

	if (row > 0) adjacent.push(index - columns);
	if (row < rows - 1) adjacent.push(index + columns);
	if (col > 0) adjacent.push(index - 1);
	if (col < columns - 1) adjacent.push(index + 1);

	return adjacent;
}

function mergeTiles(source, target) {
	if (!source || !target) return null;

	// Two wildcards cannot merge.
	if (
		source.type !== "number" &&
		target.type !== "number"
	) {
		return null;
	}

	// Two normal numbers must be equal.
	if (
		source.type === "number" &&
		target.type === "number"
	) {
		if (source.value !== target.value) return null;

		return source.value + target.value;
	}

	// Addition wildcard.
	if (source.type === "add") {
		return target.value + source.value;
	}

	if (target.type === "add") {
		return source.value + target.value;
	}

	// Multiplication wildcard.
	if (source.type === "multiply") {
		return target.value * source.value;
	}

	if (target.type === "multiply") {
		return source.value * target.value;
	}

	return null;
}

function solveGrid(tiles, rows, columns) {
	const visited = new Set();

	function search(grid, moves) {
		const remaining = grid.filter(tile => tile !== null).length;

		if (remaining === 1) return moves;

		const key = JSON.stringify(grid);

		if (visited.has(key)) return null;
		visited.add(key);

		for (let i = 0; i < grid.length; i++) {
			if (!grid[i]) continue;

			const adjacent = getAdjacentCells(i, rows, columns);

			for (const j of adjacent) {
				if (!grid[j]) continue;

				const result = mergeTiles(grid[i], grid[j]);

				if (
					result === null ||
					!Number.isInteger(result) ||
					result <= 0
				) {
					continue;
				}

				console.log(
					"Trying merge:",
					grid[i], "->", grid[j],
					"Result:", result
				);

				const next = [...grid];

				next[i] = null;
				next[j] = {
					type: "number",
					value: result
				};

				const solution = search(next, [
					...moves,
					{
						from: i,
						to: j,
						result
					}
				]);

				if (solution) return solution;
			}
		}

		return null;
	}

	return search([...tiles], []);
}

function click(element) {
	if (!element) {
		console.log("Click target not found");
		return;
	}

	element.dispatchEvent(new MouseEvent("mousedown", {
		bubbles: true
	}));

	element.dispatchEvent(new MouseEvent("mouseup", {
		bubbles: true
	}));

	element.dispatchEvent(new MouseEvent("click", {
		bubbles: true
	}));
}

function readCurrentTiles() {
	const board = document.querySelector('[data-numo-design="tiles"]');

	if (!board) return null;

	const cells = [...board.querySelectorAll("[data-numo-index]")]
		.sort((a, b) =>
			Number(a.dataset.numoIndex) - Number(b.dataset.numoIndex)
		);

	return cells.map(cell => {
		const index = Number(cell.dataset.numoIndex);
		const label = getTileLabel(board, index);

		return parseTile(label);
	});
}

async function waitForMove(expected) {
	for (let i = 0; i < 30; i++) {
		await sleep(100);

		const current = readCurrentTiles();

		if (
			current &&
			JSON.stringify(current) === JSON.stringify(expected)
		) {
			return true;
		}
	}

	return false;
}

async function solveSumBreak() {
	console.log("Starting SumBreak solver...");

	await waitForBoard();

	const board = getSumBreakBoard();

	if (!board) return;

	const { rows, columns, tiles, cells } = board;

	if (tiles.filter(tile => tile !== null).length <= 1) {
		console.log("Board already solved");
		return;
	}

	console.log("Calculating solution...");

	const solution = solveGrid(tiles, rows, columns);

	if (!solution) {
		console.log("No solution found");
		return;
	}

	console.log("Solution found!");
	console.log("Total moves:", solution.length);
	console.log("Moves:", solution);

	let current = [...tiles];

	for (let step = 0; step < solution.length; step++) {
		const move = solution[step];

		console.log(
			`Move ${step + 1}/${solution.length}:`,
			`Cell ${move.from} -> Cell ${move.to}`,
			"Result:", move.result
		);

		// Calculate expected board before clicking.
		const expected = [...current];

		expected[move.from] = null;
		expected[move.to] = {
			type: "number",
			value: move.result
		};

		const source = cells[move.from].querySelector("button");
		const target = cells[move.to].querySelector("button");

		click(source);
		await sleep(100);

		click(target);
		await sleep(150);

		const confirmed = await waitForMove(expected);

		if (!confirmed) {
			console.log("Move failed:", move);
			console.log("Expected:", expected);
			console.log("Actual:", readCurrentTiles());
			return;
		}

		current = expected;

		console.log("Move confirmed:", step + 1);
	}

	console.log("SumBreak solved!");
}

setInterval(injectButton, 1000);
