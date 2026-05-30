import { Bubble, ShootingBubble, BubbleColor } from '@/types/game';

const BUBBLE_RADIUS = 18;
const BUBBLE_DIAMETER = BUBBLE_RADIUS * 2;
const GRID_OFFSET_Y = 80;
const GAME_WIDTH = 320;
const ROW_HEIGHT = BUBBLE_RADIUS * 1.73;

export function initializeGrid(initialBubbles: string[][]): Bubble[] {
  const bubbles: Bubble[] = [];

  initialBubbles.forEach((row, rowIndex) => {
    const isOffsetRow = rowIndex % 2 === 1;
    const colCount = row.length;

    row.forEach((color, colIndex) => {
      const x = colIndex * BUBBLE_DIAMETER + BUBBLE_RADIUS + (isOffsetRow ? BUBBLE_RADIUS : 0);
      const y = rowIndex * ROW_HEIGHT + GRID_OFFSET_Y;

      bubbles.push({
        id: `bubble-${rowIndex}-${colIndex}`,
        row: rowIndex,
        col: colIndex,
        color,
        x,
        y,
      });
    });
  });

  return bubbles;
}

export function calculateTrajectory(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  speed: number = 12
): { vx: number; vy: number } {
  const dx = targetX - startX;
  const dy = targetY - startY;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance === 0) {
    return { vx: 0, vy: -speed };
  }

  return {
    vx: (dx / distance) * speed,
    vy: (dy / distance) * speed,
  };
}

export function updateBubblePosition(
  bubble: ShootingBubble,
  gameWidth: number,
  gridOffsetY: number
): ShootingBubble {
  if (!bubble.isMoving) return bubble;

  let newX = bubble.x + bubble.vx;
  let newY = bubble.y + bubble.vy;
  let newVx = bubble.vx;
  let newVy = bubble.vy;

  // Wall collision
  if (newX <= BUBBLE_RADIUS || newX >= gameWidth - BUBBLE_RADIUS) {
    newVx = -newVx;
    newX = Math.max(BUBBLE_RADIUS, Math.min(gameWidth - BUBBLE_RADIUS, newX));
  }

  // Hit top
  if (newY <= gridOffsetY) {
    return {
      ...bubble,
      y: gridOffsetY,
      isMoving: false,
    };
  }

  return {
    ...bubble,
    x: newX,
    y: newY,
    vx: newVx,
    vy: newVy,
  };
}

export function checkCollision(
  shootingBubble: ShootingBubble,
  gridBubbles: Bubble[]
): Bubble | null {
  if (!shootingBubble.isMoving) return null;

  for (const gridBubble of gridBubbles) {
    if (gridBubble.isPopped) continue;

    const dx = shootingBubble.x - gridBubble.x;
    const dy = shootingBubble.y - gridBubble.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < BUBBLE_DIAMETER * 0.9) {
      return gridBubble;
    }
  }

  return null;
}

export function getNeighborPositions(row: number, col: number, isOffsetRow: boolean): [number, number][] {
  if (isOffsetRow) {
    return [
      [row - 1, col - 1],
      [row - 1, col],
      [row, col - 1],
      [row, col + 1],
      [row + 1, col - 1],
      [row + 1, col],
    ];
  } else {
    return [
      [row - 1, col],
      [row - 1, col + 1],
      [row, col - 1],
      [row, col + 1],
      [row + 1, col],
      [row + 1, col + 1],
    ];
  }
}

export function findMatchingBubbles(
  startBubble: Bubble,
  gridBubbles: Bubble[],
  minMatch: number = 3
): Bubble[] {
  const matching: Bubble[] = [];
  const visited = new Set<string>();
  const targetColor = startBubble.color;

  function dfs(bubble: Bubble) {
    const key = `${bubble.row}-${bubble.col}`;
    if (visited.has(key)) return;
    if (bubble.isPopped) return;
    if (bubble.color !== targetColor) return;

    visited.add(key);
    matching.push(bubble);

    const isOffsetRow = bubble.row % 2 === 1;
    const neighbors = getNeighborPositions(bubble.row, bubble.col, isOffsetRow);

    for (const [nRow, nCol] of neighbors) {
      const neighbor = gridBubbles.find(
        b => b.row === nRow && b.col === nCol && !b.isPopped
      );
      if (neighbor) {
        dfs(neighbor);
      }
    }
  }

  dfs(startBubble);
  return matching.length >= minMatch ? matching : [];
}

export function findFloatingBubbles(gridBubbles: Bubble[]): Bubble[] {
  const connected = new Set<string>();
  const toVisit: Bubble[] = [];

  // Start from top row bubbles
  gridBubbles
    .filter(b => b.row === 0 && !b.isPopped)
    .forEach(b => {
      toVisit.push(b);
      connected.add(`${b.row}-${b.col}`);
    });

  // BFS to find all connected bubbles
  while (toVisit.length > 0) {
    const current = toVisit.pop()!;
    const isOffsetRow = current.row % 2 === 1;
    const neighborPositions = getNeighborPositions(current.row, current.col, isOffsetRow);

    for (const [nRow, nCol] of neighborPositions) {
      const neighbor = gridBubbles.find(
        b => b.row === nRow && b.col === nCol && !b.isPopped
      );
      if (neighbor && !connected.has(`${neighbor.row}-${neighbor.col}`)) {
        connected.add(`${neighbor.row}-${neighbor.col}`);
        toVisit.push(neighbor);
      }
    }
  }

  // Return bubbles that are not connected
  return gridBubbles.filter(
    b => !connected.has(`${b.row}-${b.col}`) && !b.isPopped
  );
}

export function snapToGrid(
  bubble: ShootingBubble,
  gridBubbles: Bubble[],
  gameWidth: number
): { row: number; col: number; x: number; y: number } {
  let bestRow = 0;
  let bestCol = 0;
  let bestX = BUBBLE_RADIUS;
  let bestY = GRID_OFFSET_Y;
  let minDistance = Infinity;

  const maxRows = 15;
  const maxCols = 8;

  for (let row = 0; row < maxRows; row++) {
    const isOffsetRow = row % 2 === 1;
    const colCount = isOffsetRow ? maxCols - 1 : maxCols;

    for (let col = 0; col < colCount; col++) {
      const x = col * BUBBLE_DIAMETER + BUBBLE_RADIUS + (isOffsetRow ? BUBBLE_RADIUS : 0);
      const y = row * ROW_HEIGHT + GRID_OFFSET_Y;

      // Check if position is already occupied
      const existingBubble = gridBubbles.find(
        b => b.row === row && b.col === col && !b.isPopped
      );
      if (existingBubble) continue;

      // Check if position has neighbors (or is top row)
      const hasNeighbor = row === 0 || gridBubbles.some(b => {
        if (b.isPopped) return false;
        const rowDiff = Math.abs(b.row - row);
        if (rowDiff > 1) return false;
        const colDiff = Math.abs(b.col - col);
        return colDiff <= 1 || (rowDiff === 1 && colDiff <= 1);
      });

      if (hasNeighbor) {
        const distance = Math.sqrt(
          Math.pow(bubble.x - x, 2) + Math.pow(bubble.y - y, 2)
        );

        if (distance < minDistance) {
          minDistance = distance;
          bestRow = row;
          bestCol = col;
          bestX = x;
          bestY = y;
        }
      }
    }
  }

  return { row: bestRow, col: bestCol, x: bestX, y: bestY };
}

export function calculateScore(
  poppedBubbles: number,
  floatingBubbles: number,
  combo: number
): number {
  const basePoppedScore = poppedBubbles * 10;
  const baseFloatingScore = floatingBubbles * 20;
  const comboMultiplier = 1 + combo * 0.5;

  return Math.floor((basePoppedScore + baseFloatingScore) * comboMultiplier);
}

export function isGameOver(bubbles: Bubble[], movesLeft: number): boolean {
  // Check if any bubble crossed the danger line
  const dangerY = 520; // Approximate bottom area
  const hasPassedDanger = bubbles.some(b => !b.isPopped && b.y > dangerY);

  if (hasPassedDanger || movesLeft <= 0) {
    return true;
  }

  return false;
}

export function isLevelComplete(bubbles: Bubble[]): boolean {
  return bubbles.every(b => b.isPopped);
}

export function executeBombPowerUp(
  centerBubble: Bubble,
  gridBubbles: Bubble[]
): Bubble[] {
  const affected: Bubble[] = [];
  const explosionRadius = BUBBLE_DIAMETER * 2.5;

  gridBubbles.forEach(bubble => {
    if (bubble.isPopped) return;

    const dx = Math.abs(bubble.x - centerBubble.x);
    const dy = Math.abs(bubble.y - centerBubble.y);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= explosionRadius) {
      affected.push(bubble);
    }
  });

  return affected;
}

export function executeLineClearPowerUp(
  targetRow: number,
  gridBubbles: Bubble[]
): Bubble[] {
  return gridBubbles.filter(
    b => b.row === targetRow && !b.isPopped
  );
}

export function executeFirePowerUp(
  centerBubble: Bubble,
  gridBubbles: Bubble[],
  targetColor: BubbleColor
): Bubble[] {
  const affected: Bubble[] = [];
  const fireRadius = BUBBLE_DIAMETER * 3;

  gridBubbles.forEach(bubble => {
    if (bubble.isPopped) return;

    // Pop same colored bubbles within radius
    if (bubble.color === targetColor) {
      affected.push(bubble);
    } else {
      // Pop nearby bubbles regardless of color
      const dx = Math.abs(bubble.x - centerBubble.x);
      const dy = Math.abs(bubble.y - centerBubble.y);
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= fireRadius) {
        affected.push(bubble);
      }
    }
  });

  return affected;
}

export function getStarRating(score: number, targetScore: number): number {
  if (score >= targetScore * 2) return 3;
  if (score >= targetScore * 1.5) return 2;
  if (score >= targetScore) return 1;
  return 0;
}

export { BUBBLE_RADIUS, BUBBLE_DIAMETER, GRID_OFFSET_Y, GAME_WIDTH, ROW_HEIGHT };
