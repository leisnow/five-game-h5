/**
 * 游戏控制器
 *
 * 功能：
 * - 协调游戏逻辑和UI
 * - 处理用户交互
 * - 更新界面显示
 */

import { GameState, PLAYER } from '@/core/GameState';
import { BoardRenderer } from '@/ui/BoardRenderer';
import {
  type BoardSizeConfig,
  getRenderConfig,
  calculateCanvasSize,
  DEFAULT_BOARD_CONFIG
} from '@/core/GameConfig';

/**
 * 游戏控制器类
 */
export class GameController {
  private game: GameState;
  private renderer: BoardRenderer;
  private canvas: HTMLCanvasElement;
  private currentPlayerEl: HTMLElement;
  private restartBtn: HTMLButtonElement;
  private undoBtn: HTMLButtonElement;
  private gameResultEl: HTMLElement;
  private boardSizeSelect: HTMLSelectElement;
  private currentConfig: BoardSizeConfig;

  constructor(
    canvas: HTMLCanvasElement,
    currentPlayerEl: HTMLElement,
    restartBtn: HTMLButtonElement,
    undoBtn: HTMLButtonElement,
    gameResultEl: HTMLElement,
    boardSizeSelect: HTMLSelectElement
  ) {
    this.canvas = canvas;
    this.currentPlayerEl = currentPlayerEl;
    this.restartBtn = restartBtn;
    this.undoBtn = undoBtn;
    this.gameResultEl = gameResultEl;
    this.boardSizeSelect = boardSizeSelect;
    this.currentConfig = DEFAULT_BOARD_CONFIG;

    // 初始化游戏和渲染器
    this.game = new GameState(this.currentConfig.size, this.currentConfig.winCount);
    const renderConfig = getRenderConfig(this.currentConfig.size);
    this.renderer = new BoardRenderer(canvas, renderConfig, this.currentConfig.size);

    // 设置Canvas尺寸
    this.updateCanvasSize();

    this.init();
  }

  /**
   * 更新Canvas尺寸
   */
  private updateCanvasSize(): void {
    const renderConfig = getRenderConfig(this.currentConfig.size);
    const canvasSize = calculateCanvasSize(this.currentConfig.size, renderConfig);
    this.canvas.width = canvasSize;
    this.canvas.height = canvasSize;
  }

  /**
   * 切换棋盘大小
   * @param config - 新的棋盘配置
   */
  private changeBoardSize(config: BoardSizeConfig): void {
    this.currentConfig = config;

    // 重新创建游戏实例
    this.game = new GameState(config.size, config.winCount);

    // 更新渲染器配置
    const renderConfig = getRenderConfig(config.size);
    this.renderer.updateConfig(renderConfig, config.size);

    // 更新Canvas尺寸
    this.updateCanvasSize();

    // 重绘棋盘
    this.renderer.render(this.game);

    // 更新UI
    this.updateUI();

    // 隐藏游戏结果
    this.gameResultEl.classList.add('hidden');
  }

  /**
   * 初始化游戏
   */
  private init(): void {
    // 绘制初始棋盘
    this.renderer.render(this.game);

    // 绑定事件监听器
    this.canvas.addEventListener('click', this.handleCanvasClick.bind(this));
    this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.restartBtn.addEventListener('click', this.handleRestart.bind(this));
    this.undoBtn.addEventListener('click', this.handleUndo.bind(this));
    this.boardSizeSelect.addEventListener('change', this.handleBoardSizeChange.bind(this));

    // 更新UI
    this.updateUI();
  }

  /**
   * 处理触摸事件
   * @param event - 触摸事件
   */
  private handleTouchStart(event: TouchEvent): void {
    event.preventDefault(); // 防止触发点击事件

    if (event.touches.length !== 1) {
      return;
    }

    const touch = event.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    this.handleBoardInteraction(x, y);
  }

  /**
   * 处理画布点击事件
   * @param event - 鼠标事件
   */
  private handleCanvasClick(event: MouseEvent): void {
    // 获取点击位置相对于canvas的坐标
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.handleBoardInteraction(x, y);
  }

  /**
   * 处理棋盘交互（点击或触摸）
   * @param x - X坐标
   * @param y - Y坐标
   */
  private handleBoardInteraction(x: number, y: number): void {
    // 如果游戏已结束，不处理点击
    if (this.game.isGameOver) {
      return;
    }

    // 转换为棋盘坐标
    const { row, col } = this.renderer.screenToBoard(x, y);

    // 尝试落子
    if (this.game.placeStone(row, col)) {
      // 重绘棋盘
      this.renderer.render(this.game);

      // 更新UI
      this.updateUI();

      // 检查游戏是否结束
      if (this.game.isGameOver) {
        this.showGameResult();
      }
    }
  }

  /**
   * 处理棋盘大小切换
   */
  private handleBoardSizeChange(): void {
    const selectedValue = this.boardSizeSelect.value;
    const [size, winCount] = selectedValue.split('-').map(Number);

    const config: BoardSizeConfig = {
      size,
      label: this.boardSizeSelect.options[this.boardSizeSelect.selectedIndex].text,
      winCount
    };

    this.changeBoardSize(config);
  }

  /**
   * 处理重新开始按钮点击
   */
  private handleRestart(): void {
    // 重置游戏状态
    this.game.reset();

    // 重绘棋盘
    this.renderer.render(this.game);

    // 更新UI
    this.updateUI();

    // 隐藏游戏结果
    this.gameResultEl.classList.add('hidden');
  }

  /**
   * 处理悔棋按钮点击
   */
  private handleUndo(): void {
    // 执行悔棋
    if (this.game.undo()) {
      // 重绘棋盘
      this.renderer.render(this.game);

      // 更新UI
      this.updateUI();

      // 隐藏游戏结果
      this.gameResultEl.classList.add('hidden');
    }
  }

  /**
   * 更新UI显示
   */
  private updateUI(): void {
    // 更新当前玩家显示
    if (this.game.currentPlayer === PLAYER.BLACK) {
      this.currentPlayerEl.textContent = '黑方';
      this.currentPlayerEl.className = 'player-black';
    } else {
      this.currentPlayerEl.textContent = '白方';
      this.currentPlayerEl.className = 'player-white';
    }

    // 更新悔棋按钮状态
    this.undoBtn.disabled = this.game.history.length === 0;
  }

  /**
   * 显示游戏结果
   */
  private showGameResult(): void {
    // 移除之前的样式类
    this.gameResultEl.className = 'game-result';

    // 根据获胜者设置文本和样式
    if (this.game.winner === PLAYER.BLACK) {
      this.gameResultEl.textContent = '🎉 黑方获胜！';
      this.gameResultEl.classList.add('winner-black');
    } else if (this.game.winner === PLAYER.WHITE) {
      this.gameResultEl.textContent = '🎉 白方获胜！';
      this.gameResultEl.classList.add('winner-white');
    } else {
      this.gameResultEl.textContent = '平局！';
      this.gameResultEl.classList.add('draw');
    }

    // 显示结果
    this.gameResultEl.classList.remove('hidden');
  }
}
