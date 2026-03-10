/**
 * 五子棋游戏核心逻辑模块
 *
 * 功能：
 * - 管理棋盘状态
 * - 判断胜负
 * - 处理落子逻辑
 */

// 玩家类型
export const PLAYER = {
  NONE: 0,    // 空位
  BLACK: 1,   // 黑方
  WHITE: 2    // 白方
} as const;

export type PlayerType = typeof PLAYER[keyof typeof PLAYER];

/**
 * 落子记录接口
 */
export interface Move {
  row: number;
  col: number;
  player: PlayerType;
}

/**
 * 游戏状态类
 */
export class GameState {
  /** 棋盘大小 */
  public readonly boardSize: number;

  /** 获胜所需连子数 */
  public readonly winCount: number;

  /** 棋盘状态（二维数组） */
  public board: PlayerType[][];

  /** 当前玩家 */
  public currentPlayer: PlayerType;

  /** 游戏是否结束 */
  public isGameOver: boolean;

  /** 获胜者 */
  public winner: PlayerType;

  /** 历史记录（用于悔棋） */
  public history: Move[];

  constructor(boardSize: number = 15, winCount: number = 5) {
    this.boardSize = boardSize;
    this.winCount = winCount;

    // 初始化棋盘（二维数组）
    this.board = Array(boardSize).fill(null).map(() => Array(boardSize).fill(PLAYER.NONE));

    // 当前玩家（黑方先手）
    this.currentPlayer = PLAYER.BLACK;

    // 游戏是否结束
    this.isGameOver = false;

    // 获胜者
    this.winner = PLAYER.NONE;

    // 历史记录（用于悔棋）
    this.history = [];
  }

  /**
   * 落子
   * @param row - 行坐标
   * @param col - 列坐标
   * @returns 是否落子成功
   */
  placeStone(row: number, col: number): boolean {
    // 检查游戏是否已结束
    if (this.isGameOver) {
      return false;
    }

    // 检查坐标是否有效
    if (row < 0 || row >= this.boardSize || col < 0 || col >= this.boardSize) {
      return false;
    }

    // 检查该位置是否已有棋子
    if (this.board[row][col] !== PLAYER.NONE) {
      return false;
    }

    // 保存历史记录
    this.history.push({
      row,
      col,
      player: this.currentPlayer
    });

    // 放置棋子
    this.board[row][col] = this.currentPlayer;

    // 检查是否获胜
    if (this.checkWin(row, col)) {
      this.isGameOver = true;
      this.winner = this.currentPlayer;
      return true;
    }

    // 检查是否平局（棋盘已满）
    if (this.isBoardFull()) {
      this.isGameOver = true;
      this.winner = PLAYER.NONE;
      return true;
    }

    // 切换玩家
    this.currentPlayer = this.currentPlayer === PLAYER.BLACK ? PLAYER.WHITE : PLAYER.BLACK;

    return true;
  }

  /**
   * 检查是否获胜
   * @param row - 最后落子的行坐标
   * @param col - 最后落子的列坐标
   * @returns 是否获胜
   */
  checkWin(row: number, col: number): boolean {
    const player = this.board[row][col];

    // 四个方向：横、竖、左斜、右斜
    const directions = [
      { dr: 0, dc: 1 },   // 横向
      { dr: 1, dc: 0 },   // 纵向
      { dr: 1, dc: 1 },   // 左上到右下
      { dr: 1, dc: -1 }   // 右上到左下
    ];

    // 检查每个方向
    for (const { dr, dc } of directions) {
      let count = 1; // 包含当前棋子

      // 正方向计数
      count += this.countDirection(row, col, dr, dc, player);

      // 反方向计数
      count += this.countDirection(row, col, -dr, -dc, player);

      // 如果连续达到获胜数量，则获胜
      if (count >= this.winCount) {
        return true;
      }
    }

    return false;
  }

  /**
   * 在指定方向上计数相同颜色的棋子
   * @param row - 起始行
   * @param col - 起始列
   * @param dr - 行方向增量
   * @param dc - 列方向增量
   * @param player - 玩家类型
   * @returns 连续棋子数量
   */
  countDirection(row: number, col: number, dr: number, dc: number, player: PlayerType): number {
    let count = 0;
    let r = row + dr;
    let c = col + dc;

    // 沿着方向继续计数，直到遇到边界或不同颜色的棋子
    while (
      r >= 0 && r < this.boardSize &&
      c >= 0 && c < this.boardSize &&
      this.board[r][c] === player
    ) {
      count++;
      r += dr;
      c += dc;
    }

    return count;
  }

  /**
   * 检查棋盘是否已满
   * @returns 棋盘是否已满
   */
  isBoardFull(): boolean {
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        if (this.board[row][col] === PLAYER.NONE) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * 悔棋
   * @returns 是否悔棋成功
   */
  undo(): boolean {
    // 检查是否有历史记录
    if (this.history.length === 0) {
      return false;
    }

    // 取出最后一步
    const lastMove = this.history.pop()!;

    // 清除该位置的棋子
    this.board[lastMove.row][lastMove.col] = PLAYER.NONE;

    // 恢复游戏状态
    this.isGameOver = false;
    this.winner = PLAYER.NONE;

    // 切换回上一个玩家
    this.currentPlayer = lastMove.player;

    return true;
  }

  /**
   * 重置游戏
   */
  reset(): void {
    this.board = Array(this.boardSize).fill(null).map(() => Array(this.boardSize).fill(PLAYER.NONE));
    this.currentPlayer = PLAYER.BLACK;
    this.isGameOver = false;
    this.winner = PLAYER.NONE;
    this.history = [];
  }
}
