import * as fs from 'fs';
import * as path from 'path';

/**
 * 日志级别枚举
 */
export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

/**
 * 日志配置接口
 */
export interface LoggerConfig {
  /** 日志目录路径 */
  logDir?: string;
  /** 是否启用控制台输出 */
  consoleOutput?: boolean;
  /** 最小日志级别 */
  minLevel?: LogLevel;
}

/**
 * 日志记录器类
 */
export class Logger {
  private readonly config: Required<LoggerConfig>;
  private readonly logLevels = [
    LogLevel.ERROR,
    LogLevel.WARN,
    LogLevel.INFO,
    LogLevel.DEBUG,
  ];

  constructor(
    private readonly context: string,
    config: LoggerConfig = {},
  ) {
    this.config = {
      logDir: config.logDir || path.join(process.cwd(), 'logs'),
      consoleOutput:
        config.consoleOutput !== undefined ? config.consoleOutput : false,
      minLevel: config.minLevel || LogLevel.INFO,
    };
  }

  /**
   * 获取当前日期的日志文件路径
   */
  private getLogFilePath(): string {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD格式
    return path.join(this.config.logDir, `api-${dateStr}.log`);
  }

  /**
   * 检查是否应该记录该级别的日志
   */
  private shouldLog(level: LogLevel): boolean {
    const currentLevelIndex = this.logLevels.indexOf(level);
    const minLevelIndex = this.logLevels.indexOf(this.config.minLevel);
    return currentLevelIndex <= minLevelIndex;
  }

  /**
   * 写入日志到文件
   */
  private writeToFile(level: LogLevel, message: string, data?: any): void {
    if (!this.shouldLog(level)) {
      return;
    }

    try {
      // 确保日志目录存在
      if (!fs.existsSync(this.config.logDir)) {
        fs.mkdirSync(this.config.logDir, { recursive: true });
      }

      const logFilePath = this.getLogFilePath();
      const timestamp = new Date().toISOString();
      let logEntry = `[${timestamp}] [${level.toUpperCase()}] [${this.context}] ${message}`;

      // 如果有附加数据，添加到日志条目中
      if (data !== undefined) {
        logEntry += ` ${JSON.stringify(data, null, 2)}`;
      }

      logEntry += '\n';

      // 异步写入文件，避免阻塞请求处理
      fs.appendFile(logFilePath, logEntry, (err) => {
        if (err) {
          // 如果异步写入失败，回退到同步写入
          try {
            fs.appendFileSync(logFilePath, logEntry);
          } catch (syncErr) {
            // 最后的手段：输出到标准错误
            process.stderr.write(`日志写入失败: ${syncErr}\n`);
          }
        }
      });
    } catch (error) {
      // 捕获所有可能的同步错误
      process.stderr.write(`日志记录错误: ${error}\n`);
    }
  }

  /**
   * 输出到控制台（如果启用）
   */
  private outputToConsole(level: LogLevel, message: string, data?: any): void {
    if (!this.config.consoleOutput || !this.shouldLog(level)) {
      return;
    }

    const timestamp = new Date().toISOString();
    const prefix = `[${timestamp}] [${level.toUpperCase()}] [${this.context}]`;

    if (data !== undefined) {
      console.log(`${prefix} ${message}`, data);
    } else {
      console.log(`${prefix} ${message}`);
    }
  }

  /**
   * 记录错误日志
   */
  error(message: string, data?: any): void {
    this.outputToConsole(LogLevel.ERROR, message, data);
    this.writeToFile(LogLevel.ERROR, message, data);
  }

  /**
   * 记录警告日志
   */
  warn(message: string, data?: any): void {
    this.outputToConsole(LogLevel.WARN, message, data);
    this.writeToFile(LogLevel.WARN, message, data);
  }

  /**
   * 记录信息日志
   */
  info(message: string, data?: any): void {
    this.outputToConsole(LogLevel.INFO, message, data);
    this.writeToFile(LogLevel.INFO, message, data);
  }

  /**
   * 记录调试日志
   */
  debug(message: string, data?: any): void {
    this.outputToConsole(LogLevel.DEBUG, message, data);
    this.writeToFile(LogLevel.DEBUG, message, data);
  }

  /**
   * 记录日志（info级别别名）
   */
  log(message: string, data?: any): void {
    this.info(message, data);
  }
}

/**
 * 创建日志记录器实例
 */
export function createLogger(context: string, config?: LoggerConfig): Logger {
  return new Logger(context, config);
}
