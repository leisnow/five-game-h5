/**
 * 五子棋UI渲染器
 *
 * 功能：
 * - 绘制棋盘
 * - 绘制棋子
 * - 处理Canvas渲染
 */

import { GameState, PLAYER, type PlayerType } from '@/core/GameState';
import { type RenderConfig } from '@/core/GameConfig';

/**
 * 棋盘渲染器类
 */
export class BoardRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: RenderConfig;
  private boardSize: number;

  constructor(canvas: HTMLCanvasElement, config: RenderConfig, boardSize: number) {
    this.canvas = canvas;
    this.config = config;
    this.boardSize = boardSize;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('无法获取Canvas 2D上下文');
    }
    this.ctx = ctx;
  }

  /**
   * 更新渲染配置
   * @param config - 新的渲染配置
   * @param boardSize - 新的棋盘大小
   */
  updateConfig(config: RenderConfig, boardSize: number): void {
    this.config = config;
    this.boardSize = boardSize;
  }

  /**
   * 绘制完整棋盘
   * @param game - 游戏状态实例
   */
  render(game: GameState): void {
    // 清空画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 绘制棋盘背景
    this.drawBackground();

    // 绘制网格线
    this.drawGrid();

    // 绘制星位
    this.drawStarPoints();

    // 绘制所有棋子
    this.drawStones(game);

    // 绘制最后一步标记
    if (game.history.length > 0) {
      const lastMove = game.history[game.history.length - 1];
      this.drawLastMoveMarker(lastMove.row, lastMove.col);
    }
  }

  /**
   * 绘制棋盘背景
   */
  private drawBackground(): void {
    this.ctx.fillStyle = '#daa520';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * 绘制网格线
   */
  private drawGrid(): void {
    const { cellSize, padding } = this.config;

    this.ctx.strokeStyle = '#000';
    this.ctx.lineWidth = 1;

    for (let i = 0; i < this.boardSize; i++) {
      // 绘制横线
      this.ctx.beginPath();
      this.ctx.moveTo(padding, padding + i * cellSize);
      this.ctx.lineTo(padding + (this.boardSize - 1) * cellSize, padding + i * cellSize);
      this.ctx.stroke();

      // 绘制竖线
      this.ctx.beginPath();
      this.ctx.moveTo(padding + i * cellSize, padding);
      this.ctx.lineTo(padding + i * cellSize, padding + (this.boardSize - 1) * cellSize);
      this.ctx.stroke();
    }
  }

  /**
   * 绘制星位（天元和四个角的标记点）
   */
  private drawStarPoints(): void {
    const { cellSize, padding } = this.config;
    const center = Math.floor(this.boardSize / 2);

    // 根据棋盘大小动态计算星位
    let starPoints: { row: number; col: number }[] = [];

    if (this.boardSize === 9) {
      starPoints = [
        { row: 2, col: 2 },
        { row: 2, col: 6 },
        { row: 4, col: 4 },   // 天元
        { row: 6, col: 2 },
        { row: 6, col: 6 }
      ];
    } else if (this.boardSize === 13) {
      starPoints = [
        { row: 3, col: 3 },
        { row: 3, col: 9 },
        { row: 6, col: 6 },   // 天元
        { row: 9, col: 3 },
        { row: 9, col: 9 }
      ];
    } else if (this.boardSize === 15) {
      starPoints = [
        { row: 3, col: 3 },
        { row: 3, col: 11 },
        { row: 7, col: 7 },   // 天元
        { row: 11, col: 3 },
        { row: 11, col: 11 }
      ];
    } else if (this.boardSize === 19) {
      starPoints = [
        { row: 3, col: 3 },
        { row: 3, col: 9 },
        { row: 3, col: 15 },
        { row: 9, col: 3 },
        { row: 9, col: 9 },   // 天元
        { row: 9, col: 15 },
        { row: 15, col: 3 },
        { row: 15, col: 9 },
        { row: 15, col: 15 }
      ];
    } else {
      // 其他尺寸只绘制天元
      starPoints = [{ row: center, col: center }];
    }

    this.ctx.fillStyle = '#000';
    starPoints.forEach(({ row, col }) => {
      const x = padding + col * cellSize;
      const y = padding + row * cellSize;

      this.ctx.beginPath();
      this.ctx.arc(x, y, 3, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  /**
   * 绘制所有棋子
   * @param game - 游戏状态实例
   */
  private drawStones(game: GameState): void {
    for (let row = 0; row < this.boardSize; row++) {
      for (let col = 0; col < this.boardSize; col++) {
        const player = game.board[row][col];

        if (player !== PLAYER.NONE) {
          this.drawStone(row, col, player);
        }
      }
    }
  }

  /**
   * 绘制单个棋子
   * @param row - 行坐标
   * @param col - 列坐标
   * @param player - 玩家类型
   */
  private drawStone(row: number, col: number, player: PlayerType): void {
    const { cellSize, padding, stoneRadius } = this.config;
    const x = padding + col * cellSize;
    const y = padding + row * cellSize;

    // 绘制棋子阴影
    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    this.ctx.shadowBlur = 4;
    this.ctx.shadowOffsetX = 2;
    this.ctx.shadowOffsetY = 2;

    // 绘制棋子
    this.ctx.beginPath();
    this.ctx.arc(x, y, stoneRadius, 0, Math.PI * 2);

    if (player === PLAYER.BLACK) {
      // 黑色棋子（带渐变效果）
      const gradient = this.ctx.createRadialGradient(x - 3, y - 3, 2, x, y, stoneRadius);
      gradient.addColorStop(0, '#666');
      gradient.addColorStop(1, '#000');
      this.ctx.fillStyle = gradient;
    } else {
      // 白色棋子（带渐变效果）
      const gradient = this.ctx.createRadialGradient(x - 3, y - 3, 2, x, y, stoneRadius);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(1, '#ddd');
      this.ctx.fillStyle = gradient;
    }

    this.ctx.fill();

    // 重置阴影
    this.ctx.shadowColor = 'transparent';
    this.ctx.shadowBlur = 0;
    this.ctx.shadowOffsetX = 0;
    this.ctx.shadowOffsetY = 0;
  }

  /**
   * 绘制最后一步的标记
   * @param row - 行坐标
   * @param col - 列坐标
   */
  private drawLastMoveMarker(row: number, col: number): void {
    const { cellSize, padding } = this.config;
    const x = padding + col * cellSize;
    const y = padding + row * cellSize;

    this.ctx.strokeStyle = '#ff0000';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(x, y, 6, 0, Math.PI * 2);
    this.ctx.stroke();
  }

  /**
   * 将屏幕坐标转换为棋盘坐标
   * @param x - 屏幕X坐标（相对于canvas显示区域）
   * @param y - 屏幕Y坐标（相对于canvas显示区域）
   * @returns 棋盘坐标 {row, col}
   */
  screenToBoard(x: number, y: number): { row: number; col: number } {
    const { cellSize, padding } = this.config;

    // 获取Canvas的实际尺寸和显示尺寸的比例
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;

    // 将屏幕坐标转换为Canvas内部坐标
    const canvasX = x * scaleX;
    const canvasY = y * scaleY;

    // 转换为棋盘坐标
    const col = Math.round((canvasX - padding) / cellSize);
    const row = Math.round((canvasY - padding) / cellSize);

    return { row, col };
  }
}
