// --- Application Global State Variables ---
let canvas = document.getElementById("canvas");
let ctx = canvas.getContext("2d");

let gridSize = 16; 
let cellSize = 0;
let grid = [];
let currentColor = "#000000";
let currentTool = "pen"; 
let isDrawing = false;
let hoveredCell = null;

// Initial 16 color setup array configurations
const PRESET_COLORS = [
  "#000000", "#ffffff", "#ff0000", "#00ff00",
  "#0000ff", "#ffff00", "#ff00ff", "#00ffff",
  "#ffaa00", "#7700ff", "#888888", "#553311",
  "#ff66aa", "#aaff66", "#66aaff", "#ffcc00"
];

// --- Initialize Grid Canvas Engine Matrix ---
function init() {
  grid = Array.from({ length: gridSize }, () =>
    Array(gridSize).fill("#ffffff")
  );

  // Target exactly 480px width canvas frame constraints
  cellSize = Math.floor(480 / gridSize);

  canvas.width = gridSize * cellSize;
  canvas.height = gridSize * cellSize;

  render();
}

// --- Canvas Workspace Component Rendering Pipeline ---
function render() {
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      ctx.fillStyle = grid[row][col];
      ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);

      // Subtle light purple/gray structural grid lines to keep things clean and soft
      ctx.strokeStyle = "rgba(93, 82, 107, 0.12)";
      ctx.lineWidth = 0.5;
      ctx.strokeRect(col * cellSize, row * cellSize, cellSize, cellSize);
    }
  }

  // Soft translucent drawing brush cell hover preview 
  if (hoveredCell && !isDrawing) {
    const { row, col } = hoveredCell;
    const previewColor = currentTool === "eraser" ? "#ffffff" : currentColor;

    ctx.fillStyle = previewColor;
    ctx.globalAlpha = 0.4;
    ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
    ctx.globalAlpha = 1.0; 
  }
}

// --- Grid Matrix Coordinate Transformation Mapping Helpers ---
function getCellFromMouse(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  const col = Math.floor(x / cellSize);
  const row = Math.floor(y / cellSize);

  if (row >= 0 && row < gridSize && col >= 0 && col < gridSize) {
    return { row, col };
  }
  return null;
}

function paintCell(row, col) {
  if (currentTool === "pen") {
    grid[row][col] = currentColor;
  } else if (currentTool === "eraser") {
    grid[row][col] = "#ffffff";
  }
  render();
}

// --- Interactive Canvas Event Binding Observers ---
canvas.addEventListener("mousedown", (e) => {
  isDrawing = true;
  const cell = getCellFromMouse(e);
  if (cell) {
    if (currentTool === "fill") {
      floodFill(cell.row, cell.col, currentColor);
    } else {
      paintCell(cell.row, cell.col);
    }
  }
});

canvas.addEventListener("mousemove", (e) => {
  const cell = getCellFromMouse(e);
  hoveredCell = cell;

  if (isDrawing && currentTool !== "fill" && cell) {
    paintCell(cell.row, cell.col);
  } else {
    render();
  }
});

window.addEventListener("mouseup", () => {
  isDrawing = false;
});

canvas.addEventListener("mouseleave", () => {
  hoveredCell = null;
  render();
});

// --- Iterative Flood Fill Pathing Mechanism (Paint Bucket) ---
function floodFill(row, col, newColor) {
  const targetColor = grid[row][col];
  if (targetColor === newColor) return; 

  const stack = [[row, col]];

  while (stack.length > 0) {
    const [r, c] = stack.pop();

    if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) continue;
    if (grid[r][c] !== targetColor) continue;

    grid[r][c] = newColor;

    stack.push([r - 1, c]);
    stack.push([r + 1, c]);
    stack.push([r, c - 1]);
    stack.push([r, c + 1]);
  }
  render();
}

// --- Dynamic Interface System Building Block Elements ---
function buildPalette() {
  const palette = document.getElementById("color-palette");
  
  PRESET_COLORS.forEach((color) => {
    const swatch = document.createElement("div");
    swatch.classList.add("color-swatch");

    if (color === currentColor) swatch.classList.add("active");
    swatch.style.backgroundColor = color;

    swatch.addEventListener("click", () => {
      currentColor = color;
      document.getElementById("custom-color").value = color;
      
      document.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("active"));
      swatch.classList.add("active");
    });
    palette.appendChild(swatch);
  });
}

// Custom Spectrum Picker Event Handlers
document.getElementById("custom-color").addEventListener("input", (e) => {
  currentColor = e.target.value;
  document.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("active"));
});

// Tool Modification Key Selection Navigation Handlers
document.querySelectorAll(".tool-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentTool = btn.dataset.tool;
    document.querySelectorAll(".tool-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

// Dynamic Resizer Change Selectors
document.getElementById("grid-size").addEventListener("change", (e) => {
  const confirmed = confirm("Changing grid size will clear your canvas. Continue?");
  if (confirmed) {
    gridSize = parseInt(e.target.value);
    init();
  } else {
    e.target.value = gridSize;
  }
});

// --- High-Resolution Invisible Canvas Exporter Engine ---
document.getElementById("export-btn").addEventListener("click", () => {
  const exportCanvas = document.createElement("canvas");
  const exportCtx = exportCanvas.getContext("2d");
  
  const exportCellSize = Math.max(16, Math.floor(512 / gridSize));
  exportCanvas.width = gridSize * exportCellSize;
  exportCanvas.height = gridSize * exportCellSize;

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      exportCtx.fillStyle = grid[row][col];
      exportCtx.fillRect(
        col * exportCellSize,
        row * exportCellSize,
        exportCellSize,
        exportCellSize
      );
    }
  }

  const link = document.createElement("a");
  link.download = "pixel-art.png";
  link.href = exportCanvas.toDataURL("image/png");
  link.click();
});

// Boot Layout Engine
buildPalette();
init();