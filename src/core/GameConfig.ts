/**
 * 游戏配置文件
 */

/**
 * 棋盘尺寸配置
 */
export interface BoardSizeConfig {
  /** 棋盘大小（行列数） */
  size: number;
  /** 显示名称 */
  label: string;
  /** 获胜所需连子数 */
  winCount: number;
}

/**
 * 预设的棋盘尺寸配置
 */
export const BOARD_SIZE_PRESETS: BoardSizeConfig[] = [
  { size: 9, label: '9x9 (小)', winCount: 5 },
  { size: 13, label: '13x13 (中)', winCount: 5 },
  { size: 15, label: '15x15 (标准)', winCount: 5 },
  { size: 19, label: '19x19 (大)', winCount: 5 }
];

/**
 * 默认棋盘配置
 */
export const DEFAULT_BOARD_CONFIG = BOARD_SIZE_PRESETS[2]; // 15x15

/**
 * Canvas渲染配置
 */
export interface RenderConfig {
  /** 每个格子的大小 */
  cellSize: number;
  /** 棋盘边距 */
  padding: number;
  /** 棋子半径 */
  stoneRadius: number;
}

/**
 * 根据棋盘大小获取渲染配置
 * @param boardSize - 棋盘大小
 * @returns 渲染配置
 */
export function getRenderConfig(boardSize: number): RenderConfig {
  // 根据棋盘大小动态调整格子大小
  let cellSize = 30;

  if (boardSize <= 9) {
    cellSize = 40;
  } else if (boardSize <= 13) {
    cellSize = 35;
  } else if (boardSize <= 15) {
    cellSize = 30;
  } else {
    cellSize = 25;
  }

  return {
    cellSize,
    padding: 15,
    stoneRadius: Math.floor(cellSize * 0.4)
  };
}

/**
 * 计算Canvas尺寸
 * @param boardSize - 棋盘大小
 * @param config - 渲染配置
 * @returns Canvas宽高
 */
export function calculateCanvasSize(boardSize: number, config: RenderConfig): number {
  return config.padding * 2 + (boardSize - 1) * config.cellSize;
}
